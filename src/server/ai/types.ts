export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIChatParams {
  messages: AIMessage[];
  temperature?: number;
  maxTokens?: number;
  responseFormat?: "text" | "json";
  timeoutMs?: number;
}

export interface AIChatResult {
  content: string;
  model: string;
  provider: string;
  tokensIn?: number;
  tokensOut?: number;
  latencyMs: number;
}

export interface AIProvider {
  readonly name: string;
  readonly model: string;
  chat(params: AIChatParams): Promise<AIChatResult>;
}

export interface AIProviderConfig {
  provider: string;
  baseUrl: string;
  apiKey?: string;
  model: string;
  timeoutMs: number;
  maxTokens: number;
  temperature: number;
}