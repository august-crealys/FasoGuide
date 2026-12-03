import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const requestSchema = z.object({
  procedure: z.string().min(1),
  lang: z.enum(["fr", "mo", "di"]).default("fr"),
  anonymousId: z.string().uuid(),
  answers: z.record(z.union([z.string().max(500), z.number()])),
});

export async function POST(request: NextRequest) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_ORIENTATION" }, { status: 400 });
  }

  try {
    const procedure = await prisma.procedure.findUnique({
      where: { slug: parsed.data.procedure, active: true },
      include: {
        questions: { where: { active: true }, select: { key: true, required: true } },
      },
    });
    if (!procedure) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    const incomplete = procedure.questions.some(
      (question) => question.required && parsed.data.answers[question.key] === undefined,
    );
    if (incomplete) {
      return NextResponse.json({ error: "ANSWERS_INCOMPLETE" }, { status: 400 });
    }

    const generatedAt = new Date().toISOString();
    const result = {
      confirmed: false,
      reason: "Aucune règle de compétence validée n’est encore enregistrée pour cette démarche.",
      generatedAt,
      administration: null,
      documents: [],
      fees: [],
      steps: null,
      answers: parsed.data.answers,
    };

    const session = await prisma.orientationSession.create({
      data: {
        anonymousId: parsed.data.anonymousId,
        procedure: parsed.data.procedure,
        lang: parsed.data.lang,
        answers: parsed.data.answers,
        result,
      },
      select: { id: true },
    });

    return NextResponse.json({ id: session.id }, { status: 201 });
  } catch (error) {
    console.error("Unable to save orientation:", error);
    return NextResponse.json({ error: "DATABASE_UNAVAILABLE" }, { status: 503 });
  }
}
