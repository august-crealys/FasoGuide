import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { Band, Page } from "../components/ui";

type AssistantReply = {
  answer: string;
  procedureSlug: string | null;
  mode: "ai" | "guide";
};

type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
  procedureSlug?: string | null;
};

export default function Assistant() {
  const { t } = useI18n();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"ai" | "guide" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api<{ mode: "ai" | "guide" }>("/public/assistant")
      .then(({ mode: currentMode }) => {
        if (active) setMode(currentMode);
      })
      .catch(() => {
        if (active) setError("Impossible de joindre l’API de l’assistant. Vérifiez que le serveur API est démarré.");
      });
    return () => { active = false; };
  }, []);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const message = input.trim();
    if (!message || busy) return;

    setInput("");
    setError("");
    setBusy(true);
    setMessages((current) => [...current, { id: Date.now(), role: "user", text: message }]);

    try {
      const reply = await api<AssistantReply>("/public/assistant", {
        method: "POST",
        body: { message },
      });
      setMode(reply.mode);
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: reply.answer,
          procedureSlug: reply.procedureSlug,
        },
      ]);
    } catch (reason) {
      setError(reason instanceof ApiError && reason.code === "AI_PROVIDER_UNAVAILABLE"
        ? "Le service IA ne répond pas. Vérifiez la clé LLM_API_KEY dans apps/api/.env."
        : "Impossible de joindre l’assistant. Vérifiez que l’API est démarrée puis réessayez.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Band crumbs={[{ label: t("assistant") }]} title={t("assistant")} lead="Décrivez votre besoin pour trouver la démarche correspondante." />
      <Page>
        <section className="assistant-chat" aria-label="Assistant FasoGuide">
          <div className="assistant-status">
            <span className="assistant-avatar" aria-hidden="true">F</span>
            <div>
              <strong>Assistant FasoGuide</strong>
              <span>{mode === "ai" ? "IA générative connectée" : mode === "guide" ? "Mode guide actif · IA générative non configurée" : "Vérification de la connexion…"}</span>
            </div>
            <span className={`assistant-badge ${mode === "ai" ? "connected" : ""}`}>
              {mode === "ai" ? "IA active" : mode === "guide" ? "Mode guide" : "Connexion…"}
            </span>
          </div>

          <div className="assistant-messages" aria-live="polite">
            <div className="assistant-message assistant">
              Bonjour ! Décrivez la démarche que vous souhaitez effectuer. Je peux vous orienter pour la résidence, l’état civil, la construction, la CNIB ou la légalisation.
            </div>
            {messages.map((message) => (
              <div className={`assistant-message ${message.role}`} key={message.id}>
                <p>{message.text}</p>
                {message.role === "assistant" && message.procedureSlug && (
                  <Link to={`/demarches/${message.procedureSlug}`}>Voir cette démarche →</Link>
                )}
              </div>
            ))}
            {busy && <div className="assistant-message assistant" role="status">Je cherche la démarche adaptée…</div>}
          </div>

          {error && <p className="err" role="alert">{error}</p>}

          <form className="assistant-form" onSubmit={send}>
            <label className="sr-only" htmlFor="assistant-question">Votre question</label>
            <textarea
              id="assistant-question"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ex. Je veux construire une maison…"
              maxLength={1000}
              rows={2}
              disabled={busy}
            />
            <button className="btn" type="submit" disabled={busy || !input.trim()}>
              {busy ? "Envoi…" : "Envoyer"}
            </button>
          </form>

          <p className="assistant-disclaimer">
            Ne saisissez pas de numéro de pièce d’identité ni d’autres informations personnelles sensibles.
            Les pièces, tarifs et coordonnées doivent être confirmés auprès du service concerné.
          </p>
        </section>
        <p><Link to="/demarches">{t("seeAll")}</Link></p>
      </Page>
    </>
  );
}
