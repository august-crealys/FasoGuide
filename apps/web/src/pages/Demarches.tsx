import { useSearchParams } from "react-router-dom";
import type { ProcedureSummary } from "@FasoGuide/shared";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { Band, ErrorBox, Loading, Page } from "../components/ui";
import { ProcTile } from "./Home";

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export default function Demarches() {
  const { t, L } = useI18n();
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") ?? "", cat = sp.get("cat") ?? "";
  const { data, error, loading, reload } = useFetch<{ procedures: ProcedureSummary[] }>("/public/procedures");
  const cats = [...new Set(data?.procedures.map((p) => p.category) ?? [])];
  const list = (data?.procedures ?? []).filter((p) => (!cat || p.category === cat) && (!q || norm(`${L(p.name)} ${L(p.summary)}`).includes(norm(q))));
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); };
  return (
    <>
      <Band crumbs={[{ label: t("procs") }]} title={t("procs")} lead={t("ask")} />
      <Page>
        <div className="sr" role="search">
          <input value={q} onChange={(e) => set("q", e.target.value)} placeholder={t("searchPh")} aria-label={t("search")} />
          <select value={cat} onChange={(e) => set("cat", e.target.value)} aria-label="Catégorie"><option value="">Toutes les catégories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        {loading && <Loading />}{error && <ErrorBox onRetry={reload} />}
        {data && (list.length ? <div className="grid" style={{ marginTop: 16 }}>{list.map((p) => <ProcTile key={p.id} p={p} />)}</div> : <p>{t("empty")}</p>)}
      </Page>
    </>
  );
}
