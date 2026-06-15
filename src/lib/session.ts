const KEY = "winds_session_id";

export function getSessionId(): string {
  if (typeof window === "undefined") return "ssr-session-placeholder";
  let id = sessionStorage.getItem(KEY);
  if (!id) {
    id = (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`)
      .replace(/-/g, "")
      .slice(0, 24);
    sessionStorage.setItem(KEY, id);
  }
  return id;
}

export async function detectCountry(): Promise<string | null> {
  try {
    const res = await fetch("https://ipapi.co/json/", { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { country_name?: string; country?: string };
    return data.country_name ?? data.country ?? null;
  } catch {
    return null;
  }
}