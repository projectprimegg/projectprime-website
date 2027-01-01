import { currentRelease } from "@/lib/projectPrimeRelease";
export async function GET() {
  const release = await currentRelease();
  return release
    ? new Response(null, {
        status: 307,
        headers: { Location: release.url, "Cache-Control": "no-store" },
      })
    : new Response("Launcher unavailable. Retry from the Download page.", {
        status: 503,
        headers: { "Retry-After": "60" },
      });
}
