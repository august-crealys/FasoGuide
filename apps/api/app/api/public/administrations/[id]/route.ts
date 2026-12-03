import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  try {
    const administration = await prisma.administration.findFirst({
      where: { id, active: true },
      include: { arrondissement: { select: { number: true } } },
    });
    if (!administration) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    return NextResponse.json({
      id: administration.id,
      name: administration.name,
      type: administration.type,
      address: administration.address,
      phone: administration.phone,
      email: administration.email,
      website: administration.website,
      openingHours: administration.openingHours,
      latitude: administration.latitude,
      longitude: administration.longitude,
      status: administration.status,
      lastVerifiedAt: administration.lastVerifiedAt?.toISOString() ?? null,
      arrondissement: administration.arrondissement?.number ?? null,
    });
  } catch (error) {
    console.error("Unable to load administration:", error);
    return NextResponse.json({ error: "DATABASE_UNAVAILABLE" }, { status: 503 });
  }
}
