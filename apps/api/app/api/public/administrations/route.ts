import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const administrations = await prisma.administration.findMany({
      where: { active: true },
      orderBy: [{ type: "asc" }, { name: "asc" }],
      include: {
        arrondissement: { select: { number: true } },
        offerings: {
          select: { code: true, status: true, notes: true },
        },
      },
    });

    return NextResponse.json(
      {
        administrations: administrations.map((administration) => ({
          id: administration.id,
          slug: administration.slug,
          name: administration.name,
          type: administration.type,
          address: administration.address,
          phone: administration.phone,
          email: administration.email,
          website: administration.website,
          latitude: administration.latitude,
          longitude: administration.longitude,
          openingHours: administration.openingHours,
          status: administration.status,
          arrondissement: administration.arrondissement?.number ?? null,
          offerings: administration.offerings,
        })),
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "http://localhost:5173",
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Unable to load administrations:", error);
    return NextResponse.json(
      { error: "Database unavailable" },
      {
        status: 503,
        headers: { "Access-Control-Allow-Origin": "http://localhost:5173" },
      },
    );
  }
}
