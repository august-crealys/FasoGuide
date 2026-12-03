import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { Band, ErrorBox, Loading, Page } from "../components/ui";

type SourceRecord = {
  id: string;
  name: string;
  url: string | null;
  type: string;
  lastCheckedAt: string | null;
};

export default function Sources() {
  const { t } = useI18n();
  const { data, error, loading, reload } = useFetch<{ sources: SourceRecord[] }>("/public/sources");
  return (
    <>
      <Band crumbs={[{ label: t("sources") }]} title={t("sources")} lead="Cette liste ne montre que les sources associées à des informations validées dans la base FasoGuide." />
      <Page>
        {loading && <Loading />}
        {error && <ErrorBox onRetry={reload} />}
        {data && (data.sources.length
          ? <ul>{data.sources.map((source) => (
            <li key={source.id}>
              {source.url
                ? <a href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a>
                : source.name}
              {source.lastCheckedAt
                ? ` — vérifiée le ${new Date(source.lastCheckedAt).toLocaleDateString("fr-FR")}`
                : " — date de vérification non enregistrée"}
            </li>
          ))}</ul>
          : <p role="status">Aucune source n’est actuellement liée à une information validée. Les portails institutionnels ne sont pas présentés ici comme des sources utilisées tant qu’ils ne sont pas reliés à une fiche vérifiée.</p>)}
      </Page>
    </>
  );
}
