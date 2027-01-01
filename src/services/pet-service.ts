import { MOCK_PETS } from "@/data/mock-pets";
import { LOCAL_RESCUES, RescueOrganization } from "@/data/mock-rescues";
import { Pet, Species } from "@/types/pet";

export interface PetSearchParams {
  zip?: string;
  city?: string;
  radiusMiles?: number;
  species?: Species | "all";
  page?: number;
  limit?: number;
}

export interface PetSearchMeta {
  page: number;
  totalPages: number;
  totalCount: number;
}

export interface PetSearchResult {
  pets: Pet[];
  rescues: RescueOrganization[];
  meta: PetSearchMeta;
}

export interface PetService {
  searchAvailablePets(params: PetSearchParams): Promise<PetSearchResult>;
}

// --- RescueGroups.org JSON:API v5 minimal response shapes ---

interface RgResource {
  id: string;
  type: string;
  attributes?: Record<string, unknown>;
  relationships?: Record<string, { data?: { id: string; type: string }[] | { id: string; type: string } | null }>;
}

export interface RescueGroupsResponse {
  data?: RgResource[];
  included?: RgResource[];
  meta?: {
    count?: number;
    pages?: number;
    pageReturned?: number;
  };
}

function getRelIds(resource: RgResource, key: string): string[] {
  const rel = resource.relationships?.[key]?.data;
  if (!rel) return [];
  return Array.isArray(rel) ? rel.map((r) => r.id) : [rel.id];
}

function asString(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

function asBoolOrNull(val: unknown): boolean | null {
  if (typeof val === "boolean") return val;
  return null;
}

function normalizeSize(val: unknown): "Small" | "Medium" | "Large" {
  const s = asString(val).toLowerCase();
  if (s.includes("small")) return "Small";
  if (s.includes("large") || s.includes("extra")) return "Large";
  return "Medium";
}

function normalizeSpecies(raw: string): Species {
  return raw.toLowerCase().includes("cat") ? "cat" : "dog";
}

// Pure mapper exported for unit testing against sample RescueGroups v5 JSON payloads
export function mapRescueGroupsResponse(
  payload: RescueGroupsResponse,
  fallbackSpecies?: Species | "all"
): PetSearchResult {
  const animals = payload.data ?? [];
  const included = payload.included ?? [];

  const byKey = new Map<string, RgResource>();
  for (const item of included) {
    byKey.set(`${item.type}:${item.id}`, item);
  }

  const rescueMap = new Map<string, RescueOrganization>();

  const pets: Pet[] = animals.map((animal) => {
    const attrs = animal.attributes ?? {};

    // Sort pictures by RescueGroups `order` field so the rescue's cover photo is first
    const pictureIds = getRelIds(animal, "pictures");
    const sortedPics = pictureIds
      .map((picId) => byKey.get(`pictures:${picId}`)?.attributes)
      .filter((p): p is Record<string, unknown> => Boolean(p))
      .sort((a, b) => {
        const ordA = typeof a.order === "number" ? a.order : Number.MAX_SAFE_INTEGER;
        const ordB = typeof b.order === "number" ? b.order : Number.MAX_SAFE_INTEGER;
        return ordA - ordB;
      });

    const photos: string[] = [];
    for (const pic of sortedPics) {
      const large = pic.large as { url?: string } | undefined;
      const original = pic.original as { url?: string } | undefined;
      const url = asString(large?.url) || asString(original?.url);
      if (url && !photos.includes(url)) {
        photos.push(url);
      }
    }
    if (photos.length === 0) {
      const thumb = asString(attrs.pictureThumbnailUrl);
      if (thumb) photos.push(thumb);
    }

    // Resolve org & location
    const orgId = getRelIds(animal, "orgs")[0];
    const orgAttrs = orgId ? byKey.get(`orgs:${orgId}`)?.attributes : undefined;
    const locId = getRelIds(animal, "locations")[0];
    const locAttrs = locId ? byKey.get(`locations:${locId}`)?.attributes : undefined;

    // Resolve species
    const speciesId = getRelIds(animal, "species")[0];
    const speciesAttrs = speciesId ? byKey.get(`species:${speciesId}`)?.attributes : undefined;
    const speciesRaw =
      asString(speciesAttrs?.singular) ||
      (fallbackSpecies && fallbackSpecies !== "all" ? fallbackSpecies : "dog");

    const orgName = asString(orgAttrs?.name) || "Local Rescue";
    const city = asString(locAttrs?.city) || asString(orgAttrs?.city) || "Nearby";
    const state = asString(locAttrs?.state) || asString(orgAttrs?.state) || "";
    const orgWebsite = asString(orgAttrs?.adoptionUrl) || asString(orgAttrs?.url) || "https://rescuegroups.org";
    const listingUrl = asString(attrs.url) || orgWebsite;

    const weightRaw =
      typeof attrs.sizeCurrent === "number" ? Math.round(attrs.sizeCurrent) : undefined;
    const distanceRaw = typeof attrs.distance === "number" ? Math.round(attrs.distance * 10) / 10 : 0;

    // Accumulate live local rescues from sideloaded orgs (zero extra API calls)
    if (orgId) {
      const existing = rescueMap.get(orgId);
      if (existing) {
        existing.availablePetsCount += 1;
      } else {
        const locationLabel = state ? `${city}, ${state}` : city;
        rescueMap.set(orgId, {
          id: `rg-org-${orgId}`,
          name: orgName,
          location: locationLabel,
          distance: distanceRaw > 0 ? `${distanceRaw} mi away` : "Nearby",
          tagline: asString(orgAttrs?.services) || "Local rescue partner",
          description:
            asString(orgAttrs?.about) ||
            asString(orgAttrs?.adoptionProcess) ||
            `Adoptable companions syndicated via RescueGroups from ${orgName}.`,
          badge: asString(orgAttrs?.type) || "Rescue",
          websiteUrl: orgWebsite,
          intakeType: "Shelter & Foster",
          availablePetsCount: 1,
        });
      }
    }

    return {
      id: `rg-${animal.id}`,
      name: asString(attrs.name) || "Unnamed Companion",
      species: normalizeSpecies(speciesRaw),
      breed: asString(attrs.breedPrimary) || asString(attrs.breedString) || "",
      age: asString(attrs.ageString) || asString(attrs.ageGroup) || "Unknown",
      gender: asString(attrs.sex).toLowerCase() === "female" ? "Female" : "Male",
      size: normalizeSize(attrs.sizeGroup),
      weightLbs: weightRaw,
      hypoallergenic: null,
      distanceMiles: distanceRaw,
      photos,
      vibeTag: "",
      prompts: [],
      compatibility: {
        goodWithCats: asBoolOrNull(attrs.isCatsOk),
        goodWithDogs: asBoolOrNull(attrs.isDogsOk),
        goodWithKids: asBoolOrNull(attrs.isKidsOk),
        apartmentFriendly: null,
        energyLevel: "Mid",
      },
      decodedNotes: [],
      listingUrl,
      bio: asString(attrs.descriptionText) || undefined,
      health: {
        spayedNeutered: Boolean(attrs.isNeutered),
        vaccinated: Boolean(attrs.isCurrentVaccinations),
        microchipped: Boolean(attrs.isMicrochipped),
      },
      shelter: {
        name: orgName,
        city,
        state,
        applicationUrl: asString(orgAttrs?.adoptionUrl) || listingUrl,
      },
      status: "available",
    };
  });

  const rescues = Array.from(rescueMap.values()).sort(
    (a, b) => b.availablePetsCount - a.availablePetsCount
  );

  const page = payload.meta?.pageReturned ?? 1;
  const totalPages = payload.meta?.pages ?? 1;
  const totalCount = payload.meta?.count ?? pets.length;

  return { pets, rescues, meta: { page, totalPages, totalCount } };
}

export class MockPetAdapter implements PetService {
  async searchAvailablePets(params: PetSearchParams): Promise<PetSearchResult> {
    const pets = MOCK_PETS.filter((pet) => {
      if (params.species && params.species !== "all" && pet.species !== params.species) {
        return false;
      }
      if (params.radiusMiles && pet.distanceMiles > params.radiusMiles) {
        return false;
      }
      return true;
    }).map((pet) => ({
      ...pet,
      listingUrl: pet.listingUrl ?? pet.shelter.applicationUrl,
    }));

    return {
      pets,
      rescues: LOCAL_RESCUES,
      meta: { page: 1, totalPages: 1, totalCount: pets.length },
    };
  }
}

export class RescueGroupsAdapter implements PetService {
  constructor(private readonly apiKey: string) {}

  async searchAvailablePets(params: PetSearchParams): Promise<PetSearchResult> {
    const speciesSegment =
      params.species === "dog" ? "/dogs" : params.species === "cat" ? "/cats" : "";
    const limit = params.limit ?? 100;
    const page = params.page ?? 1;
    const url = `https://api.rescuegroups.org/v5/public/animals/search/available${speciesSegment}?include=pictures,orgs,locations,species&limit=${limit}&page=${page}`;

    // shortcut: defaults to Seattle 98101 when user enters a city name without a 5-digit ZIP; upgrade with real geocoding in #10
    const postalcode = params.zip?.match(/^\d{5}$/) ? params.zip : "98101";
    const miles = params.radiusMiles ?? 25;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/vnd.api+json",
        Authorization: this.apiKey,
      },
      body: JSON.stringify({
        data: {
          filterRadius: { miles, postalcode },
        },
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`RescueGroups API error: HTTP ${res.status}`);
    }

    const payload = (await res.json()) as RescueGroupsResponse;
    return mapRescueGroupsResponse(payload, params.species);
  }
}

export function getPetService(): PetService {
  const useMock = process.env.USE_MOCK_PETS === "true";
  const apiKey = process.env.RESCUEGROUPS_API_KEY?.trim();

  if (!useMock && apiKey) {
    return new RescueGroupsAdapter(apiKey);
  }
  return new MockPetAdapter();
}
