import { describe, it, expect } from "vitest";
import {
  mapRescueGroupsResponse,
  MockPetAdapter,
  RescueGroupsResponse,
} from "../pet-service";

describe("mapRescueGroupsResponse", () => {
  it("maps animals, sorts photos by order, rounds weight, and extracts sideloaded rescues & pagination meta", () => {
    const samplePayload: RescueGroupsResponse = {
      meta: { count: 140, pages: 2, pageReturned: 1 },
      data: [
        {
          id: "12345",
          type: "animals",
          attributes: {
            name: "Biscuit",
            breedPrimary: "Beagle Mix",
            ageString: "2 yrs",
            sex: "Female",
            sizeGroup: "Medium",
            sizeCurrent: 26.6,
            distance: 4.32,
            url: "https://rescuegroups.org/animals/12345",
            isCatsOk: true,
            isDogsOk: true,
            isKidsOk: null,
            descriptionText: "Friendly beagle mix who loves walks.",
          },
          relationships: {
            pictures: { data: [{ id: "pic-2", type: "pictures" }, { id: "pic-1", type: "pictures" }] },
            orgs: { data: [{ id: "org-1", type: "orgs" }] },
            locations: { data: [{ id: "loc-1", type: "locations" }] },
            species: { data: [{ id: "sp-1", type: "species" }] },
          },
        },
      ],
      included: [
        { id: "pic-2", type: "pictures", attributes: { order: 2, large: { url: "https://cdn.example.com/biscuit-2.jpg" } } },
        { id: "pic-1", type: "pictures", attributes: { order: 1, large: { url: "https://cdn.example.com/biscuit-1.jpg" } } },
        { id: "org-1", type: "orgs", attributes: { name: "PNW Rescue", adoptionUrl: "https://pnwrescue.org/apply" } },
        { id: "loc-1", type: "locations", attributes: { city: "Seattle", state: "WA" } },
        { id: "sp-1", type: "species", attributes: { singular: "Dog" } },
      ],
    };

    const { pets, rescues, meta } = mapRescueGroupsResponse(samplePayload);
    expect(pets).toHaveLength(1);
    expect(pets[0].name).toBe("Biscuit");
    expect(pets[0].species).toBe("dog");
    expect(pets[0].breed).toBe("Beagle Mix");
    expect(pets[0].weightLbs).toBe(27);
    expect(pets[0].distanceMiles).toBe(4.3);
    // order: 1 should come before order: 2
    expect(pets[0].photos).toEqual([
      "https://cdn.example.com/biscuit-1.jpg",
      "https://cdn.example.com/biscuit-2.jpg",
    ]);
    expect(pets[0].listingUrl).toBe("https://rescuegroups.org/animals/12345");

    expect(rescues).toHaveLength(1);
    expect(rescues[0].name).toBe("PNW Rescue");
    expect(rescues[0].availablePetsCount).toBe(1);
    expect(meta).toEqual({ page: 1, totalPages: 2, totalCount: 140 });
  });

  it("handles missing photos and missing breed cleanly", () => {
    const sparsePayload: RescueGroupsResponse = {
      data: [
        {
          id: "999",
          type: "animals",
          attributes: {
            name: "Shadow",
            sex: "Male",
          },
        },
      ],
    };

    const { pets, rescues } = mapRescueGroupsResponse(sparsePayload, "cat");
    expect(pets[0].name).toBe("Shadow");
    expect(pets[0].species).toBe("cat");
    expect(pets[0].breed).toBe("");
    expect(pets[0].photos).toEqual([]);
    expect(pets[0].listingUrl).toBe("https://rescuegroups.org");
    expect(rescues).toEqual([]);
  });
});

describe("MockPetAdapter", () => {
  it("filters mock pets by species and radius and returns mock rescues + meta", async () => {
    const adapter = new MockPetAdapter();
    const { pets, rescues, meta } = await adapter.searchAvailablePets({
      species: "cat",
      radiusMiles: 25,
    });
    expect(pets.length).toBeGreaterThan(0);
    expect(pets.every((p) => p.species === "cat")).toBe(true);
    expect(pets.every((p) => Boolean(p.listingUrl))).toBe(true);
    expect(rescues.length).toBeGreaterThan(0);
    expect(meta.totalPages).toBe(1);
  });
});
