import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { ProcedureSummary } from "@FasoGuide/shared";
import { Band, Button, EmptyState, ErrorBox, Loading, Page, SearchInput, Select } from "../components/ui";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { ProcTile } from "./Home";

const norm = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
type SortOrder = "priority" | "name-asc" | "name-desc" | "category";
const SORT_ORDERS: SortOrder[] = ["priority", "name-asc", "name-desc", "category"];

export default function Demarches() {
  const { t, L } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("cat") ?? "";
  const requestedSort = searchParams.get("sort");
  const sort: SortOrder = SORT_ORDERS.includes(requestedSort as SortOrder) ? requestedSort as SortOrder : "priority";
  const { data, error, loading, reload } = useFetch<{ procedures: ProcedureSummary[] }>("/public/procedures");
  const categories = [...new Set(data?.procedures.map((procedure) => procedure.category) ?? [])];

  const procedures = useMemo(() => {
    const needle = norm(query.trim());
    const filtered = (data?.procedures ?? []).filter((procedure) => (
      (!category || procedure.category === category)
      && (!needle || norm(`${L(procedure.name)} ${L(procedure.summary)}`).includes(needle))
    ));
    return filtered.sort((a, b) => {
      if (sort === "name-asc") return L(a.name).localeCompare(L(b.name), "fr");
      if (sort === "name-desc") return L(b.name).localeCompare(L(a.name), "fr");
      if (sort === "category") return a.category.localeCompare(b.category, "fr") || L(a.name).localeCompare(L(b.name), "fr");
      return Number(b.isPrimary) - Number(a.isPrimary)
        || a.category.localeCompare(b.category, "fr")
        || L(a.name).localeCompare(L(b.name), "fr");
    });
  }, [category, data, L, query, sort]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };
  const clearFilters = () => setSearchParams({}, { replace: true });

  return (
    <>
      <Band
        crumbs={[{ label: t("procs") }]}
        title={t("procs")}
        lead="Parcourez les démarches publiées et comparez rapidement les informations disponibles."
      />
      <Page>
        <section className="procedures-explorer" aria-label="Recherche et filtres">
          <div className="procedures-search" role="search">
            <label className="sr-only" htmlFor="procedure-search">Rechercher une démarche</label>
            <SearchInput
              id="procedure-search"
              value={query}
              onChange={(event) => updateParam("q", event.target.value)}
              placeholder={t("searchPh")}
            />
          </div>
          <div className="procedures-filters">
            <div className="procedure-filter">
              <label htmlFor="procedure-category">Catégorie</label>
              <Select id="procedure-category" value={category} onChange={(event) => updateParam("cat", event.target.value)}>
                <option value="">Toutes les catégories</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </Select>
            </div>
            <div className="procedure-filter">
              <label htmlFor="procedure-sort">Trier par</label>
              <Select id="procedure-sort" value={sort} onChange={(event) => updateParam("sort", event.target.value)}>
                <option value="priority">Démarches essentielles d’abord</option>
                <option value="name-asc">Nom : A à Z</option>
                <option value="name-desc">Nom : Z à A</option>
                <option value="category">Catégorie</option>
              </Select>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="category-chips" aria-label="Parcourir par catégorie">
              <button type="button" className={!category ? "active" : ""} aria-pressed={!category} onClick={() => updateParam("cat", "")}>Toutes</button>
              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={category === item ? "active" : ""}
                  aria-pressed={category === item}
                  onClick={() => updateParam("cat", category === item ? "" : item)}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </section>

        {loading && <Loading />}
        {error && <ErrorBox onRetry={reload} />}
        {data && (
          <section className="procedure-results" aria-labelledby="procedure-results-title">
            <div className="procedure-results-heading">
              <div>
                <p className="home-overline">RÉSULTATS</p>
                <h2 id="procedure-results-title">{procedures.length} {procedures.length === 1 ? "démarche" : "démarches"}</h2>
              </div>
              {(query || category || sort !== "priority") && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>Effacer les filtres</Button>
              )}
            </div>
            {procedures.length > 0 ? (
              <div className="procedure-list">
                {procedures.map((procedure) => <ProcTile key={procedure.id} p={procedure} />)}
              </div>
            ) : (
              <EmptyState
                title={t("empty")}
                action={<Button variant="secondary" onClick={clearFilters}>Réinitialiser la recherche</Button>}
              >
                Essayez un autre mot-clé ou élargissez la catégorie sélectionnée.
              </EmptyState>
            )}
          </section>
        )}
      </Page>
    </>
  );
}
