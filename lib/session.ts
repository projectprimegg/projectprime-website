import { cookies } from "next/headers";
import { origin } from "./prime";
const name = "__Host-prime-web";
const options = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
} as const;
export async function login(username: string, password: string) {
  try {
    const r = await fetch(origin + "/v1/accounts/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
      headers: { "Content-Type": "application/json" },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok)
      return r.status === 429
        ? "busy"
        : [400, 401, 403].includes(r.status)
          ? "invalid"
          : "offline";
    const { token, expiresAt } = await r.json();
    const maxAge = Math.min(3600, expiresAt - Math.floor(Date.now() / 1000));
    if (
      typeof token !== "string" ||
      !token ||
      !Number.isSafeInteger(maxAge) ||
      maxAge <= 0
    )
      return "offline";
    // Deliberately discard the game device resume token. Browser sessions are short lived.
    (await cookies()).set(name, token, { ...options, maxAge });
    return "ok";
  } catch {
    return "offline";
  }
}
export async function account<T>(
  path: string,
): Promise<{ status: number; data?: T }> {
  const token = (await cookies()).get(name)?.value;
  if (!token) return { status: 0 };
  try {
    const r = await fetch(origin + "/v1/" + path, {
      method: path === "accounts/logout" ? "POST" : "GET",
      headers: { Authorization: "Bearer " + token },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(6500),
    });
    return r.ok
      ? { status: r.status, data: await r.json() }
      : { status: r.status };
  } catch {
    return { status: 503 };
  }
}
export async function logout() {
  const result = await account("accounts/logout");
  // __Host- cookies require the Secure attribute on expiration, too.
  (await cookies()).set(name, "", {
    ...options,
    maxAge: 0,
    expires: new Date(0),
  });
  return result.status;
}
