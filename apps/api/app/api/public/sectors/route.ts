import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const sectors = await prisma.sector.findMany({
      orderBy: { number: "asc" },
      select: {
        number: true,
        arrondissement: { select: { number: true } },
      },
    });
    return NextResponse.json({
      sectors: sectors.map((sector) => ({
        number: sector.number,
        arrondissement: sector.arrondissement.number,
      })),
    });
  } catch (error) {
    console.error("Unable to load sectors:", error);
    return NextResponse.json({ error: "DATABASE_UNAVAILABLE" }, { status: 503 });
  }
}
