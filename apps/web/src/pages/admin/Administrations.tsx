import { FormEvent, useState } from "react";
import type { AdminDTO } from "@FasoGuide/shared";
import { ApiError, api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useFetch } from "../../lib/useFetch";
import { ErrorBox, Loading, StatusBadge } from "../../components/ui";

const FIELDS = [["name", "Nom"], ["address", "Adresse"], ["phone", "Téléphone"], ["email", "E-mail"], ["website", "Site web (https://…)"], ["openingHours", "Horaires"]] as const;
const ERR: Record<string, string> = { FORBIDDEN: "Vous n'avez pas le droit de modifier ce service.", INVALID: "Certaines valeurs sont invalides.", NOT_FOUND: "Introuvable." };

export default function Administrations() {
  const { me } = useAuth();
  const { data, error, loading, reload } = useFetch<{ administrations: AdminDTO[] }>("/admin/administrations");
  const [sel, setSel] = useState<AdminDTO | null>(null), [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const canValidate = me?.role !== "CONTRIBUTOR";
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (!sel) return;
    const f = new FormData(e.currentTarget), body: Record<string, string | number | null> = {};
    for (const [k] of FIELDS) { const v = String(f.get(k) ?? "").trim(); if (v !== String((sel as unknown as Record<string, unknown>)[k] ?? "")) body[k] = v || null; }
    const lat = String(f.get("latitude") ?? "").trim(), lng = String(f.get("longitude") ?? "").trim();
    if (lat !== String(sel.latitude ?? "") || lng !== String(sel.longitude ?? "")) { body.latitude = lat ? Number(lat.replace(",", ".")) : null; body.longitude = lng ? Number(lng.replace(",", ".")) : null; }
    if (!Object.keys(body).length) return setMsg({ ok: false, text: "Aucun changement." });
    try {
      const r = await api<{ outcome: string }>(`/admin/administrations/${sel.id}`, { method: "PATCH", body });
      setMsg({ ok: true, text: r.outcome === "PROPOSED" ? "Proposition envoyée : un responsable doit la valider." : "Modification enregistrée (statut : à vérifier)." }); setSel(null); reload();
    } catch (x) { setMsg({ ok: false, text: ERR[(x as ApiError).code] ?? "Erreur." }); }
  };
  const validate = async (id: string) => { try { await api(`/admin/administrations/${id}/validate`, { method: "POST", body: {} }); setMsg({ ok: true, text: "Service validé." }); setSel(null); reload(); } catch (x) { setMsg({ ok: false, text: ERR[(x as ApiError).code] ?? "Erreur." }); } };
  return (
    <>
      <h1>Administrations</h1>
      {msg && <p className={msg.ok ? "ok-msg" : "err"} role="status">{msg.text}</p>}
      {loading && <Loading />}{error && <ErrorBox onRetry={reload} />}
      {data && <div className="scroll"><table><thead><tr><th>Nom</th><th>Type</th><th>Arr.</th><th>Statut</th><th /></tr></thead><tbody>{data.administrations.map((a) => (
        <tr key={a.id}><td>{a.name}</td><td>{a.type}</td><td>{a.arrondissement ?? "—"}</td><td><StatusBadge ok={a.status === "VALIDATED"} /> <small className="mut">{a.status}</small></td>
          <td className="row"><button className="btn sm ghost" onClick={() => { setSel(a); setMsg(null); }}>Modifier</button>{canValidate && a.status !== "VALIDATED" && <button className="btn sm" onClick={() => validate(a.id)}>Valider</button>}</td></tr>))}
        {!data.administrations.length && <tr><td colSpan={5}>Aucune administration enregistrée.</td></tr>}</tbody></table></div>}
      {sel && <form onSubmit={save} className="card" style={{ marginTop: 16 }} key={sel.id}>
        <h2 style={{ marginTop: 0 }}>{sel.name}</h2>
        {FIELDS.map(([k, l]) => <div key={k}><label className="f" htmlFor={k}>{l}</label><input id={k} name={k} className="f-in" defaultValue={String((sel as unknown as Record<string, unknown>)[k] ?? "")} /></div>)}
        <div className="row"><div><label className="f" htmlFor="latitude">Latitude</label><input id="latitude" name="latitude" inputMode="decimal" defaultValue={sel.latitude ?? ""} /></div><div><label className="f" htmlFor="longitude">Longitude</label><input id="longitude" name="longitude" inputMode="decimal" defaultValue={sel.longitude ?? ""} /></div></div>
        <p className="mut"><small>Le statut ne se change pas ici : il passe par « Valider » ou l'approbation d'une révision.</small></p>
        <div className="row"><button className="btn">Enregistrer</button><button type="button" className="btn ghost" onClick={() => setSel(null)}>Annuler</button></div>
      </form>}
    </>
  );
}
