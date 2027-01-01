"use server";
import { login, logout } from "@/lib/session";
import { redirect } from "next/navigation";
export async function signIn(data: FormData) {
  const username = String(data.get("username") || "").trim(),
    password = String(data.get("password") || "");
  const status =
    /^[a-zA-Z0-9_]{3,24}$/.test(username) &&
    password.length > 0 &&
    password.length <= 128
      ? await login(username, password)
      : "invalid";
  const next = String(data.get("next") || "");
  const target =
    /^\/(?:armory|forge|ranked|clans|tournaments|media|license\/matches\/[\w:-]{1,128})$/.test(
      next,
    )
      ? next
      : "/license";
  redirect(
    status === "ok"
      ? target
      : "/license?error=" + status + "&next=" + encodeURIComponent(target),
  );
}
export async function signOut() {
  const status = await logout();
  redirect(
    [0, 200, 401].includes(status) ? "/license" : "/license?error=local",
  );
}
