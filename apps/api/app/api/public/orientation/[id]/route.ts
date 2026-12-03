import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PROCEDURES } from "../../../../../prisma/seed-data";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  try {
    const session = await prisma.orientationSession.findUnique({ where: { id } });
    if (!session) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    const procedure = PROCEDURES.find((item) => item.slug === session.procedure);
    const result = session.result;
    if (!result || typeof result !== "object" || Array.isArray(result)) {
      return NextResponse.json({ error: "RESULT_UNAVAILABLE" }, { status: 503 });
    }

    return NextResponse.json({
      id: session.id,
      procedure: procedure
        ? { slug: procedure.slug, name: { fr: procedure.fr } }
        : null,
      result,
    });
  } catch (error) {
    console.error("Unable to load orientation result:", error);
    return NextResponse.json({ error: "DATABASE_UNAVAILABLE" }, { status: 503 });
  }
}
