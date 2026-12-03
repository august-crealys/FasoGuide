import { Link } from "react-router-dom";
import type { ProcedureSummary } from "@FasoGuide/shared";
import { useI18n } from "../lib/i18n";

const PROCEDURE_ICONS: Record<string, string> = {
  "certificat-residence": "🏠",
  "jugement-suppletif": "📜",
  "mariage": "💍",
  "permis-de-construire": "🏗️",
  "deces": "🕊️",
  "rectification-acte": "✏️",
  "legalisation": "🔏",
  "cnib": "🪪",
  "extrait-naissance": "👶",
  "capital-deces": "📄",
};

export const ProcTile = ({ p }: { p: ProcedureSummary }) => {
  const { L } = useI18n();
  const name = L(p.name);
  const icon = (p.icon && PROCEDURE_ICONS[p.icon]) || PROCEDURE_ICONS[p.slug] || p.icon || "📄";
  return (
    <Link className="tile sm" to={`/demarches/${p.slug}`}>
      <span className="tile-mark" aria-hidden="true">{icon}</span>
      <span className="tile-copy">
        <b>{name}</b>
        <span className="d">{L(p.summary)}</span>
        <span className="tile-meta">{p.category}{p.isPrimary && <span className="badge info">Essentielle</span>}</span>
      </span>
      <span className="tile-arrow" aria-hidden="true">→</span>
    </Link>
  );
};

export default function Home() {
  const { t } = useI18n();
  return (
    <div className="home-page">
      <div className="home-container">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <p className="home-eyebrow"><span className="home-eyebrow-mark" aria-hidden="true" /> FasoGuide <span aria-hidden="true">/</span> Burkina Faso</p>
            <h1 id="home-title" tabIndex={-1}>Les démarches, plus simplement.</h1>
            <p className="home-intro">{t("heroLead")}</p>
            <nav className="home-actions" aria-label="Accès principaux">
              <Link className="btn" to="/demarches">Voir les démarches <span aria-hidden="true">→</span></Link>
              <Link className="btn secondary" to="/annuaire">Consulter l’annuaire <span aria-hidden="true">→</span></Link>
            </nav>
          </div>
          <div className="home-hero-aside" aria-hidden="true">
            <span className="home-hero-orbit home-hero-orbit-one" />
            <span className="home-hero-orbit home-hero-orbit-two" />
            <span className="home-hero-seal"><span>F</span></span>
            <span className="home-hero-caption">La bonne démarche.<br />Au bon endroit.</span>
          </div>
        </section>

        <section className="home-assistant" aria-labelledby="assistant-title">
          <div className="assistant-art" aria-hidden="true">
            <span className="assistant-art-ring" />
            <span className="assistant-art-core">F</span>
            <span className="assistant-art-dot assistant-art-dot-one" />
            <span className="assistant-art-dot assistant-art-dot-two" />
          </div>
          <div className="home-assistant-copy">
            <p className="home-overline">BESOIN D’UN COUP DE MAIN ?</p>
            <h2 id="assistant-title">On vous guide, étape par étape.</h2>
            <p>Décrivez votre situation à l’assistant FasoGuide pour trouver la démarche qui vous correspond.</p>
            <Link className="btn home-assistant-button" to="/assistant">Parler à l’assistant <span aria-hidden="true">→</span></Link>
          </div>
        </section>

        <section className="home-trust" aria-label="Informations et sources">
          <div className="trust-mark" aria-hidden="true">✓</div>
          <div>
            <h2>Une information claire sur son statut.</h2>
            <p>Les fiches distinguent les informations vérifiées de celles qui restent à confirmer.</p>
          </div>
          <Link className="home-text-link" to="/sources">{t("sources")} <span aria-hidden="true">→</span></Link>
        </section>
      </div>
    </div>
  );
}
