import { Link, useParams } from "react-router-dom";
import type { ProcedureDetail } from "@FasoGuide/shared";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { Band, ErrorBox, Html, Loading, Page, ToConfirm } from "../components/ui";
import Nearest from "../components/Nearest";
import NotFound from "./NotFound";

export default function DemarcheFiche() {
  const { slug } = useParams();
  const { t, L } = useI18n();
  const { data: p, error, loading, reload } = useFetch<ProcedureDetail>(`/public/procedures/${slug}`);
  if (error === "NOT_FOUND") return <NotFound />;
  if (error) return <Page><ErrorBox onRetry={reload} /></Page>;
  if (loading || !p) return <Page><Loading /></Page>;
  const why = p.content.find((c) => c.slot === "why");
  return (
    <>
      <Band crumbs={[{ to: "/demarches", label: t("procs") }, { label: L(p.name) }]} title={L(p.name)} lead={L(p.summary)} />
      <Page>
        <p><Link className="btn" to={`/orientation/${p.slug}`}>{t("startOrient")}</Link></p>
        {p.slug === "legalisation" && <Nearest offer="LEGALISATION_ORDINAIRE" />}
        {why && <>{why.status !== "VALIDATED" && <ToConfirm />}<Html html={why.bodyHtml} /></>}
        <h2>{t("bring")}</h2>
        {p.documents.length ? <ul>{p.documents.map((d, i) => <li key={i}>{L(d.name)} {!d.official && <ToConfirm />}</li>)}</ul> : <p><ToConfirm /> {t("confirmWith")}</p>}
        <h2>{t("cost")}</h2>
        {p.fees.length ? <ul>{p.fees.map((f, i) => <li key={i}>{f.description}{f.amount && ` : ${f.amount} ${f.currency}`} {!f.official && <ToConfirm />}</li>)}</ul> : <p><ToConfirm /></p>}
      </Page>
    </>
  );
}
