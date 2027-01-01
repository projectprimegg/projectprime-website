import { origin } from "@/lib/prime";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const res = await fetch(origin + "/health", {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok && (await res.json()).status === "ok")
      return Response.json(
        { online: true },
        { headers: { "Cache-Control": "public, max-age=0, s-maxage=20" } },
      );
  } catch {
    /* A failed check is not proof that the service is down. */
  }
  return Response.json(
    { online: false },
    { headers: { "Cache-Control": "no-store" } },
  );
}
