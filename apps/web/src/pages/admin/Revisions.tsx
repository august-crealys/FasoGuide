import { useState } from "react";
import { ApiError, api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { ErrorBox, Loading } from "../../components/ui";

interface Rev { id: string; entityType: string; entityId: string; entityName?: string; before: Record<string, unknown> | null; after: Record<string, unknown>; status: string; author: { fullName: string }; createdAt: string; comment?: string | null }
const ERR: Record<string, string> = { SELF_REVIEW: "Vous ne pouvez pas valider votre propre proposition.", FORBIDDEN: "Hors de votre périmètre.", COMMENT_REQUIRED: "Un commentaire est obligatoire pour rejeter.", STORED_PATCH_INVALID: "La proposition stockée est invalide." };

export default function Revisions() {
  const { data, error, loading, reload } = useFetch<{ revisions: Rev[] }>("/admin/revisions");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null), [comment, setComment] = useState<Record<string, string>>({});
  const decide = async (id: string, decision: "APPROVE" | "REJECT") => {
    try { await api(`/admin/revisions/${id}`, { method: "POST", body: { decision, comment: comment[id] || undefined } }); setMsg({ ok: true, text: decision === "APPROVE" ? "Révision approuvée et appliquée." : "Révision rejetée." }); reload(); }
    catch (x) { setMsg({ ok: false, text: ERR[(x as ApiError).code] ?? "Erreur." }); }
  };
  return (
    <>
      <h1>Révisions</h1>
      {msg && <p className={msg.ok ? "ok-msg" : "err"} role="status">{msg.text}</p>}
      {loading && <Loading />}{error && <ErrorBox onRetry={reload} />}
      {data && !data.revisions.length && <p>Aucune révision à traiter.</p>}
      {data?.revisions.map((r) => (
        <div key={r.id} className="card" style={{ marginBottom: 12 }}>
          <b>{r.entityName ?? r.entityType}</b> <small className="mut">par {r.author.fullName} · {new Date(r.createdAt).toLocaleString("fr-FR")} · {r.status}</small>
          <table><thead><tr><th>Champ</th><th>Avant</th><th>Après</th></tr></thead><tbody>{Object.keys(r.after).map((k) => <tr key={k}><td>{k}</td><td>{String(r.before?.[k] ?? "—")}</td><td><b>{String(r.after[k] ?? "—")}</b></td></tr>)}</tbody></table>
          {r.status === "PENDING" && <div className="row" style={{ marginTop: 8 }}>
            <input placeholder="Commentaire (obligatoire pour rejeter)" value={comment[r.id] ?? ""} onChange={(e) => setComment({ ...comment, [r.id]: e.target.value })} aria-label="Commentaire" />
            <button className="btn sm" onClick={() => decide(r.id, "APPROVE")}>Approuver</button><button className="btn sm danger" onClick={() => decide(r.id, "REJECT")}>Rejeter</button></div>}
        </div>))}
    </>
  );
}
