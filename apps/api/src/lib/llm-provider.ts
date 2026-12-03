export type LlmProvider = "openai" | "openrouter" | "groq";

type LlmProviderConfigBase = {
  endpoint: string;
  model: string;
  headers: Record<string, string>;
};

export type LlmConfig =
  | (LlmProviderConfigBase & { provider: "openai" })
  | (LlmProviderConfigBase & { provider: "openrouter" })
  | (LlmProviderConfigBase & { provider: "groq" });

export type LlmConfigResult =
  | ({ ok: true } & LlmConfig)
  | { ok: false; error: "UNSUPPORTED_PROVIDER"; value: string };

const OPENAI_ENDPOINT = "https://api.openai.com/v1/chat/completions";
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

function headerValue(value: string, maxLength: number): string {
  return value.replace(/[\r\n]/g, "").slice(0, maxLength);
}

function validHttpUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;

  const candidate = value.replace(/[\r\n]/g, "").trim();
  if (!candidate || candidate.length > 2048) return undefined;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    const serialized = url.toString();
    return serialized.length <= 2048 ? serialized : undefined;
  } catch {
    return undefined;
  }
}

export function readLlmConfig(
  env: NodeJS.ProcessEnv = process.env,
): LlmConfigResult {
  const provider = env.LLM_PROVIDER ?? "openai";
  if (provider !== "openai" && provider !== "openrouter" && provider !== "groq") {
    return { ok: false, error: "UNSUPPORTED_PROVIDER", value: provider };
  }

  const model =
    env.LLM_MODEL?.trim() ||
    (provider === "groq" ? "llama-3.3-70b-versatile" : provider === "openai" ? "gpt-4o-mini" : "openai/gpt-4o-mini");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: headerValue(`Bearer ${env.LLM_API_KEY ?? ""}`, 4096),
  };

  if (provider === "groq") {
    const baseUrl = validHttpUrl(env.LLM_BASE_URL);
    return {
      ok: true,
      provider,
      endpoint: baseUrl ? `${baseUrl.replace(/\/+$/, "")}/openai/v1/chat/completions` : GROQ_ENDPOINT,
      model,
      headers,
    };
  }

  if (provider === "openai") {
    const baseUrl = validHttpUrl(env.LLM_BASE_URL);
    return {
      ok: true,
      provider,
      endpoint: baseUrl ? `${baseUrl.replace(/\/+$/, "")}/v1/chat/completions` : OPENAI_ENDPOINT,
      model,
      headers,
    };
  }

  const referer =
    validHttpUrl(env.OPENROUTER_SITE_URL) ?? validHttpUrl(env.WEB_ORIGIN);
  if (referer) headers["HTTP-Referer"] = referer;

  const title =
    headerValue(env.OPENROUTER_APP_NAME || "FasoGuide", 128).trim() ||
    "FasoGuide";
  headers["X-OpenRouter-Title"] = title;

  return {
    ok: true,
    provider,
    endpoint: OPENROUTER_ENDPOINT,
    model,
    headers,
  };
}
