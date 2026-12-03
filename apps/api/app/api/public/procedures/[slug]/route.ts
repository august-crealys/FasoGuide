import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PROCEDURES } from "../../../../../prisma/seed-data";

const questionType = z.enum(["single", "sector", "text"]);
const optionSchema = z.array(z.object({
  value: z.string(),
  label: z.object({ fr: z.string() }).passthrough(),
}));

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  try {
    const procedure = await prisma.procedure.findUnique({
      where: { slug, active: true },
      include: {
        questions: { where: { active: true }, orderBy: { displayOrder: "asc" } },
        documents: {
          where: { status: "VALIDATED" },
          include: { source: true },
        },
        fees: {
          where: { status: "VALIDATED" },
          include: { source: true },
        },
        content: { where: { status: "VALIDATED", lang: "fr" } },
      },
    });

    if (!procedure) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    const copy = PROCEDURES.find((item) => item.slug === slug);
    const questions = procedure.questions.flatMap((question) => {
      const type = questionType.safeParse(question.type);
      const copyQuestion = copy?.qs.find((item) => item.key === question.key);
      if (!type.success || !copyQuestion) return [];
      const options = optionSchema.safeParse(question.options);
      return [{
        key: question.key,
        type: type.data,
        prompt: { fr: copyQuestion.fr },
        options: options.success ? options.data : null,
        required: question.required,
      }];
    });

    const toSource = (source: { name: string; url: string; lastCheckedAt: Date | null }) => ({
      name: source.name,
      url: source.url,
      lastCheckedAt: source.lastCheckedAt?.toISOString() ?? null,
    });

    return NextResponse.json({
      id: procedure.id,
      slug: procedure.slug,
      category: procedure.category,
      icon: procedure.icon,
      isPrimary: procedure.isPrimary,
      name: { fr: copy?.fr ?? procedure.slug },
      summary: { fr: copy?.sum ?? "" },
      questions,
      documents: procedure.documents.map((document) => ({
        name: { fr: document.nameKey },
        description: document.description,
        mandatory: document.mandatory,
        official: true,
        status: document.status,
        source: toSource(document.source),
      })),
      fees: procedure.fees.map((fee) => ({
        description: fee.description,
        amount: fee.amount?.toString() ?? null,
        currency: fee.currency,
        official: true,
        status: fee.status,
        source: toSource(fee.source),
      })),
      content: procedure.content.map((block) => ({
        slot: block.slot,
        bodyHtml: block.bodyHtml,
        status: block.status,
      })),
    });
  } catch (error) {
    console.error("Unable to load procedure details:", error);
    return NextResponse.json({ error: "DATABASE_UNAVAILABLE" }, { status: 503 });
  }
}
