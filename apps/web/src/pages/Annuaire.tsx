import { Link, useSearchParams } from "react-router-dom";
import type { AdminDTO } from "@FasoGuide/shared";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { Band, ErrorBox, Loading, Page, StatusBadge } from "../components/ui";

const TYPES: Record<string, string> = { MAIRIE: "Mairie", COMMISSARIAT: "Commissariat", TRIBUNAL: "Tribunal", ETAT_CIVIL: "État civil", CONSTRUCTION: "Construction", IDENTIFICATION: "Identification", ONLINE: "En ligne", OTHER: "Autre" };

export default function Annuaire() {
  const { t } = useI18n();
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") ?? "", arr = sp.get("arrondissement") ?? "", type = sp.get("type") ?? "";
  const qs = new URLSearchParams({ ...(q && { q }), ...(arr && { arrondissement: arr }), ...(type && { type }) }).toString();
  const { data, error, loading, reload } = useFetch<{ administrations: AdminDTO[] }>(`/public/administrations${qs ? `?${qs}` : ""}`);
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); };
  return (
    <>
      <Band crumbs={[{ label: t("dir") }]} title="Annuaire administratif" lead="Retrouvez les services de Ouagadougou. Chaque fiche indique si l'information est vérifiée." />
      <Page>
        <div className="sr" role="search">
          <input value={q} onChange={(e) => set("q", e.target.value)} placeholder="Nom d'un service" aria-label="Nom d'un service" />
          <select value={arr} onChange={(e) => set("arrondissement", e.target.value)} aria-label="Arrondissement"><option value="">Tous les arrondissements</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>Arrondissement {i + 1}</option>)}</select>
          <select value={type} onChange={(e) => set("type", e.target.value)} aria-label="Type de service"><option value="">Tous les types</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
        {loading && <Loading />}{error && <ErrorBox
          onRetry={reload}
          message={error === "DATABASE_UNAVAILABLE"
            ? "La base de données Supabase n’est pas accessible. Vérifiez DATABASE_URL dans apps/api/.env, puis redémarrez l’API."
            : undefined}
        />}
        {data && (data.administrations.length ? <div className="grid" style={{ marginTop: 16 }}>{data.administrations.map((a) => (
          <Link key={a.id} className="tile" to={`/annuaire/${a.id}`}><b>{a.name}</b><span className="mut">{TYPES[a.type] ?? a.type}{a.arrondissement ? ` · arr. ${a.arrondissement}` : ""}</span><br /><StatusBadge ok={a.status === "VALIDATED"} /></Link>))}</div>
          : <p>{t("empty")} Les services s'ajoutent depuis l'espace administration, avec leur source.</p>)}
      </Page>
    </>
  );
}
