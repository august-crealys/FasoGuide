import { Link } from "react-router-dom";
import { useFetch } from "../../lib/useFetch";
import { ErrorBox, Loading } from "../../components/ui";

interface Stats { procedures: number; administrations: number; adminsValidated: number; rulesTotal: number; rulesValidated: number; sectors: number; sessions: number; pendingRevisions: number; reports: number; staleSources: number }
export default function Dashboard() {
  const { data: s, error, loading, reload } = useFetch<Stats>("/admin/stats");
  if (loading) return <Loading />;
  if (error || !s) return <ErrorBox onRetry={reload} />;
  const cards: [string, string | number, string?][] = [
    ["Démarches", s.procedures], ["Administrations", `${s.adminsValidated} / ${s.administrations} validées`, "/admin/administrations"], ["Règles", `${s.rulesValidated} / ${s.rulesTotal} validées`],
    ["Secteurs renseignés", s.sectors], ["Sessions d'orientation", s.sessions], ["Révisions à traiter", s.pendingRevisions, "/admin/revisions"], ["Signalements ouverts", s.reports], ["Sources à vérifier (> 90 j)", s.staleSources],
  ];
  return (<><h1>Tableau de bord</h1><div className="grid">{cards.map(([l, v, to]) => <div key={l} className="card"><div className="mut">{l}</div><div className="stat">{v}</div>{to && <Link to={to}>Ouvrir</Link>}</div>)}</div></>);
}
