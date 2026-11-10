"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { MOCK_PETS, MOCK_ARCHIVED_PETS } from "@/data/mock-pets";
import { Pet, Species } from "@/types/pet";

export interface LifestyleFilterState {
  apartmentOnly: boolean;
  catFriendlyOnly: boolean;
  dogFriendlyOnly: boolean;
}

export interface UserLocation {
  city: string;
  state: string;
  zip?: string;
  radiusMiles: number;
}

export interface PetAttributeFilters {
  breed: string;
  size: 'all' | 'Small' | 'Medium' | 'Large';
  gender: 'all' | 'Male' | 'Female';
  age: 'all' | 'puppy_kitten' | 'young' | 'adult' | 'senior';
  color: string;
  goodWithDogs: boolean;
  goodWithCats: boolean;
  goodWithKids: boolean;
}

export const INITIAL_ATTRIBUTE_FILTERS: PetAttributeFilters = {
  breed: 'all',
  size: 'all',
  gender: 'all',
  age: 'all',
  color: 'all',
  goodWithDogs: false,
  goodWithCats: false,
  goodWithKids: false,
};

export function usePetDeck() {
  const [selectedSpecies, setSelectedSpecies] = useState<Species | "all">("all");
  const [lifestyleFilters, setLifestyleFilters] = useState<LifestyleFilterState>({
    apartmentOnly: false,
    catFriendlyOnly: false,
    dogFriendlyOnly: false,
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

  // Listen for user returning to tab/window after clicking outbound application link
  useEffect(() => {
    const handleReturn = () => {
      if (awaitingReturnRef.current) {
        const petId = awaitingReturnRef.current;
        const target = MOCK_PETS.find((p) => p.id === petId);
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
  }, []);

  // Filter available pets based on selected species, distance radius, lifestyle toggles & pet attributes
  const filteredPets = MOCK_PETS.filter((pet) => {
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

    // Baseline Pet Attribute Filters
    if (attributeFilters.breed !== "all") {
      if (!pet.breed.toLowerCase().includes(attributeFilters.breed.toLowerCase())) {
        return false;
      }
    }
    if (attributeFilters.size !== "all") {
      if (pet.size !== attributeFilters.size) {
        return false;
      }
    }
    if (attributeFilters.gender !== "all") {
      if (pet.gender !== attributeFilters.gender) {
        return false;
      }
    }
    if (attributeFilters.age !== "all") {
      const parsedYears = parseInt(pet.age, 10);
      if (attributeFilters.age === "puppy_kitten" && (isNaN(parsedYears) || parsedYears >= 1)) {
        return false;
      }
      if (attributeFilters.age === "young" && (isNaN(parsedYears) || parsedYears < 1 || parsedYears > 3)) {
        return false;
      }
      if (attributeFilters.age === "adult" && (isNaN(parsedYears) || parsedYears < 4 || parsedYears > 7)) {
        return false;
      }
      if (attributeFilters.age === "senior" && (isNaN(parsedYears) || parsedYears < 8)) {
        return false;
      }
    }
    if (attributeFilters.color !== "all" && pet.color) {
      if (!pet.color.toLowerCase().includes(attributeFilters.color.toLowerCase())) {
        return false;
      }
    }
    if (attributeFilters.goodWithDogs && pet.compatibility.goodWithDogs !== true) {
      return false;
    }
    if (attributeFilters.goodWithCats && pet.compatibility.goodWithCats !== true) {
      return false;
    }
    if (attributeFilters.goodWithKids && pet.compatibility.goodWithKids !== true) {
      return false;
    }

    return true;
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
  const canNext = currentIndex < filteredPets.length - 1;
  const canUndo = canPrev;

  const handlePrev = useCallback(() => {
    if (currentIndex <= 0) return;
    const prevIndex = currentIndex - 1;
    const restoredPet = filteredPets[prevIndex];
    setCurrentIndex(prevIndex);
    if (restoredPet) {
      showToast(`Moved back to ${restoredPet.name} ↺`);
    }
  }, [currentIndex, filteredPets, showToast]);

  const handleNext = useCallback(() => {
    if (currentIndex >= filteredPets.length - 1) return;
    const nextIndex = currentIndex + 1;
    const nextPet = filteredPets[nextIndex];
    setCurrentIndex(nextIndex);
    if (nextPet) {
      showToast(`Moved forward to ${nextPet.name} ➔`);
    }
  }, [currentIndex, filteredPets, showToast]);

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
    const targetPet = MOCK_PETS.find((p) => p.id === petId);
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
    attributeFilters.breed !== "all" ||
    attributeFilters.size !== "all" ||
    attributeFilters.gender !== "all" ||
    attributeFilters.age !== "all" ||
    attributeFilters.color !== "all" ||
    attributeFilters.goodWithDogs ||
    attributeFilters.goodWithCats ||
    attributeFilters.goodWithKids;

  const resetAllFilters = useCallback(() => {
    setSelectedSpecies("all");
    setLifestyleFilters({
      apartmentOnly: false,
      catFriendlyOnly: false,
      dogFriendlyOnly: false,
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

  const handleRestart = useCallback(() => {
    setCurrentIndex(0);
  }, []);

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
    setAttributeFilter,
    resetAttributeFilters,
    hasActiveAttributeFilters,
    resetAllFilters,
    activePet,
    isDeckEmpty,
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
    handleRestart,
    recordOutboundApplyClick,
    confirmApplicationSubmitted,
    dismissApplicationConfirmation,
  };
}
