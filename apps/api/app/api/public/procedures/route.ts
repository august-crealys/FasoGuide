import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const procedureCopy: Record<string, { name: string; summary: string }> = {
  "legalisation-copie-conforme": {
    name: "Légalisation de copie conforme",
    summary: "Faire légaliser une copie conforme auprès d'une administration habilitée.",
  },
  "cnib-enrolement": {
    name: "Enrôlement CNIB",
    summary: "Préparer une demande d'obtention ou de renouvellement de la CNIB.",
  },
  "extrait-acte-naissance": {
    name: "Extrait d'acte de naissance",
    summary: "Identifier les documents utiles pour obtenir un extrait d'acte de naissance.",
  },
  "certificat-residence": {
    name: "Certificat de résidence",
    summary: "Préparer une demande de certificat de résidence auprès de la mairie.",
  },
  "jugement-suppletif": {
    name: "Jugement supplétif d'acte de naissance",
    summary: "Naissance non déclarée à temps ou acte introuvable.",
  },
  "mariage": {
    name: "Déclarer ou transcrire un mariage",
    summary: "Déclaration, transcription ou copie d'un acte de mariage.",
  },
  "permis-de-construire": {
    name: "Permis de construire",
    summary: "Préparer les informations et pièces pour un projet de construction.",
  },
  "deces": {
    name: "Déclarer ou transcrire un décès",
    summary: "Déclaration, transcription ou copie d'un acte de décès.",
  },
  "rectification-acte": {
    name: "Rectifier ou reconstituer un acte",
    summary: "Corriger, retrouver ou reconstituer un acte d'état civil.",
  },
  "legalisation": {
    name: "Légaliser un document",
    summary: "Copie conforme ou certification de signature.",
  },
  "cnib": {
    name: "CNIB : information",
    summary: "Première demande ou renouvellement de la CNIB.",
  },
  "extrait-naissance": {
    name: "Extrait de naissance",
    summary: "Retrouver le bon centre d'état civil.",
  },
  "capital-deces": {
    name: "Réclamation capital décès",
    summary: "Information à confirmer auprès de l'administration compétente.",
  },
};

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
          name: { fr: procedureCopy[procedure.slug]?.name ?? procedure.slug },
          summary: { fr: procedureCopy[procedure.slug]?.summary ?? "Démarche administrative." },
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
