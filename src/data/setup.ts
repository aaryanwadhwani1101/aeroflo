export const VERCEL_ENVIRONMENT_SETTINGS_URL =
  "https://vercel.com/aw-2026/aeroflo/settings/environment-variables";
export const GROQ_API_KEYS_URL = "https://console.groq.com/keys";

export function isLocalDevelopment() {
  return window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
}
