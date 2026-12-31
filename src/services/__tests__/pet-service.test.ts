import { describe, it, expect } from "vitest";
import {
  mapRescueGroupsResponse,
  MockPetAdapter,
  RescueGroupsResponse,
} from "../pet-service";

describe("mapRescueGroupsResponse", () => {
  it("maps RescueGroups v5 JSON:API animals with first photo, listing URL, and org location", () => {
    const samplePayload: RescueGroupsResponse = {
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
            sizeCurrent: 26,
            distance: 4.32,
            url: "https://rescuegroups.org/animals/12345",
            isCatsOk: true,
            isDogsOk: true,
            isKidsOk: null,
            descriptionText: "Friendly beagle mix who loves walks.",
          },
          relationships: {
            pictures: { data: [{ id: "pic-1", type: "pictures" }, { id: "pic-2", type: "pictures" }] },
            orgs: { data: [{ id: "org-1", type: "orgs" }] },
            locations: { data: [{ id: "loc-1", type: "locations" }] },
            species: { data: [{ id: "sp-1", type: "species" }] },
          },
        },
      ],
      included: [
        { id: "pic-1", type: "pictures", attributes: { large: { url: "https://cdn.example.com/biscuit-1.jpg" } } },
        { id: "pic-2", type: "pictures", attributes: { large: { url: "https://cdn.example.com/biscuit-2.jpg" } } },
        { id: "org-1", type: "orgs", attributes: { name: "PNW Rescue", adoptionUrl: "https://pnwrescue.org/apply" } },
        { id: "loc-1", type: "locations", attributes: { city: "Seattle", state: "WA" } },
        { id: "sp-1", type: "species", attributes: { singular: "Dog" } },
      ],
    };

    const pets = mapRescueGroupsResponse(samplePayload);
    expect(pets).toHaveLength(1);
    expect(pets[0].name).toBe("Biscuit");
    expect(pets[0].species).toBe("dog");
    expect(pets[0].breed).toBe("Beagle Mix");
    expect(pets[0].gender).toBe("Female");
    expect(pets[0].weightLbs).toBe(26);
    expect(pets[0].distanceMiles).toBe(4.3);
    expect(pets[0].photos).toEqual(["https://cdn.example.com/biscuit-1.jpg"]);
    expect(pets[0].listingUrl).toBe("https://rescuegroups.org/animals/12345");
    expect(pets[0].shelter.name).toBe("PNW Rescue");
    expect(pets[0].shelter.city).toBe("Seattle");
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

    const pets = mapRescueGroupsResponse(sparsePayload, "cat");
    expect(pets[0].name).toBe("Shadow");
    expect(pets[0].species).toBe("cat");
    expect(pets[0].breed).toBe("");
    expect(pets[0].photos).toEqual([]);
    expect(pets[0].listingUrl).toBe("https://rescuegroups.org");
  });
});

describe("MockPetAdapter", () => {
  it("filters mock pets by species and radius", async () => {
    const adapter = new MockPetAdapter();
    const cats = await adapter.searchAvailablePets({ species: "cat", radiusMiles: 25 });
    expect(cats.length).toBeGreaterThan(0);
    expect(cats.every((p) => p.species === "cat")).toBe(true);
    expect(cats.every((p) => Boolean(p.listingUrl))).toBe(true);
  });
});
