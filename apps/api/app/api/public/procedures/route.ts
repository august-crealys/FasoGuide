import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PROCEDURES } from "../../../../prisma/seed-data";

export const dynamic = "force-dynamic";

const procedureCopy = new Map(PROCEDURES.map((procedure) => [
  procedure.slug,
  { name: procedure.fr, summary: procedure.sum },
]));

export async function GET() {
  try {
    const procedures = await prisma.procedure.findMany({
      where: { active: true },
      orderBy: [{ isPrimary: "desc" }, { category: "asc" }, { slug: "asc" }],
      select: { id: true, slug: true, category: true, icon: true, isPrimary: true },
    });

    return NextResponse.json(
      {
        procedures: procedures.map((procedure) => ({
          ...procedure,
          name: { fr: procedureCopy.get(procedure.slug)?.name ?? procedure.slug },
          summary: {
            fr: procedureCopy.get(procedure.slug)?.summary
              ?? "Informations à vérifier auprès d’une source officielle.",
          },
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
    console.error("Unable to load procedures:", error);
    return NextResponse.json(
      { error: "DATABASE_UNAVAILABLE" },
      {
        status: 503,
        headers: { "Access-Control-Allow-Origin": "http://localhost:5173" },
      },
    );
  }
}
