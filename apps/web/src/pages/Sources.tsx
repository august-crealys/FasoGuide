import { useI18n } from "../lib/i18n";
import { Band, Page } from "../components/ui";

const S: [string, string, string][] = [
  ["INSD — Annuaire statistique national 2024", "https://www.insd.bf/", "Arrondissements et secteurs (tableau 1.1.03)"],
  ["Service Public Burkina Faso", "https://www.service-public.gov.bf/", "Procédures, pièces, tarifs et délais publiés"],
  ["DGMEC — État civil", "https://services-etatcivil.gov.bf/", "Demandes d'actes de naissance, mariage et décès"],
  ["Police nationale — Légalisation", "https://police.gov.bf/index.php/a-votre-service/legalisation", "Légalisation ordinaire et spéciale"],
  ["ONI — Ouagadougou", "https://oni.bf/ouagadougou/", "Sites d'enrôlement CNIB"],
  ["eActe Construction", "https://eacteconstruction.gov.bf/", "Permis de construire et actes de construction"],
  ["Assemblée nationale — Code des personnes et de la famille", "https://www.an.bf/loip/392", "Règles d'état civil"],
];
export default function Sources() {
  const { t } = useI18n();
  return (
    <>
      <Band crumbs={[{ label: t("sources") }]} title={t("sources")} lead="Une information importée depuis un site officiel n'est pas automatiquement validée pour toutes les situations." />
      <Page>
        <ul>{S.map(([n, u, d]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer">{n}</a> — <span className="mut">{d}</span></li>)}</ul>
        <h2>Statuts</h2>
        <p>Brouillon · Importé · À vérifier · En attente de validation · <b>Validé</b> · À actualiser · Archivé. Seul « Validé », avec une source, s'affiche comme vérifié. Le reste porte la mention « À confirmer ».</p>
      </Page>
    </>
  );
}
