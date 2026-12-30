import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { usePetDeck } from "../usePetDeck";
import { MOCK_PETS, MOCK_ARCHIVED_PETS } from "@/data/mock-pets";

describe("usePetDeck", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("filters pets by species, lifestyle, and attributes, and resets cleanly", () => {
    const { result } = renderHook(() => usePetDeck());
    const expectedDogs = MOCK_PETS.filter((p) => p.species === "dog").length;
    const expectedCats = MOCK_PETS.filter((p) => p.species === "cat").length;

    expect(result.current.totalCount).toBe(MOCK_PETS.length);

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
      result.current.setAttributeFilter("goodWithCats", true);
    });
    expect(result.current.activePet?.compatibility.apartmentFriendly).toBe(true);
    expect(result.current.activePet?.compatibility.goodWithCats).toBe(true);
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
