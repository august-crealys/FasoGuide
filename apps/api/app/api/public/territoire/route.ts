import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const city = await prisma.city.findUnique({
      where: { name: "Ouagadougou" },
      include: {
        arrondissements: {
          orderBy: { number: "asc" },
          include: {
            sectors: { orderBy: { number: "asc" }, select: { id: true, number: true } },
          },
        },
      },
    });

    if (!city) {
      return NextResponse.json({ city: null, arrondissements: [] });
    }

    return NextResponse.json(
      {
        city: { id: city.id, name: city.name },
        arrondissements: city.arrondissements.map((arrondissement) => ({
          id: arrondissement.id,
          number: arrondissement.number,
          sectors: arrondissement.sectors,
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
    console.error("Unable to load territory:", error);
    return NextResponse.json(
      { error: "Database unavailable" },
      {
        status: 503,
        headers: { "Access-Control-Allow-Origin": "http://localhost:5173" },
      },
    );
  }
}
