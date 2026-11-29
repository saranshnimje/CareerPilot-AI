/**
 * Deterministic fallbacks used when AI is not configured or fails.
 * Keep these pure and free of external calls.
 */
export function fallbackMessage(feature: string): string {
  return `AI is not configured for ${feature}. Showing standard guidance instead. Configure AI_BASE_URL, AI_MODEL (and AI_API_KEY if required) to enable AI features.`;
}