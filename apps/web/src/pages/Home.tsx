import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ProcedureSummary } from "@FasoGuide/shared";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { Button, EmptyState, ErrorBox, Loading, SearchInput } from "../components/ui";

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
  const nav = useNavigate();
  const { data, error, loading, reload } = useFetch<{ procedures: ProcedureSummary[] }>("/public/procedures");
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => { e.preventDefault(); nav(`/demarches?q=${encodeURIComponent(q)}`); };
  const main = data?.procedures.filter((p) => p.isPrimary) ?? [];
  const categories = data ? [...new Set(data.procedures.map((p) => p.category))] : [];
  return (
    <div className="home-page">
      <div className="home-container">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <p className="home-eyebrow"><span className="home-eyebrow-mark" aria-hidden="true" /> FasoGuide <span aria-hidden="true">/</span> Burkina Faso</p>
            <h1 id="home-title" tabIndex={-1}>Les démarches, plus simplement.</h1>
            <p className="home-intro">{t("heroLead")}</p>
            <form className="home-search" onSubmit={submit} role="search">
              <label className="sr-only" htmlFor="home-search">{t("searchPh")}</label>
              <SearchInput
                id="home-search"
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder={t("searchPh")}
                aria-label={t("searchPh")}
              />
              <Button type="submit">{t("search")}</Button>
            </form>
            <p className="home-search-hint">Par exemple : certificat de résidence, acte de naissance…</p>
          </div>
          <div className="home-hero-aside" aria-hidden="true">
            <span className="home-hero-orbit home-hero-orbit-one" />
            <span className="home-hero-orbit home-hero-orbit-two" />
            <span className="home-hero-seal"><span>F</span></span>
            <span className="home-hero-caption">La bonne démarche.<br />Au bon endroit.</span>
          </div>
        </section>

        {loading && <div className="home-state"><Loading /></div>}
        {error && <div className="home-state"><ErrorBox
          onRetry={reload}
          message={error === "DATABASE_UNAVAILABLE"
            ? "Le service est momentanément indisponible. Réessayez dans quelques instants."
            : undefined}
        /></div>}
        {!loading && !error && !data && <div className="home-state"><ErrorBox
          onRetry={reload}
          message="Les démarches n’ont pas pu être chargées. Réessayez dans quelques instants."
        /></div>}

        {data && data.procedures.length === 0 && (
          <EmptyState title={t("empty")}>
            Les démarches seront affichées ici dès qu’elles seront publiées.
          </EmptyState>
        )}

        {data && data.procedures.length > 0 && (
          <>
            <section className="home-section home-categories" aria-labelledby="categories-title">
              <div className="home-section-heading">
                <div>
                  <p className="home-overline">TROUVER PAR BESOIN</p>
                  <h2 id="categories-title">Parcourir les catégories</h2>
                </div>
                <Link className="home-text-link" to="/demarches">{t("seeAll")} <span aria-hidden="true">→</span></Link>
              </div>
              <div className="category-list">
                {categories.map((category, index) => {
                  const count = data.procedures.filter((procedure) => procedure.category === category).length;
                  return (
                    <Link
                      className={`category-card category-card-${index % 4}`}
                      key={category}
                      to={`/demarches?cat=${encodeURIComponent(category)}`}
                    >
                      <span className="category-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                      <span className="category-name">{category}</span>
                      <span className="category-count">{count} {count === 1 ? "démarche" : "démarches"}</span>
                      <span className="category-arrow" aria-hidden="true">↗</span>
                    </Link>
                  );
                })}
              </div>
            </section>

            {main.length > 0 && (
              <section className="home-section" aria-labelledby="popular-title">
                <div className="home-section-heading">
                  <div>
                    <p className="home-overline">POUR COMMENCER</p>
                    <h2 id="popular-title">Les démarches essentielles</h2>
                  </div>
                  <Link className="home-text-link" to="/demarches">{t("seeAll")} <span aria-hidden="true">→</span></Link>
                </div>
                <div className="home-procedure-grid">
                  {main.slice(0, 6).map((procedure) => <ProcTile key={procedure.id} p={procedure} />)}
                </div>
              </section>
            )}
          </>
        )}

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

        <section className="home-how" aria-labelledby="how-title">
          <p className="home-overline">SIMPLE COMME BONJOUR</p>
          <h2 id="how-title">{t("how")}</h2>
          <ol className="home-steps">
            <li><span className="home-step-number">01</span><span>{t("s1")}</span></li>
            <li><span className="home-step-number">02</span><span>{t("s2")}</span></li>
            <li><span className="home-step-number">03</span><span>{t("s3")}</span></li>
          </ol>
        </section>
      </div>
    </div>
  );
}
