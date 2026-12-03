import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ProcedureSummary } from "@FasoGuide/shared";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { ErrorBox, Loading, Page } from "../components/ui";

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
      <span className="tile-copy"><b>{name}</b><span className="d">{L(p.summary)}</span></span>
      <span className="tile-arrow" aria-hidden="true">→</span>
    </Link>
  );
};

export default function Home() {
  const { t, L } = useI18n();
  const nav = useNavigate();
  const { data, error, loading, reload } = useFetch<{ procedures: ProcedureSummary[] }>("/public/procedures");
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => { e.preventDefault(); nav(`/demarches?q=${encodeURIComponent(q)}`); };
  const main = data?.procedures.filter((p) => p.isPrimary) ?? [], other = data?.procedures.filter((p) => !p.isPrimary) ?? [];
  return (
    <Page>
      <section className="hero">
        <p className="hero-kicker">Ouagadougou · {t("tagline")}</p>
        <h1 tabIndex={-1}>{t("ask")}</h1>
        <p className="lead">{t("heroLead")}</p>
        <form className="sr" onSubmit={submit} role="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchPh")} aria-label={t("searchPh")} />
          <button className="btn inv" type="submit">{t("search")}</button>
        </form>
        <Link className="btn ghost" to="/assistant">{t("assistant")}</Link>
      </section>
      {loading && <Loading />}{error && <ErrorBox
        onRetry={reload}
        message={error === "DATABASE_UNAVAILABLE"
          ? "La base de données PostgreSQL n’est pas disponible. Démarrez PostgreSQL avant de réessayer."
          : undefined}
      />}
      {data && <>
        <h2 className="section-title">{t("primary")}</h2><div className="grid procedure-grid">{main.map((p) => <ProcTile key={p.id} p={p} />)}</div>
        {other.length > 0 && <><h2 className="section-title">{t("other")}</h2><div className="grid procedure-grid">{other.map((p) => <ProcTile key={p.id} p={p} />)}</div></>}
        {data.procedures.length === 0 && <p>{t("empty")} (<code>pnpm --filter api db:seed</code>)</p>}
      </>}
      <h2 className="section-title">{t("how")}</h2>
      <ol className="steps">
        <li className="step"><span className="step-number" aria-hidden="true">🎯</span><span>{t("s1")}</span></li>
        <li className="step"><span className="step-number" aria-hidden="true">💬</span><span>{t("s2")}</span></li>
        <li className="step"><span className="step-number" aria-hidden="true">📍</span><span>{t("s3")}</span></li>
      </ol>
      <p className="home-links"><Link to="/demarches">{t("seeAll")}</Link><span aria-hidden="true">·</span><Link to="/sources">{t("sources")}</Link></p>
      <span hidden>{L(null)}</span>
    </Page>
  );
}
