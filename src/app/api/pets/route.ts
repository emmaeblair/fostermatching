import { NextRequest, NextResponse } from "next/server";
import { getPetService } from "@/services/pet-service";
import { Species } from "@/types/pet";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const zip = searchParams.get("zip") || undefined;
  const city = searchParams.get("city") || undefined;
  const radiusParam = searchParams.get("radius");
  const speciesParam = searchParams.get("species");
  const pageParam = searchParams.get("page");

  const radiusMiles = radiusParam ? Number(radiusParam) : undefined;
  const page = pageParam ? Math.max(1, Number(pageParam) || 1) : 1;
  const species: Species | "all" =
    speciesParam === "dog" || speciesParam === "cat" ? speciesParam : "all";

  try {
    const service = getPetService();
    const result = await service.searchAvailablePets({
      zip,
      city,
      radiusMiles: radiusMiles && !Number.isNaN(radiusMiles) ? radiusMiles : undefined,
      species,
      page,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("Failed to fetch pets from PetService:", err);
    return NextResponse.json(
      { error: "Unable to load pets right now." },
      { status: 502 }
    );
  }
}
