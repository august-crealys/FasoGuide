import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Liste publique des commissariats avec coordonnées. Aucune position utilisateur n'est reçue :
// le tri par distance se fait dans le navigateur (voir packages/shared/src/geo.ts).
export const revalidate = 3600;
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.administration.findMany({
      where: { type: "COMMISSARIAT", active: true, status: { in: ["VALIDATED", "IMPORTED", "TO_VERIFY", "PENDING", "TO_UPDATE"] }, latitude: { not: null }, longitude: { not: null } },
      select: { id: true, name: true, address: true, phone: true, openingHours: true, latitude: true, longitude: true, status: true, lastVerifiedAt: true,
        offerings: { select: { code: true, status: true } } },
    });
    return NextResponse.json({ stations: rows.map((r) => ({ ...r, lat: r.latitude, lng: r.longitude, offers: r.offerings })) });
  } catch (error) {
    console.error("Unable to load commissariats:", error);
    return NextResponse.json(
      { error: "Database unavailable", detail: "Configure PostgreSQL with DATABASE_URL and start the database." },
      { status: 503 },
    );
  }
}
