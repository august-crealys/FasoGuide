import { Link, useParams } from "react-router-dom";
import type { ProcedureDetail } from "@FasoGuide/shared";
import { Band, ErrorBox, Html, Loading, Page, StatusBadge, ToConfirm } from "../components/ui";
import Nearest from "../components/Nearest";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import NotFound from "./NotFound";

const CONTENT_LABELS: Record<string, string> = {
  why: "À quoi s’attendre",
  who: "Qui peut faire cette démarche ?",
  conditions: "Conditions et éligibilité",
  steps: "Étapes à suivre",
  help: "À savoir",
};

const verifiedDate = (value: string | null) => value
  ? new Date(value).toLocaleDateString("fr-FR", { dateStyle: "long" })
  : null;

export default function DemarcheFiche() {
  const { slug } = useParams();
  const { t, L } = useI18n();
  const { data: procedure, error, loading, reload } = useFetch<ProcedureDetail>(`/public/procedures/${slug}`);

  if (error === "NOT_FOUND") return <NotFound />;
  if (error) return <Page><ErrorBox onRetry={reload} /></Page>;
  if (loading || !procedure) return <Page><Loading /></Page>;

  const content = procedure.content;
  const sources = [...procedure.documents, ...procedure.fees]
    .flatMap((item) => item.source ? [item.source] : [])
    .filter((source, index, list) => list.findIndex((other) => other.url === source.url) === index);
  const contentSlots = new Set(["why", "who", "conditions", "steps", "help"]);
  const additionalContent = content.filter((block) => !contentSlots.has(block.slot));

  const contentSection = (slot: string) => {
    const block = content.find((item) => item.slot === slot);
    if (!block) return null;
    return (
      <section className="procedure-detail-section" key={block.slot}>
        <div className="procedure-detail-section-heading">
          <h2>{CONTENT_LABELS[block.slot] ?? block.slot}</h2>
          <StatusBadge ok={block.status === "VALIDATED"} />
        </div>
        <Html html={block.bodyHtml} />
      </section>
    );
  };

  return (
    <>
      <Band
        crumbs={[{ to: "/demarches", label: t("procs") }, { label: L(procedure.name) }]}
        title={L(procedure.name)}
        lead={L(procedure.summary)}
      />
      <Page>
        <div className="procedure-detail-tags">
          <Link className="badge info" to={`/demarches?cat=${encodeURIComponent(procedure.category)}`}>{procedure.category}</Link>
          {procedure.isPrimary && <span className="badge">Démarche essentielle</span>}
        </div>

        <div className="procedure-detail-layout">
          <div className="procedure-detail-main">
            {contentSection("why")}
            {contentSection("who")}
            {contentSection("conditions")}
            {contentSection("steps")}

            <section className="procedure-detail-section" aria-labelledby="procedure-documents-title">
              <h2 id="procedure-documents-title">{t("bring")}</h2>
              {procedure.documents.length > 0 ? (
                <ul className="procedure-document-list">
                  {procedure.documents.map((document, index) => (
                    <li key={`${document.name.fr}-${index}`}>
                      <span className="procedure-document-icon" aria-hidden="true">{document.mandatory ? "✓" : "○"}</span>
                      <div>
                        <strong>{L(document.name)}</strong>
                        <span className="mut">{document.mandatory ? "Obligatoire" : "Facultatif"}</span>
                        {document.description && <p>{document.description}</p>}
                        {!document.official && <ToConfirm />}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="procedure-detail-note"><ToConfirm /> Aucune pièce n’est publiée pour le moment.</p>
              )}
            </section>

            <section className="procedure-detail-section" aria-labelledby="procedure-fees-title">
              <h2 id="procedure-fees-title">{t("cost")}</h2>
              {procedure.fees.length > 0 ? (
                <ul className="procedure-fee-list">
                  {procedure.fees.map((fee, index) => (
                    <li key={`${fee.description}-${index}`}>
                      <span>{fee.description}</span>
                      <strong>{fee.amount ? `${fee.amount} ${fee.currency}` : "Montant non précisé"}</strong>
                      {!fee.official && <ToConfirm />}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="procedure-detail-note"><ToConfirm /> Aucun montant n’est publié dans cette fiche.</p>
              )}
            </section>

            {contentSection("help")}
            {additionalContent.map((block) => (
              <section className="procedure-detail-section" key={block.slot}>
                <div className="procedure-detail-section-heading">
                  <h2>{block.slot}</h2>
                  <StatusBadge ok={block.status === "VALIDATED"} />
                </div>
                <Html html={block.bodyHtml} />
              </section>
            ))}

            {procedure.slug === "legalisation" && (
              <section className="procedure-detail-section" aria-labelledby="nearby-title">
                <h2 id="nearby-title">Trouver un service à proximité</h2>
                <Nearest offer="LEGALISATION_ORDINAIRE" />
              </section>
            )}

            <section className="procedure-detail-section" aria-labelledby="procedure-sources-title">
              <div className="procedure-detail-section-heading">
                <h2 id="procedure-sources-title">{t("srcT")}</h2>
                <Link to="/sources">{t("sources")}</Link>
              </div>
              {sources.length > 0 ? (
                <ul className="procedure-source-list">
                  {sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a>
                      {verifiedDate(source.lastCheckedAt)
                        ? <span className="mut"> · Vérifiée le {verifiedDate(source.lastCheckedAt)}</span>
                        : <span className="mut"> · Date de vérification non renseignée</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mut">Aucune source associée aux pièces ou aux frais n’est renseignée dans cette fiche.</p>
              )}
            </section>
          </div>

          <aside className="procedure-next-step" aria-label="Prochaine étape">
            <p className="home-overline">VOTRE PROCHAINE ÉTAPE</p>
            <h2>Vérifiez votre situation</h2>
            <p>Répondez à quelques questions pour obtenir une orientation adaptée à votre démarche.</p>
            <Link className="btn lg" to={`/orientation/${procedure.slug}`}>{t("startOrient")} <span aria-hidden="true">→</span></Link>
            <Link className="procedure-secondary-link" to="/annuaire">Parcourir l’annuaire</Link>
            <div className="procedure-detail-note">
              <strong>Lieu et délais</strong>
              <p>Ils ne sont pas indiqués dans cette fiche. Vérifiez-les auprès du service compétent avant votre déplacement.</p>
            </div>
          </aside>
        </div>
      </Page>
    </>
  );
}
