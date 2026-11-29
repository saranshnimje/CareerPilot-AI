import { getEnv, isAIConfigured } from "@/lib/env";
import type { AIChatParams, AIChatResult, AIProvider, AIProviderConfig } from "./types";

/**
 * OpenAI-compatible provider. Works with OpenRouter and any compatible endpoint.
 * Server-only. Never import from client components.
 */
export class OpenAICompatibleProvider implements AIProvider {
  readonly name: string;
  readonly model: string;
  private readonly config: AIProviderConfig;

  constructor(config: AIProviderConfig) {
    this.config = config;
    this.name = config.provider;
    this.model = config.model;
  }

  async chat(params: AIChatParams): Promise<AIChatResult> {
    const baseUrl = this.config.baseUrl.replace(/\/$/, "");
    const url = `${baseUrl}/chat/completions`;
    const timeoutMs = params.timeoutMs ?? this.config.timeoutMs;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const start = Date.now();

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (this.config.apiKey) {
        headers.Authorization = `Bearer ${this.config.apiKey}`;
      }
      // OpenRouter recommends these headers (optional but polite).
      headers["HTTP-Referer"] = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
      headers["X-Title"] = "CareerPilot AI";

      const body = {
        model: this.config.model,
        messages: params.messages,
        temperature: params.temperature ?? this.config.temperature,
        max_tokens: params.maxTokens ?? this.config.maxTokens,
        ...(params.responseFormat === "json"
          ? { response_format: { type: "json_object" } }
          : {}),
      };

      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`AI provider error ${res.status}: ${text.slice(0, 500)}`);
      }

      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
        usage?: { prompt_tokens?: number; completion_tokens?: number };
        model?: string;
      };

      const content = data.choices?.[0]?.message?.content ?? "";
      return {
        content,
        model: data.model ?? this.config.model,
        provider: this.name,
        tokensIn: data.usage?.prompt_tokens,
        tokensOut: data.usage?.completion_tokens,
        latencyMs: Date.now() - start,
      };
    } finally {
      clearTimeout(timer);
    }
  }
}

export function getAIProvider(): OpenAICompatibleProvider | null {
  const env = getEnv();
  if (!isAIConfigured()) return null;
  const config: AIProviderConfig = {
    provider: env.AI_PROVIDER,
    baseUrl: env.AI_BASE_URL as string,
    apiKey: env.AI_API_KEY,
    model: env.AI_MODEL as string,
    timeoutMs: env.AI_TIMEOUT_MS,
    maxTokens: env.AI_MAX_TOKENS,
    temperature: env.AI_TEMPERATURE,
  };
  return new OpenAICompatibleProvider(config);
}

export async function safeAIChat(params: Parameters<OpenAICompatibleProvider["chat"]>[0]): Promise<
  | { ok: true; result: AIChatResult }
  | { ok: false; error: string; fallback: true }
> {
  const provider = getAIProvider();
  if (!provider) {
    return { ok: false, error: "AI provider not configured", fallback: true };
  }
  try {
    const result = await provider.chat(params);
    return { ok: true, result };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown AI error";
    return { ok: false, error: message, fallback: true };
  }
}