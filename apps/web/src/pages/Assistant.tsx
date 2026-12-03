import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { Band, Page } from "../components/ui";

type AssistantReply = {
  answer: string;
  procedureSlug: string | null;
  mode: "ai" | "guide";
  sources: AssistantSource[];
  fallback?: boolean;
  fallbackReason?: string;
};

type AssistantStatus = {
  mode: "ai" | "guide";
  provider: "openai" | "openrouter" | "groq";
  aiConfigured: boolean;
  activeProcedures: number;
  verifiedRecords: number;
};

function providerName(provider: AssistantStatus["provider"]) {
  switch (provider) {
    case "groq":
      return "Groq";
    case "openrouter":
      return "OpenRouter";
    default:
      return "OpenAI";
  }
}

type AssistantSource = {
  id: string;
  name: string;
  url: string;
  lastCheckedAt: string | null;
};

type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
  procedureSlug?: string | null;
  sources?: AssistantSource[];
  warning?: string;
};

export default function Assistant() {
  const { t } = useI18n();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<AssistantStatus | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api<AssistantStatus>("/public/assistant")
      .then((currentStatus) => { if (active) setStatus(currentStatus); })
      .catch((reason) => {
        if (!active) return;
        setError(reason instanceof ApiError && reason.code === "LLM_PROVIDER_INVALID"
          ? "LLM_PROVIDER doit être « openai », « openrouter » ou « groq » dans apps/api/.env."
          : "Impossible de joindre l’API de l’assistant. Vérifiez que le serveur API est démarré.");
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
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: reply.answer,
          procedureSlug: reply.procedureSlug,
          sources: reply.sources,
          warning: reply.fallback
            ? `Le fournisseur ${status ? providerName(status.provider) : "IA"} n’a pas répondu${reply.fallbackReason ? ` (${reply.fallbackReason})` : ""}. Cette réponse provient du mode guide, pas d’une réponse générée par l’IA.`
            : undefined,
        },
      ]);
    } catch (reason) {
      setError(reason instanceof ApiError && reason.code === "AI_PROVIDER_UNAVAILABLE"
        ? `Le fournisseur ${status ? providerName(status.provider) : "IA"} est inaccessible ou refuse la clé. Vérifiez sa configuration dans apps/api/.env.`
        : reason instanceof ApiError && (reason.code === "AI_INVALID_RESPONSE" || reason.code === "AI_EMPTY_RESPONSE")
        ? "La réponse de l’IA n’a pas pu être vérifiée. Réessayez plus tard."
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
              <span>
                {!status
                  ? "Vérification de la connexion…"
                  : status.aiConfigured
                    ? `${providerName(status.provider)} configuré · ${status.verifiedRecords} référence(s) validée(s) en base`
                    : `Mode guide · ${providerName(status.provider)} sans clé · ${status.verifiedRecords} référence(s) validée(s) en base`}
              </span>
            </div>
            <span className={`assistant-badge ${status?.aiConfigured ? "connected" : ""}`}>
              {status?.aiConfigured ? "IA configurée" : status ? "Mode guide" : "Connexion…"}
            </span>
          </div>

          <div className="assistant-messages" aria-live="polite">
            <div className="assistant-message assistant">
              Bonjour ! Décrivez votre besoin. Je peux rechercher une démarche du catalogue. Je ne présente les pièces, tarifs ou services comme vérifiés que s’ils sont reliés à une source validée.
            </div>
            {messages.map((message) => (
              <div className={`assistant-message ${message.role}`} key={message.id}>
                {message.warning && <p className="mut" role="status">{message.warning}</p>}
                <p>{message.text}</p>
                {message.role === "assistant" && message.procedureSlug && (
                  <Link to={`/demarches/${message.procedureSlug}`}>Voir cette démarche →</Link>
                )}
                {message.role === "assistant" && message.sources && message.sources.length > 0 && (
                  <div className="mut">
                    <b>Sources utilisées :</b>
                    <ul>
                      {message.sources.map((source) => (
                        <li key={source.id}>
                          <a href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a>
                          {source.lastCheckedAt && ` · vérifiée le ${new Date(source.lastCheckedAt).toLocaleDateString("fr-FR")}`}
                        </li>
                      ))}
                    </ul>
                  </div>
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
            N’envoyez aucun numéro de pièce d’identité ni autre donnée personnelle sensible. Si un fournisseur IA est configuré, votre message lui est transmis pour traitement. Les éléments non reliés à une source validée restent à confirmer.
          </p>
        </section>
        <p><Link to="/demarches">{t("seeAll")}</Link></p>
      </Page>
    </>
  );
}
