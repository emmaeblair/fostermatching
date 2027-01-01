"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { MOCK_PETS, MOCK_ARCHIVED_PETS } from "@/data/mock-pets";
import { LOCAL_RESCUES, RescueOrganization } from "@/data/mock-rescues";
import { Pet, Species } from "@/types/pet";
import { PetSearchResult } from "@/services/pet-service";

export const NOT_SPECIFIED_BREED = "Not Specified";
export const LBS_PER_KG = 2.20462;

export type AgeBucket = "puppy_kitten" | "young" | "adult" | "senior";
export type WeightUnit = "lbs" | "kg";
export type HypoallergenicFilter = "any" | "yes" | "no" | "unknown";

export interface LifestyleFilterState {
  apartmentOnly: boolean;
  catFriendlyOnly: boolean;
  dogFriendlyOnly: boolean;
  kidFriendlyOnly: boolean;
}

export interface UserLocation {
  city: string;
  state: string;
  zip?: string;
  radiusMiles: number;
}

export interface PetAttributeFilters {
  breeds: string[];
  ages: AgeBucket[];
  genders: ("Male" | "Female")[];
  minWeight: string;
  maxWeight: string;
  weightUnit: WeightUnit;
  hypoallergenic: HypoallergenicFilter;
}

export const INITIAL_ATTRIBUTE_FILTERS: PetAttributeFilters = {
  breeds: [],
  ages: [],
  genders: [],
  minWeight: "",
  maxWeight: "",
  weightUnit: "lbs",
  hypoallergenic: "any",
};

function getAgeBucket(age: string): AgeBucket | null {
  const parsedYears = parseInt(age, 10);
  if (isNaN(parsedYears)) return null;
  if (parsedYears < 1) return "puppy_kitten";
  if (parsedYears <= 3) return "young";
  if (parsedYears <= 7) return "adult";
  return "senior";
}

// Pure filter helper exported so unit tests can pass inline mock pets directly
export function matchesAttributeFilters(pet: Pet, filters: PetAttributeFilters): boolean {
  if (filters.breeds.length > 0) {
    const petBreed = pet.breed?.trim() || NOT_SPECIFIED_BREED;
    if (!filters.breeds.some((b) => b.toLowerCase() === petBreed.toLowerCase())) {
      return false;
    }
  }

  if (filters.ages.length > 0) {
    const bucket = getAgeBucket(pet.age);
    if (!bucket || !filters.ages.includes(bucket)) {
      return false;
    }
  }

  if (filters.genders.length > 0 && !filters.genders.includes(pet.gender)) {
    return false;
  }

  const parsedMin = filters.minWeight.trim() !== "" ? Number(filters.minWeight) : null;
  const parsedMax = filters.maxWeight.trim() !== "" ? Number(filters.maxWeight) : null;
  const hasMin = parsedMin !== null && !Number.isNaN(parsedMin);
  const hasMax = parsedMax !== null && !Number.isNaN(parsedMax);

  if (hasMin || hasMax) {
    const scale = filters.weightUnit === "kg" ? LBS_PER_KG : 1;
    const filterMinLbs = hasMin ? parsedMin * scale : null;
    const filterMaxLbs = hasMax ? parsedMax * scale : null;

    const petMinLbs = pet.weightRangeLbs?.min ?? pet.weightLbs ?? null;
    const petMaxLbs = pet.weightRangeLbs?.max ?? pet.weightLbs ?? null;

    if (petMinLbs === null || petMaxLbs === null) {
      return false;
    }
    if (filterMinLbs !== null && petMaxLbs < filterMinLbs) {
      return false;
    }
    if (filterMaxLbs !== null && petMinLbs > filterMaxLbs) {
      return false;
    }
  }

  if (filters.hypoallergenic !== "any") {
    if (filters.hypoallergenic === "yes" && pet.hypoallergenic !== true) return false;
    if (filters.hypoallergenic === "no" && pet.hypoallergenic !== false) return false;
    if (filters.hypoallergenic === "unknown" && pet.hypoallergenic != null) return false;
  }

  return true;
}

export function usePetDeck() {
  const [pets, setPets] = useState<Pet[]>(MOCK_PETS);
  const [rescues, setRescues] = useState<RescueOrganization[]>(LOCAL_RESCUES);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingPets, setIsLoadingPets] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [selectedSpecies, setSelectedSpecies] = useState<Species | "all">("all");
  const [lifestyleFilters, setLifestyleFilters] = useState<LifestyleFilterState>({
    apartmentOnly: false,
    catFriendlyOnly: false,
    dogFriendlyOnly: false,
    kidFriendlyOnly: false,
  });
  const [attributeFilters, setAttributeFilters] = useState<PetAttributeFilters>(INITIAL_ATTRIBUTE_FILTERS);
  const [userLocation, setUserLocationState] = useState<UserLocation | null>(null);
  const [isLocationLoaded, setIsLocationLoaded] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [savedPets, setSavedPets] = useState<Pet[]>([]);
  const [appliedPetIds, setAppliedPetIds] = useState<string[]>([]);
  const [inspectingPet, setInspectingPet] = useState<Pet | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingApplyConfirmationPet, setPendingApplyConfirmationPet] = useState<Pet | null>(null);
  const [archivedPets, setArchivedPets] = useState<Pet[]>(MOCK_ARCHIVED_PETS);

  // Load saved location on mount
  useEffect(() => {
    try {
      const stored = typeof window !== "undefined" ? localStorage.getItem("adoptionmatch_location") : null;
      if (stored) {
        setUserLocationState(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to read user location from storage", e);
    } finally {
      setIsLocationLoaded(true);
    }
  }, []);

  const setUserLocation = useCallback((loc: UserLocation | null) => {
    setUserLocationState(loc);
    try {
      if (loc) {
        localStorage.setItem("adoptionmatch_location", JSON.stringify(loc));
      } else {
        localStorage.removeItem("adoptionmatch_location");
      }
    } catch (e) {
      console.error("Failed to persist user location", e);
    }
  }, []);

  // Ref to track whether the active deck pet was acted upon (applied or saved) in the modal
  const activePetActedOnInModalRef = useRef(false);
  const awaitingReturnRef = useRef<string | null>(null);

  // Fetch available pets from /api/pets whenever location, radius, or species changes
  useEffect(() => {
    if (!userLocation) return;

    const controller = new AbortController();
    const params = new URLSearchParams();
    if (userLocation.zip) params.set("zip", userLocation.zip);
    if (userLocation.city) params.set("city", userLocation.city);
    params.set("radius", String(userLocation.radiusMiles));
    params.set("species", selectedSpecies);

    setIsLoadingPets(true);
    setLoadError(null);

    fetch(`/api/pets?${params.toString()}&page=1`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = (await res.json()) as Partial<PetSearchResult>;
        setPets(body.pets ?? []);
        if (body.rescues && body.rescues.length > 0) {
          setRescues(body.rescues);
        } else {
          setRescues([]);
        }
        setPage(body.meta?.page ?? 1);
        setTotalPages(body.meta?.totalPages ?? 1);
        setCurrentIndex(0);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLoadError("Unable to load pets right now.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingPets(false);
        }
      });

    return () => controller.abort();
  }, [userLocation, selectedSpecies, reloadTick]);

  const hasMorePages = page < totalPages;

  const loadMorePets = useCallback(async () => {
    if (!userLocation || isLoadingMore || page >= totalPages) return;
    const nextPage = page + 1;
    const params = new URLSearchParams();
    if (userLocation.zip) params.set("zip", userLocation.zip);
    if (userLocation.city) params.set("city", userLocation.city);
    params.set("radius", String(userLocation.radiusMiles));
    params.set("species", selectedSpecies);
    params.set("page", String(nextPage));

    setIsLoadingMore(true);
    try {
      const res = await fetch(`/api/pets?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as Partial<PetSearchResult>;
      const nextPets = body.pets ?? [];
      setPets((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...nextPets.filter((p) => !seen.has(p.id))];
      });
      if (body.rescues && body.rescues.length > 0) {
        setRescues((prev) => {
          const map = new Map(prev.map((r) => [r.id, { ...r }]));
          for (const r of body.rescues ?? []) {
            const existing = map.get(r.id);
            if (existing) {
              existing.availablePetsCount += r.availablePetsCount;
            } else {
              map.set(r.id, { ...r });
            }
          }
          return Array.from(map.values()).sort(
            (a, b) => b.availablePetsCount - a.availablePetsCount
          );
        });
      }
      setPage(body.meta?.page ?? nextPage);
      setTotalPages(body.meta?.totalPages ?? totalPages);
    } catch {
      setLoadError("Unable to load pets right now.");
    } finally {
      setIsLoadingMore(false);
    }
  }, [userLocation, isLoadingMore, page, totalPages, selectedSpecies]);

  const retryLoadPets = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  // Listen for user returning to tab/window after clicking outbound application link
  useEffect(() => {
    const handleReturn = () => {
      if (awaitingReturnRef.current) {
        const petId = awaitingReturnRef.current;
        const target = pets.find((p) => p.id === petId);
        if (target) {
          setPendingApplyConfirmationPet(target);
        }
      }
    };

    window.addEventListener("focus", handleReturn);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        handleReturn();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("focus", handleReturn);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [pets]);

  // Derive breed options dynamically from available inventory + "Not Specified"
  const availableBreeds = [
    ...Array.from(
      new Set(
        pets
          .filter((p) => selectedSpecies === "all" || p.species === selectedSpecies)
          .map((p) => p.breed?.trim())
          .filter((b): b is string => Boolean(b))
      )
    ).sort((a, b) => a.localeCompare(b)),
    NOT_SPECIFIED_BREED,
  ];

  // Filter available pets based on selected species, distance radius, lifestyle toggles & pet attributes
  const filteredPets = pets.filter((pet) => {
    // 1. If a pet has already been saved to the pack, do not show it in the browsing stack
    if (savedPets.some((p) => p.id === pet.id)) {
      return false;
    }

    if (selectedSpecies !== "all" && pet.species !== selectedSpecies) {
      return false;
    }
    if (userLocation && pet.distanceMiles > userLocation.radiusMiles) {
      return false;
    }
    if (lifestyleFilters.apartmentOnly && !pet.compatibility.apartmentFriendly) {
      return false;
    }
    if (lifestyleFilters.catFriendlyOnly && pet.compatibility.goodWithCats !== true) {
      return false;
    }
    if (lifestyleFilters.dogFriendlyOnly && pet.compatibility.goodWithDogs !== true) {
      return false;
    }
    if (lifestyleFilters.kidFriendlyOnly && pet.compatibility.goodWithKids !== true) {
      return false;
    }

    return matchesAttributeFilters(pet, attributeFilters);
  });

  const activePet = filteredPets[currentIndex];
  const isDeckEmpty = currentIndex >= filteredPets.length;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    const timer = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(timer);
  }, []);

  const handlePass = useCallback(() => {
    showToast("Not a perfect match! Hope they find their human 💛");
    setCurrentIndex((prev) => prev + 1);
  }, [showToast]);

  const handleSave = useCallback(() => {
    if (activePet && !savedPets.some((p) => p.id === activePet.id)) {
      setSavedPets((prev) => [...prev, activePet]);
      showToast(`Added ${activePet.name} to your saved pack! 🎉`);
    }
    // Since activePet is removed from filteredPets upon saving, the next companion naturally shifts to currentIndex.
    // If the saved pet was the last one in the deck, advance currentIndex to trigger the completed deck state.
    if (currentIndex >= filteredPets.length - 1) {
      setCurrentIndex(filteredPets.length);
    }
  }, [activePet, savedPets, currentIndex, filteredPets.length, showToast]);

  const canPrev = currentIndex > 0;
  const canNext = currentIndex < filteredPets.length;
  const canUndo = canPrev;

  const handlePrev = useCallback(() => {
    if (currentIndex <= 0) return;
    setCurrentIndex(currentIndex - 1);
  }, [currentIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex >= filteredPets.length) return;
    setCurrentIndex(currentIndex + 1);
  }, [currentIndex, filteredPets.length]);

  const handleUndo = handlePrev;

  const toggleSavePet = useCallback((pet: Pet) => {
    setSavedPets((prev) => {
      const exists = prev.some((p) => p.id === pet.id);
      if (exists) {
        showToast(`Removed ${pet.name} from your pack.`);
        return prev.filter((p) => p.id !== pet.id);
      } else {
        showToast(`Saved ${pet.name} to your pack! 🐾`);
        if (activePet && pet.id === activePet.id) {
          activePetActedOnInModalRef.current = true;
        }
        return [...prev, pet];
      }
    });
  }, [activePet, showToast]);

  const isSaved = useCallback((petId: string) => {
    return savedPets.some((p) => p.id === petId);
  }, [savedPets]);

  const toggleApplied = useCallback((petId: string) => {
    const targetPet = pets.find((p) => p.id === petId);
    const petName = targetPet ? targetPet.name : "this pet";

    setAppliedPetIds((prev) => {
      const isAlreadyApplied = prev.includes(petId);
      if (isAlreadyApplied) {
        showToast(`Unmarked application for ${petName}`);
        return prev.filter((id) => id !== petId);
      } else {
        showToast(`Marked as applied for ${petName}! Saved to pack! 💌`);
        
        // Auto-save to pack if not already saved
        if (targetPet) {
          setSavedPets((savedPrev) => {
            if (!savedPrev.some((p) => p.id === petId)) {
              return [...savedPrev, targetPet];
            }
            return savedPrev;
          });
        }

        // If this is the active pet in the deck, flag it so closing the modal advances the deck
        if (activePet && petId === activePet.id) {
          activePetActedOnInModalRef.current = true;
        }

        return [...prev, petId];
      }
    });
  }, [activePet, showToast]);

  const isApplied = useCallback((petId: string) => {
    return appliedPetIds.includes(petId);
  }, [appliedPetIds]);

  const toggleLifestyleFilter = useCallback((key: keyof LifestyleFilterState) => {
    setLifestyleFilters((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setCurrentIndex(0);
  }, []);

  const setAttributeFilter = useCallback(
    <K extends keyof PetAttributeFilters>(key: K, value: PetAttributeFilters[K]) => {
      setAttributeFilters((prev) => ({
        ...prev,
        [key]: value,
      }));
      setCurrentIndex(0);
    },
    []
  );

  const resetAttributeFilters = useCallback(() => {
    setAttributeFilters(INITIAL_ATTRIBUTE_FILTERS);
    setCurrentIndex(0);
  }, []);

  const hasActiveAttributeFilters =
    attributeFilters.breeds.length > 0 ||
    attributeFilters.ages.length > 0 ||
    attributeFilters.genders.length > 0 ||
    attributeFilters.minWeight.trim() !== "" ||
    attributeFilters.maxWeight.trim() !== "" ||
    attributeFilters.hypoallergenic !== "any";

  const resetAllFilters = useCallback(() => {
    setSelectedSpecies("all");
    setLifestyleFilters({
      apartmentOnly: false,
      catFriendlyOnly: false,
      dogFriendlyOnly: false,
      kidFriendlyOnly: false,
    });
    setAttributeFilters(INITIAL_ATTRIBUTE_FILTERS);
    setCurrentIndex(0);
  }, []);

  const openProfile = useCallback((pet: Pet) => {
    activePetActedOnInModalRef.current = false;
    setInspectingPet(pet);
  }, []);

  const closeProfile = useCallback(() => {
    // If the pet viewed was the active deck pet, and was marked applied or saved in the modal,
    // advance the deck to the next companion so the user isn't stuck on that card
    if (inspectingPet && activePet && inspectingPet.id === activePet.id) {
      const isPetApplied = appliedPetIds.includes(activePet.id);
      const isPetSaved = savedPets.some((p) => p.id === activePet.id);
      if (activePetActedOnInModalRef.current || isPetApplied || isPetSaved) {
        setCurrentIndex((prev) => prev + 1);
      }
    }
    activePetActedOnInModalRef.current = false;
    setInspectingPet(null);
  }, [inspectingPet, activePet, appliedPetIds, savedPets]);

  const recordOutboundApplyClick = useCallback((pet: Pet) => {
    // Record pending pet without marking applied or saved automatically
    awaitingReturnRef.current = pet.id;
    setPendingApplyConfirmationPet(pet);
  }, []);

  const confirmApplicationSubmitted = useCallback((pet: Pet) => {
    awaitingReturnRef.current = null;
    setPendingApplyConfirmationPet(null);

    // Mark as applied
    setAppliedPetIds((prev) => {
      if (!prev.includes(pet.id)) {
        return [...prev, pet.id];
      }
      return prev;
    });

    // Mark as saved
    setSavedPets((prev) => {
      if (!prev.some((p) => p.id === pet.id)) {
        return [...prev, pet];
      }
      return prev;
    });

    // If this is the active pet in the deck, flag it so closing the modal advances the deck
    if (activePet && pet.id === activePet.id) {
      activePetActedOnInModalRef.current = true;
    }

    showToast(`Marked as applied for ${pet.name} and saved to your pack! 💌`);
  }, [activePet, showToast]);

  const archivePet = useCallback((pet: Pet, reason?: string) => {
    setSavedPets((prev) => prev.filter((p) => p.id !== pet.id));
    const archivedItem: Pet = {
      ...pet,
      status: "removed_from_shelter",
      archivedReason: reason || "Listing removed by rescue syndication feed",
      archivedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };
    setArchivedPets((prev) => [archivedItem, ...prev.filter((p) => p.id !== pet.id)]);
    showToast(`Moved ${pet.name} to archive 📦`);
  }, [showToast]);

  const restoreArchivedPet = useCallback((pet: Pet) => {
    setArchivedPets((prev) => prev.filter((p) => p.id !== pet.id));
    setSavedPets((prev) => [...prev, { ...pet, status: "available" }]);
    showToast(`Restored ${pet.name} to your active pack! 🐾`);
  }, [showToast]);

  const removeArchivedPet = useCallback((pet: Pet) => {
    setArchivedPets((prev) => prev.filter((p) => p.id !== pet.id));
    showToast(`Removed ${pet.name} from your archive.`);
  }, [showToast]);

  const dismissApplicationConfirmation = useCallback(() => {
    awaitingReturnRef.current = null;
    setPendingApplyConfirmationPet(null);
    showToast("No problem! You can decide to save or mark as applied anytime.");
  }, [showToast]);

  return {
    userLocation,
    setUserLocation,
    isLocationLoaded,
    selectedSpecies,
    setSelectedSpecies: (species: Species | "all") => {
      setSelectedSpecies(species);
      setCurrentIndex(0); // Reset index on filter change
    },
    lifestyleFilters,
    toggleLifestyleFilter,
    attributeFilters,
    availableBreeds,
    setAttributeFilter,
    resetAttributeFilters,
    hasActiveAttributeFilters,
    resetAllFilters,
    activePet,
    isDeckEmpty,
    isLoadingPets,
    isLoadingMore,
    hasMorePages,
    loadMorePets,
    rescues,
    loadError,
    retryLoadPets,
    savedPets,
    archivedPets,
    archivePet,
    restoreArchivedPet,
    removeArchivedPet,
    appliedPetIds,
    inspectingPet,
    toastMessage,
    pendingApplyConfirmationPet,
    totalCount: filteredPets.length,
    currentIndex,
    isSaved,
    isApplied,
    toggleSavePet,
    toggleApplied,
    openProfile,
    closeProfile,
    handlePass,
    handleSave,
    canUndo,
    handleUndo,
    canPrev,
    handlePrev,
    canNext,
    handleNext,
    currentNumber: currentIndex + 1,
    recordOutboundApplyClick,
    confirmApplicationSubmitted,
    dismissApplicationConfirmation,
  };
}
