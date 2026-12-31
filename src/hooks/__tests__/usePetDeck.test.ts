import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  usePetDeck,
  matchesAttributeFilters,
  INITIAL_ATTRIBUTE_FILTERS,
  NOT_SPECIFIED_BREED,
} from "../usePetDeck";
import { MOCK_PETS, MOCK_ARCHIVED_PETS } from "@/data/mock-pets";
import { Pet } from "@/types/pet";

function makeMockPet(overrides: Partial<Pet> = {}): Pet {
  return {
    ...MOCK_PETS[0],
    id: "test-pet",
    breed: "Terrier Mix",
    age: "2 yrs",
    gender: "Male",
    weightLbs: 30,
    weightRangeLbs: undefined,
    hypoallergenic: false,
    ...overrides,
  };
}

describe("matchesAttributeFilters (pure filter logic)", () => {
  it("matches multi-select breeds with OR logic and handles Not Specified for blank breeds", () => {
    const terrier = makeMockPet({ breed: "Terrier Mix" });
    const unknownBreed = makeMockPet({ breed: "" });

    expect(
      matchesAttributeFilters(terrier, {
        ...INITIAL_ATTRIBUTE_FILTERS,
        breeds: ["Golden Retriever Mix", "Terrier Mix"],
      })
    ).toBe(true);

    expect(
      matchesAttributeFilters(unknownBreed, {
        ...INITIAL_ATTRIBUTE_FILTERS,
        breeds: [NOT_SPECIFIED_BREED],
      })
    ).toBe(true);

    expect(
      matchesAttributeFilters(terrier, {
        ...INITIAL_ATTRIBUTE_FILTERS,
        breeds: [NOT_SPECIFIED_BREED],
      })
    ).toBe(false);
  });

  it("matches multi-select ages and genders", () => {
    const youngFemale = makeMockPet({ age: "2 yrs", gender: "Female" });

    expect(
      matchesAttributeFilters(youngFemale, {
        ...INITIAL_ATTRIBUTE_FILTERS,
        ages: ["young", "adult"],
        genders: ["Female"],
      })
    ).toBe(true);

    expect(
      matchesAttributeFilters(youngFemale, {
        ...INITIAL_ATTRIBUTE_FILTERS,
        ages: ["senior"],
      })
    ).toBe(false);
  });

  it("matches pet weight ranges using interval overlap and supports kg conversion", () => {
    const rangePet = makeMockPet({ weightLbs: 38, weightRangeLbs: { min: 35, max: 42 } });
    const noWeightPet = makeMockPet({ weightLbs: undefined, weightRangeLbs: undefined });

    // Overlaps [35, 42] with [40, 60]
    expect(
      matchesAttributeFilters(rangePet, {
        ...INITIAL_ATTRIBUTE_FILTERS,
        minWeight: "40",
        maxWeight: "60",
        weightUnit: "lbs",
      })
    ).toBe(true);

    // Does not overlap [35, 42] with [43, 60]
    expect(
      matchesAttributeFilters(rangePet, {
        ...INITIAL_ATTRIBUTE_FILTERS,
        minWeight: "43",
        maxWeight: "60",
        weightUnit: "lbs",
      })
    ).toBe(false);

    // 18 kg ≈ 39.7 lbs -> overlaps [35, 42]
    expect(
      matchesAttributeFilters(rangePet, {
        ...INITIAL_ATTRIBUTE_FILTERS,
        minWeight: "18",
        maxWeight: "25",
        weightUnit: "kg",
      })
    ).toBe(true);

    // Missing weight is excluded when a weight filter is active
    expect(
      matchesAttributeFilters(noWeightPet, {
        ...INITIAL_ATTRIBUTE_FILTERS,
        minWeight: "10",
        maxWeight: "50",
        weightUnit: "lbs",
      })
    ).toBe(false);
  });

  it("filters hypoallergenic strictly by yes, no, or unknown", () => {
    const hypoYes = makeMockPet({ hypoallergenic: true });
    const hypoNo = makeMockPet({ hypoallergenic: false });
    const hypoUnknown = makeMockPet({ hypoallergenic: null });

    expect(
      matchesAttributeFilters(hypoYes, { ...INITIAL_ATTRIBUTE_FILTERS, hypoallergenic: "yes" })
    ).toBe(true);
    expect(
      matchesAttributeFilters(hypoUnknown, { ...INITIAL_ATTRIBUTE_FILTERS, hypoallergenic: "yes" })
    ).toBe(false);
    expect(
      matchesAttributeFilters(hypoNo, { ...INITIAL_ATTRIBUTE_FILTERS, hypoallergenic: "no" })
    ).toBe(true);
    expect(
      matchesAttributeFilters(hypoUnknown, { ...INITIAL_ATTRIBUTE_FILTERS, hypoallergenic: "unknown" })
    ).toBe(true);
  });
});

describe("usePetDeck", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("derives breed options dynamically + Not Specified, filters by species/lifestyle/attributes, and resets", () => {
    const { result } = renderHook(() => usePetDeck());
    const expectedDogs = MOCK_PETS.filter((p) => p.species === "dog").length;
    const expectedCats = MOCK_PETS.filter((p) => p.species === "cat").length;

    expect(result.current.totalCount).toBe(MOCK_PETS.length);
    expect(result.current.availableBreeds).toContain("Terrier Mix");
    expect(result.current.availableBreeds).toContain(NOT_SPECIFIED_BREED);

    act(() => result.current.setSelectedSpecies("dog"));
    expect(result.current.totalCount).toBe(expectedDogs);
    expect(result.current.activePet?.species).toBe("dog");

    act(() => result.current.setSelectedSpecies("cat"));
    expect(result.current.totalCount).toBe(expectedCats);
    expect(result.current.activePet?.species).toBe("cat");

    act(() => result.current.resetAllFilters());
    expect(result.current.totalCount).toBe(MOCK_PETS.length);

    act(() => {
      result.current.toggleLifestyleFilter("apartmentOnly");
      result.current.toggleLifestyleFilter("kidFriendlyOnly");
      result.current.setAttributeFilter("hypoallergenic", "yes");
    });
    expect(result.current.activePet?.compatibility.apartmentFriendly).toBe(true);
    expect(result.current.activePet?.compatibility.goodWithKids).toBe(true);
    expect(result.current.activePet?.hypoallergenic).toBe(true);
    expect(result.current.hasActiveAttributeFilters).toBe(true);

    act(() => result.current.resetAllFilters());
    expect(result.current.hasActiveAttributeFilters).toBe(false);
    expect(result.current.totalCount).toBe(MOCK_PETS.length);
  });

  it("excludes saved pets from the browsing stack without skipping the next pet", () => {
    const { result } = renderHook(() => usePetDeck());
    const firstPet = result.current.activePet!;
    const secondPet = MOCK_PETS[1];

    act(() => result.current.handleSave());

    expect(result.current.savedPets.map((p) => p.id)).toContain(firstPet.id);
    expect(result.current.totalCount).toBe(MOCK_PETS.length - 1);
    expect(result.current.activePet?.id).toBe(secondPet.id);
  });

  it("navigates forward to an empty end-of-deck state and supports stepping back", () => {
    const { result } = renderHook(() => usePetDeck());
    const count = result.current.totalCount;

    expect(result.current.canPrev).toBe(false);
    expect(result.current.canNext).toBe(true);

    act(() => result.current.handleNext());
    expect(result.current.currentIndex).toBe(1);
    expect(result.current.canPrev).toBe(true);

    act(() => result.current.handlePrev());
    expect(result.current.currentIndex).toBe(0);

    for (let i = 0; i < count; i++) {
      act(() => result.current.handleNext());
    }
    expect(result.current.isDeckEmpty).toBe(true);
    expect(result.current.activePet).toBeUndefined();
  });

  it("handles outbound apply confirmation without auto-marking on click", () => {
    const { result } = renderHook(() => usePetDeck());
    const pet = result.current.activePet!;

    act(() => result.current.recordOutboundApplyClick(pet));
    expect(result.current.pendingApplyConfirmationPet?.id).toBe(pet.id);
    expect(result.current.isApplied(pet.id)).toBe(false);
    expect(result.current.isSaved(pet.id)).toBe(false);

    act(() => result.current.dismissApplicationConfirmation());
    expect(result.current.pendingApplyConfirmationPet).toBeNull();
    expect(result.current.isApplied(pet.id)).toBe(false);

    act(() => result.current.recordOutboundApplyClick(pet));
    act(() => result.current.confirmApplicationSubmitted(pet));
    expect(result.current.isApplied(pet.id)).toBe(true);
    expect(result.current.isSaved(pet.id)).toBe(true);
  });

  it("loads archived pets and allows dismissing or archiving entries", () => {
    const { result } = renderHook(() => usePetDeck());
    expect(result.current.archivedPets.length).toBe(MOCK_ARCHIVED_PETS.length);

    const firstArchived = result.current.archivedPets[0];
    act(() => result.current.removeArchivedPet(firstArchived));
    expect(result.current.archivedPets.some((p) => p.id === firstArchived.id)).toBe(false);

    const active = result.current.activePet!;
    act(() => result.current.handleSave());
    act(() => result.current.archivePet(active, "Adopted locally"));
    expect(result.current.isSaved(active.id)).toBe(false);
    expect(result.current.archivedPets[0].id).toBe(active.id);
    expect(result.current.archivedPets[0].archivedReason).toBe("Adopted locally");
  });
});
