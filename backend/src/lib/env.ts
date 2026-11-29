import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().optional().or(z.literal("")),
  AUTH_SECRET: z.string().optional().or(z.literal("")),
  AUTH_URL: z.string().optional().or(z.literal("")),
  AI_PROVIDER: z.string().optional().default("openrouter"),
  AI_BASE_URL: z.string().optional().or(z.literal("")),
  AI_API_KEY: z.string().optional().or(z.literal("")),
  AI_MODEL: z.string().optional().or(z.literal("")),
  AI_TIMEOUT_MS: z.coerce.number().int().positive().optional().default(30000),
  AI_MAX_TOKENS: z.coerce.number().int().positive().optional().default(2000),
  AI_TEMPERATURE: z.coerce.number().min(0).max(2).optional().default(0.4),
  NEXT_PUBLIC_APP_URL: z.string().optional().or(z.literal("")),
  NODE_ENV: z.enum(["development", "test", "production"]).optional().default("development"),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    // Do not throw during build; log and continue with defaults where possible.
    if (process.env.NODE_ENV !== "production") {
      console.warn("Environment validation warnings:", parsed.error.flatten().fieldErrors);
    }
    cached = envSchema.parse({});
    return cached;
  }
  cached = parsed.data;
  return cached;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getEnv().DATABASE_URL);
}

export function isAIConfigured(): boolean {
  const e = getEnv();
  return Boolean(e.AI_BASE_URL && e.AI_MODEL);
}