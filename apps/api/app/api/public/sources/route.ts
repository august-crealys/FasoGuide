import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function publicUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const sources = await prisma.source.findMany({
      where: {
        OR: [
          { rules: { some: { status: "VALIDATED" } } },
          { documents: { some: { status: "VALIDATED" } } },
          { fees: { some: { status: "VALIDATED" } } },
          { knowledge: { some: { status: "VALIDATED" } } },
          { offerings: { some: { status: "VALIDATED" } } },
          { administrations: { some: { status: "VALIDATED" } } },
        ],
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        url: true,
        type: true,
        lastCheckedAt: true,
      },
    });

    return NextResponse.json({
      sources: sources.map((source) => ({
        ...source,
        url: publicUrl(source.url),
        lastCheckedAt: source.lastCheckedAt?.toISOString() ?? null,
      })),
    });
  } catch (error) {
    console.error("Unable to load validated sources:", error);
    return NextResponse.json({ error: "DATABASE_UNAVAILABLE" }, { status: 503 });
  }
}
