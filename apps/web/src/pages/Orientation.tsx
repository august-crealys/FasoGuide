import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { ProcedureDetail } from "@FasoGuide/shared";
import { api } from "../lib/api";
import { useFetch } from "../lib/useFetch";
import { useI18n } from "../lib/i18n";
import { Band, ErrorBox, Loading, Page } from "../components/ui";
import NotFound from "./NotFound";

type Ans = Record<string, string | number>;
const anon = () => { let a = localStorage.getItem("ff_anon"); if (!a) { a = crypto.randomUUID(); localStorage.setItem("ff_anon", a); } return a; };

export default function Orientation() {
  const { slug = "" } = useParams();
  const nav = useNavigate();
  const { t, L, lang } = useI18n();
  const key = `ff_o_${slug}`;
  const proc = useFetch<ProcedureDetail>(`/public/procedures/${slug}`);
  const sectors = useFetch<{ sectors: { number: number; arrondissement: number }[] }>("/public/sectors");
  // Les réponses sont conservées le temps de la session pour reprendre un parcours interrompu.
  const saved = useMemo(() => { try { return JSON.parse(sessionStorage.getItem(key) ?? "null") as { a: Ans; i: number } | null; } catch { return null; } }, [key]);
  const [a, setA] = useState<Ans>(saved?.a ?? {}), [i, setI] = useState(saved?.i ?? 0);
  const [busy, setBusy] = useState(false), [err, setErr] = useState<string | null>(null);
  useEffect(() => { sessionStorage.setItem(key, JSON.stringify({ a, i })); }, [a, i, key]);

  if (proc.error === "NOT_FOUND") return <NotFound />;
  if (proc.error) return <Page><ErrorBox onRetry={proc.reload} /></Page>;
  if (proc.loading || !proc.data) return <Page><Loading /></Page>;
  const p = proc.data, qs = p.questions, total = qs.length + 1, q = qs[i];
  const label = (k: string, v: string | number) => { const qq = qs.find((x) => x.key === k); const o = qq?.options?.find((x) => x.value === v); return o ? L(o.label) : v === "unknown" ? t("unknownSector") : String(v); };
  const submit = async () => {
    setBusy(true); setErr(null);
    try { const r = await api<{ id: string }>("/public/orientation", { method: "POST", body: { procedure: slug, lang, anonymousId: anon(), answers: a } }); sessionStorage.removeItem(key); nav(`/orientation/resultat/${r.id}`); }
    catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  const done = !!q && a[q.key] !== undefined && a[q.key] !== "";
  return (
    <>
      <Band crumbs={[{ to: "/demarches", label: t("procs") }, { to: `/demarches/${slug}`, label: L(p.name) }, { label: t("startOrient") }]} title={q ? L(q.prompt) : t("summary")} />
      <Page>
        <p className="mut" aria-live="polite">{t("step")} {i + 1} {t("of")} {total}</p>
        <div className="pg" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={i + 1}><i style={{ width: `${((i + 1) / total) * 100}%` }} /></div>
        <div style={{ marginTop: 16 }}>
          {q && q.type === "single" && <div className="opts">{q.options?.map((o) => <button key={o.value} className="opt" aria-pressed={a[q.key] === o.value} onClick={() => setA({ ...a, [q.key]: o.value })}>{L(o.label)}</button>)}</div>}
          {q && q.type === "sector" && <>
            <p className="mut">Le secteur sert de repère de saisie. Son rattachement à l’arrondissement doit être vérifié avant toute décision d’orientation ; il ne détermine pas automatiquement le service compétent.</p>
            <select className="f-in" aria-label={L(q.prompt)} value={String(a[q.key] ?? "")} onChange={(e) => setA({ ...a, [q.key]: e.target.value })}>
              <option value="">{t("chooseSector")}</option>
              {sectors.data?.sectors.map((s) => <option key={s.number} value={s.number}>Secteur {s.number} (arrondissement {s.arrondissement})</option>)}
              <option value="unknown">{t("unknownSector")}</option>
            </select>
            {sectors.error && <ErrorBox onRetry={sectors.reload} />}
          </>}
          {q && q.type === "text" && <input className="f-in" value={String(a[q.key] ?? "")} onChange={(e) => setA({ ...a, [q.key]: e.target.value })} aria-label={L(q.prompt)} />}
          {!q && <><dl>{qs.map((x, n) => <div key={x.key} className="card" style={{ marginBottom: 8 }}><dt className="mut">{L(x.prompt)}</dt><dd style={{ margin: 0 }}><b>{a[x.key] === undefined ? "—" : label(x.key, a[x.key])}</b> <button className="btn sm ghost" onClick={() => setI(n)}>{t("fix")}</button></dd></div>)}</dl>
            {err && <p className="err" role="alert">{t("error")}</p>}</>}
        </div>
        <div className="row" style={{ marginTop: 20 }}>
          {i > 0 ? <button className="btn ghost" onClick={() => setI(i - 1)}>{t("back")}</button> : <Link className="btn ghost" to={`/demarches/${slug}`}>{t("back")}</Link>}
          {q ? <button className="btn" disabled={!done} onClick={() => setI(i + 1)}>{t("next")}</button> : <button className="btn" disabled={busy} onClick={submit}>{busy ? t("loading") : t("seeResult")}</button>}
          <button className="btn sm ghost" onClick={() => { setA({}); setI(0); }}>{t("restart")}</button>
        </div>
      </Page>
    </>
  );
}
