export type ApiResult = { ok: true; data: Record<string, any> } | { ok: false; error: string }; // eslint-disable-line @typescript-eslint/no-explicit-any
export async function api(method: string, url: string, body?: unknown): Promise<ApiResult> {
  try {
    const res = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    const j = await res.json().catch(() => null);
    return res.ok && j?.ok ? { ok: true, data: j } : { ok: false, error: (j?.error as string) ?? "خطایی رخ داد. دوباره تلاش کنید." };
  } catch { return { ok: false, error: "ارتباط با سرور برقرار نشد." }; }
}
