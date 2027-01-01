import { Masteries } from "@/components/Career";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page, StatsBlock, Numbers } from "@/components/Frame";
import { read, validId, type Profile } from "@/lib/prime";
export const metadata = { title: "Hunter profile", robots: { index: false } };
export default async function Hunter({
  params,
}: {
  params: Promise<{ hunterId: string }>;
}) {
  const { hunterId } = await params;
  if (!validId(hunterId)) notFound();
  const h = await read<Profile>("/v1/public/profiles/" + hunterId);
  if (!h?.stats)
    return (
      <Page
        title="Profile unavailable"
        label="Hunters"
        description="This Hunter may have a private profile, or their record could not be loaded."
      >
        <Link href="/leaderboards" className="gold">
          Back to standings →
        </Link>
      </Page>
    );
  return (
    <Page
      label="Hunter profile"
      title={h.name}
      description={h.title || h.rankName}
    >
      <Link className="gold" href="/leaderboards">
        ← Standings
      </Link>
      <Numbers
        items={{ Level: h.level, Prestige: h.prestige, Stars: h.stars }}
      />
      <StatsBlock stats={h.stats} />
      <Masteries hunters={h.hunters} weapons={h.weapons} />
      <h2>Achievements</h2>
      <p>
        {h.achievements
          .filter((a) => a.unlocked)
          .map((a) => a.name)
          .join(" · ") || "None unlocked yet."}
      </p>
    </Page>
  );
}
