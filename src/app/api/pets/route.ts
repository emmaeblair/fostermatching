import { NextRequest, NextResponse } from "next/server";
import { getPetService } from "@/services/pet-service";
import { Species } from "@/types/pet";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const zip = searchParams.get("zip") || undefined;
  const city = searchParams.get("city") || undefined;
  const radiusParam = searchParams.get("radius");
  const speciesParam = searchParams.get("species");

  const radiusMiles = radiusParam ? Number(radiusParam) : undefined;
  const species: Species | "all" =
    speciesParam === "dog" || speciesParam === "cat" ? speciesParam : "all";

  try {
    const service = getPetService();
    const pets = await service.searchAvailablePets({
      zip,
      city,
      radiusMiles: radiusMiles && !Number.isNaN(radiusMiles) ? radiusMiles : undefined,
      species,
    });

    return NextResponse.json({ pets });
  } catch (err) {
    console.error("Failed to fetch pets from PetService:", err);
    return NextResponse.json(
      { error: "Unable to load pets right now." },
      { status: 502 }
    );
  }
}
