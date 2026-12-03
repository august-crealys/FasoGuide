import { useI18n } from "../lib/i18n";
import { Band, Page } from "../components/ui";

const Q: [string, string][] = [
  ["Je ne connais pas mon secteur", "Choisissez « Je ne connais pas mon secteur ». Nous ne le devinons pas à partir d'un nom de quartier."],
  ["Dois-je donner mes données personnelles ?", "Non : aucun nom ni numéro de pièce n'est demandé. Vos réponses servent uniquement à l'orientation."],
  ["Pourquoi « À confirmer » ?", "Parce qu'aucune source officielle validée n'existe encore pour ce point. Nous l'écrivons plutôt que d'inventer."],
  ["Comment signaler une erreur ?", "Le formulaire de signalement n’est pas encore disponible. Consultez la source affichée sur la fiche, s’il y en a une, ou vérifiez directement auprès du service officiel concerné."],
];
export default function Aide() {
  const { t } = useI18n();
  return (
    <>
      <Band crumbs={[{ label: t("help") }]} title={t("help")} />
      <Page>{Q.map(([q, a]) => <details key={q} className="card" style={{ marginBottom: 8 }}><summary><b>{q}</b></summary><p>{a}</p></details>)}</Page>
    </>
  );
}
