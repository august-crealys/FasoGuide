import { useParams } from "react-router-dom";
import type { AdminDTO } from "@FasoGuide/shared";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { Band, ErrorBox, Loading, Page, StatusBadge, ToConfirm } from "../components/ui";
import NotFound from "./NotFound";

export default function ServiceFiche() {
  const { id } = useParams();
  const { t } = useI18n();
  const { data: a, error, loading, reload } = useFetch<AdminDTO>(`/public/administrations/${id}`);
  if (error === "NOT_FOUND") return <NotFound />;
  if (error) return <Page><ErrorBox onRetry={reload} /></Page>;
  if (loading || !a) return <Page><Loading /></Page>;
  const row = (l: string, v: string | null) => <p><b>{l}</b><br />{v ?? <ToConfirm />}</p>;
  return (
    <>
      <Band crumbs={[{ to: "/annuaire", label: t("dir") }, { label: a.name }]} title={a.name} />
      <Page>
        <p><StatusBadge ok={a.status === "VALIDATED"} /> {a.lastVerifiedAt ? `Vérifié le ${new Date(a.lastVerifiedAt).toLocaleDateString("fr-FR")}` : "Jamais vérifié"}</p>
        {row("Adresse", a.address)}{row("Téléphone", a.phone)}{row("Horaires", a.openingHours)}
        {a.website && <p><a href={a.website} target="_blank" rel="noopener noreferrer">Site officiel</a></p>}
        {a.latitude != null && a.longitude != null && <p><a href={`https://www.openstreetmap.org/?mlat=${a.latitude}&mlon=${a.longitude}#map=17/${a.latitude}/${a.longitude}`} target="_blank" rel="noopener noreferrer">{t("route")}</a></p>}
      </Page>
    </>
  );
}
