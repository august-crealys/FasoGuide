import { Link, useParams } from "react-router-dom";
import type { LangMap, OrientationResult } from "@FasoGuide/shared";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { Band, ErrorBox, Html, Loading, Page, StatusBadge, ToConfirm } from "../components/ui";
import NotFound from "./NotFound";

export default function Resultat() {
  const { id } = useParams();
  const { t, L } = useI18n();
  const { data, error, loading, reload } = useFetch<{ id: string; procedure: { slug: string; name: LangMap } | null; result: OrientationResult }>(`/public/orientation/${id}`);
  if (error === "NOT_FOUND") return <NotFound />;
  if (error) return <Page><ErrorBox onRetry={reload} /></Page>;
  if (loading || !data) return <Page><Loading /></Page>;
  const r = data.result, a = r.administration, title = data.procedure ? L(data.procedure.name) : t("summary");
  const ok = r.confirmed && !!a && a.status === "VALIDATED";
  return (
    <>
      <Band crumbs={[{ to: "/demarches", label: t("procs") }, { label: title }]} title={title} lead={ok ? undefined : t("confirmWith")} />
      <Page>
        <h2>{t("whereGo")}</h2>
        {a ? <div className="card"><b>{a.name}</b> <StatusBadge ok={ok} /><br />{a.address ?? <ToConfirm />}{a.phone && <><br />{a.phone}</>}
          {a.latitude != null && a.longitude != null && <><br /><a href={`https://www.openstreetmap.org/?mlat=${a.latitude}&mlon=${a.longitude}#map=17/${a.latitude}/${a.longitude}`} target="_blank" rel="noopener noreferrer">{t("route")}</a></>}</div>
          : <p><ToConfirm /> {t("confirmWith")}</p>}
        <h2>{t("bring")}</h2>
        {r.documents.length ? <ul>{r.documents.map((d, i) => <li key={i}>{L(d.name)}{d.mandatory ? "" : " (facultatif)"} {!d.official && <ToConfirm />}</li>)}</ul> : <p><ToConfirm /></p>}
        <h2>{t("cost")}</h2>
        {r.fees.length ? <ul>{r.fees.map((f, i) => <li key={i}>{f.description}{f.amount && ` : ${f.amount} ${f.currency}`} {!f.official && <ToConfirm />}</li>)}</ul> : <p><ToConfirm /></p>}
        <h2>{t("when")}</h2>{a?.openingHours ? <p>{a.openingHours}</p> : <p><ToConfirm /></p>}
        <h2>{t("then")}</h2>{r.steps ? <>{!r.steps.official && <ToConfirm />}<Html html={r.steps.html} /></> : <p><ToConfirm /></p>}
        <h2>{t("srcT")}</h2>
        <p className="mut">Résultat généré le {new Date(r.generatedAt).toLocaleDateString("fr-FR")}. {a?.lastVerifiedAt ? `Service vérifié le ${new Date(a.lastVerifiedAt).toLocaleDateString("fr-FR")}.` : "Aucune vérification enregistrée."} <Link to="/sources">{t("sources")}</Link></p>
        <div className="row"><Link className="btn ghost" to={`/orientation/${data.procedure?.slug ?? ""}`}>{t("restart")}</Link><Link className="btn ghost" to="/aide">{t("report")}</Link></div>
      </Page>
    </>
  );
}
