import { cookies } from "next/headers";
import { origin } from "./prime";
export async function gamePost(
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
) {
  const token = (await cookies()).get("__Host-prime-web")?.value;
  if (!token) return new Response(null, { status: 401 });
  try {
    return await fetch(origin + "/v1/" + path, {
      method: "POST",
      headers: {
        ...headers,
        Authorization: "Bearer " + token,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(path === "replays/fetch" ? 300000 : 15000),
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
export async function failure(r: Response) {
  if (r.status === 401) return "Sign in with your Hunter License to continue.";
  if (r.status === 429)
    return "Too many requests. Wait a moment before trying again.";
  if (r.status >= 500)
    return "The service did not confirm this request. Refresh to check the result.";
  const data = await r.json().catch(() => null);
  return typeof data?.error === "string"
    ? data.error.slice(0, 240)
    : "This action is unavailable for your account or server.";
}
export const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export function trusted(req: Request) {
  const origin = req.headers.get("origin");
  return (
    !!origin &&
    /^https?:\/\//.test(origin) &&
    URL.canParse(origin) &&
    new URL(origin).host === req.headers.get("host") &&
    req.headers.get("content-type")?.startsWith("application/json")
  );
}
