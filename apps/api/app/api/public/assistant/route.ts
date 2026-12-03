import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const requestSchema = z.object({
  message: z.string().trim().min(1).max(1000),
});

const procedureCopy: Record<string, { name: string; summary: string; terms: string[]; answer: string }> = {
  "certificat-residence": {
    name: "Certificat de résidence",
    summary: "Où obtenir votre certificat de résidence",
    terms: ["residence", "domicile", "habite"],
    answer: "Pour un certificat de résidence, commencez par préciser votre secteur et réunissez les justificatifs dont vous disposez. Les pièces exigées, les frais et l’adresse du service restent à confirmer auprès de l’administration.",
  },
  "jugement-suppletif": {
    name: "Jugement supplétif d'acte de naissance",
    summary: "Naissance non déclarée à temps ou acte introuvable",
    terms: ["jugement", "suppletif", "naissance non declaree"],
    answer: "Pour un jugement supplétif, précisez le lieu et la date de naissance et si un acte existe déjà. Les étapes et pièces exactes doivent être confirmées auprès du tribunal compétent.",
  },
  mariage: {
    name: "Déclarer ou transcrire un mariage",
    summary: "Déclaration, transcription ou copie d'un acte de mariage",
    terms: ["mariage", "marier", "transcrire"],
    answer: "Pour un mariage, précisez si vous voulez le déclarer, le transcrire ou obtenir une copie d’acte. Les documents et délais sont à confirmer auprès du service d’état civil.",
  },
  "permis-de-construire": {
    name: "Permis de construire",
    summary: "Catégorie, pièces et coût selon votre projet",
    terms: ["permis", "construire", "construction", "terrain"],
    answer: "Pour un permis de construire, indiquez le secteur, le type de projet et le titre que vous détenez pour le terrain. La liste officielle des pièces et le tarif restent à vérifier auprès du service compétent.",
  },
  deces: {
    name: "Déclarer ou transcrire un décès",
    summary: "Déclaration, transcription ou copie d'un acte de décès",
    terms: ["deces", "mort", "funerailles"],
    answer: "Pour un décès, précisez s’il a déjà été déclaré et si un certificat ou constat médical est disponible. Les délais et documents requis sont à confirmer auprès de l’état civil.",
  },
  "rectification-acte": {
    name: "Rectifier ou reconstituer un acte",
    summary: "Erreur, perte ou destruction d'un acte d'état civil",
    terms: ["rectifier", "rectification", "reconstituer", "erreur", "perdu"],
    answer: "Pour rectifier ou reconstituer un acte, précisez le type d’acte, le problème constaté et les justificatifs disponibles. La procédure dépend du cas et doit être confirmée auprès du service compétent.",
  },
  legalisation: {
    name: "Légaliser un document",
    summary: "Copie conforme ou certification de signature",
    terms: ["legaliser", "legalisation", "copie conforme", "signature"],
    answer: "Pour une légalisation, précisez s’il s’agit d’une copie conforme ou d’une certification de signature. Les services habilités, pièces et tarifs doivent être confirmés avant votre déplacement.",
  },
  cnib: {
    name: "CNIB : information",
    summary: "Première demande ou renouvellement",
    terms: ["cnib", "identite", "carte nationale"],
    answer: "Pour la CNIB, précisez s’il s’agit d’une première demande ou d’un renouvellement. Les pièces et frais actuels sont à vérifier auprès du service d’identification.",
  },
  "extrait-naissance": {
    name: "Extrait de naissance",
    summary: "Retrouver le bon centre d'état civil",
    terms: ["extrait", "acte de naissance"],
    answer: "Pour un extrait de naissance, recherchez la commune ou le centre où la naissance a été enregistrée. La date de naissance et le numéro d’acte, si vous le connaissez, peuvent aider la recherche.",
  },
  "capital-deces": {
    name: "Réclamation capital décès",
    summary: "Information à confirmer auprès de l'administration compétente",
    terms: ["capital deces", "capital décès"],
    answer: "Pour une réclamation de capital décès, l’organisme compétent dépend de la situation de la personne concernée. Vérifiez auprès de son employeur ou de l’organisme social les conditions et pièces applicables.",
  },
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export async function GET() {
  return NextResponse.json({
    mode: process.env.LLM_API_KEY?.trim() ? "ai" : "guide",
  });
}

export async function POST(request: NextRequest) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "MESSAGE_REQUIRED" }, { status: 400 });
  }

  let activeProcedures: Array<{ slug: string }>;
  try {
    activeProcedures = await prisma.procedure.findMany({
      where: { active: true },
      select: { slug: true },
    });
  } catch (error) {
    console.error("Unable to load assistant procedures:", error);
    return NextResponse.json({ error: "DATABASE_UNAVAILABLE" }, { status: 503 });
  }

  const activeSlugs = new Set(activeProcedures.map(({ slug }) => slug));
  const available = Object.entries(procedureCopy).filter(([slug]) => activeSlugs.has(slug));
  const normalizedMessage = normalize(parsed.data.message);
  const match = available.find(([, procedure]) =>
    procedure.terms.some((term) => normalizedMessage.includes(normalize(term))),
  );

  const apiKey = process.env.LLM_API_KEY?.trim();
  if (apiKey) {
    const context = available.map(([, item]) => `- ${item.name}: ${item.summary}`).join("\n");
    let response: Response;
    try {
      response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.LLM_MODEL?.trim() || "gpt-4o-mini",
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content: `Tu es l'assistant d'orientation FasoGuide. Réponds en français, brièvement et avec prudence. Les seules démarches présentes dans la base sont:\n${context}\nNe prétends jamais connaître une adresse, un tarif, un délai ou une pièce officielle qui n'est pas fourni. Dis explicitement quand une information doit être vérifiée. Ne demande pas de données personnelles sensibles.`,
            },
            { role: "user", content: parsed.data.message },
          ],
        }),
        cache: "no-store",
      });
    } catch (error) {
      console.error("LLM provider request failed:", error);
      return NextResponse.json({ error: "AI_PROVIDER_UNAVAILABLE" }, { status: 502 });
    }

    if (!response.ok) {
      console.error("LLM provider returned status", response.status);
      return NextResponse.json({ error: "AI_PROVIDER_UNAVAILABLE" }, { status: 502 });
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const answer = payload.choices?.[0]?.message?.content?.trim();
    if (!answer) {
      return NextResponse.json({ error: "AI_EMPTY_RESPONSE" }, { status: 502 });
    }

    return NextResponse.json({
      answer,
      procedureSlug: match?.[0] ?? null,
      mode: "ai",
    });
  }

  if (!match) {
    return NextResponse.json({
      answer: "Je peux vous orienter pour une démarche enregistrée. Essayez de préciser : résidence, naissance, mariage, construction, décès, légalisation ou CNIB.",
      procedureSlug: null,
      mode: "guide",
    });
  }

  return NextResponse.json({
    answer: match[1].answer,
    procedureSlug: match[0],
    mode: "guide",
  });
}
