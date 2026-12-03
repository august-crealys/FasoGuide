import { describe, expect, it } from "vitest";
import { readLlmConfig } from "./llm-provider";

describe("readLlmConfig", () => {
  it("uses OpenAI defaults and the shared API key", () => {
    expect(readLlmConfig({ LLM_API_KEY: "openai-secret" })).toEqual({
      ok: true,
      provider: "openai",
      endpoint: "https://api.openai.com/v1/chat/completions",
      model: "gpt-4o-mini",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer openai-secret",
      },
    });
  });

  it("applies OpenAI provider and model overrides", () => {
    const config = readLlmConfig({
      LLM_PROVIDER: "openai",
      LLM_API_KEY: "custom-secret",
      LLM_MODEL: "custom-model",
    });

    expect(config).toMatchObject({
      ok: true,
      provider: "openai",
      model: "custom-model",
      headers: { Authorization: "Bearer custom-secret" },
    });
  });

  it("uses the Groq-compatible endpoint and default model", () => {
    expect(
      readLlmConfig({ LLM_PROVIDER: "groq", LLM_API_KEY: "groq-secret" }),
    ).toEqual({
      ok: true,
      provider: "groq",
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      model: "llama-3.3-70b-versatile",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer groq-secret",
      },
    });
  });

  it("uses the OpenRouter endpoint, defaults, and sanitized optional headers", () => {
    const appName = `Faso\r\n${"x".repeat(200)}`;
    const config = readLlmConfig({
      LLM_PROVIDER: "openrouter",
      LLM_API_KEY: "router-secret",
      OPENROUTER_SITE_URL: "javascript:alert(1)",
      WEB_ORIGIN: "https://example.com/path\r\n",
      OPENROUTER_APP_NAME: appName,
    });

    expect(config).toEqual({
      ok: true,
      provider: "openrouter",
      endpoint: "https://openrouter.ai/api/v1/chat/completions",
      model: "openai/gpt-4o-mini",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer router-secret",
        "HTTP-Referer": "https://example.com/path",
        "X-OpenRouter-Title": `Faso${"x".repeat(124)}`,
      },
    });
    expect(config).not.toHaveProperty("apiKey");
  });

  it("rejects an unsupported provider instead of falling back", () => {
    expect(
      readLlmConfig({ LLM_PROVIDER: "other", LLM_API_KEY: "secret" }),
    ).toEqual({
      ok: false,
      error: "UNSUPPORTED_PROVIDER",
      value: "other",
    });
  });
});
