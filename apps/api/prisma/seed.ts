import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { PROCEDURES } from "./seed-data";

const prisma = new PrismaClient();
const SECTORS_PER_ARR = [6, 5, 5, 4, 4, 5, 4, 3, 4, 5, 6, 4];

async function main() {
  const source = await prisma.source.upsert({
    where: { id: "src-insd-2024" },
    update: {
      name: "INSD — référence territoriale à vérifier",
      reliability: "UNCONSULTED",
      notes: "Le document précis confirmant la répartition des secteurs par arrondissement n’est pas encore enregistré ni vérifié.",
    },
    create: {
      id: "src-insd-2024",
      name: "INSD — référence territoriale à vérifier",
      url: "https://www.insd.bf/",
      type: "statistique",
      reliability: "UNCONSULTED",
      notes: "Le document précis confirmant la répartition des secteurs par arrondissement n’est pas encore enregistré ni vérifié.",
    },
  });

  const city = await prisma.city.upsert({
    where: { name: "Ouagadougou" },
    update: {},
    create: { name: "Ouagadougou" },
  });

  let sectorNumber = 0;
  for (let arrondissementNumber = 1; arrondissementNumber <= 12; arrondissementNumber++) {
    const arrondissement = await prisma.arrondissement.upsert({
      where: { cityId_number: { cityId: city.id, number: arrondissementNumber } },
      update: {},
      create: { cityId: city.id, number: arrondissementNumber },
    });

    for (let index = 0; index < SECTORS_PER_ARR[arrondissementNumber - 1]; index++) {
      sectorNumber++;
      await prisma.sector.upsert({
        where: { number: sectorNumber },
        update: {},
        create: { number: sectorNumber, arrondissementId: arrondissement.id, sourceId: source.id },
      });
    }
  }

  for (const item of PROCEDURES) {
    const procedure = await prisma.procedure.upsert({
      where: { slug: item.slug },
      update: { category: item.category, icon: item.icon, isPrimary: item.primary, active: true },
      create: { slug: item.slug, category: item.category, icon: item.icon, isPrimary: item.primary, active: true },
    });
    let displayOrder = 0;
    for (const question of item.qs) {
      displayOrder++;
      const data = {
        type: question.type,
        options: question.opts?.map(([value, fr]) => ({ value, label: { fr } })),
        required: true,
        displayOrder,
        active: true,
      };
      await prisma.procedureQuestion.upsert({
        where: { procedureId_key: { procedureId: procedure.id, key: question.key } },
        update: data,
        create: { procedureId: procedure.id, key: question.key, ...data },
      });
    }
  }

  await prisma.source.deleteMany({ where: { id: "src-demo-FasoGuide" } });

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        fullName: "Super administrateur",
        role: "SUPER_ADMIN",
        passwordHash: await hashPassword(password),
      },
    });
  }

  console.log(`OK : 12 arrondissements, ${sectorNumber} secteurs, ${PROCEDURES.length} démarches et leurs questions`);
}

main().finally(() => prisma.$disconnect());
