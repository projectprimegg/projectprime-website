import { read, validId } from "@/lib/prime";
import { Page, Numbers } from "@/components/Frame";
import { notFound } from "next/navigation";
import Link from "next/link";
export const metadata = { title: "Clan record" };
export default async function Clan({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!validId(id)) notFound();
  const clan = await read<{
    name: string;
    tag: string;
    level: number;
    seasonXp: number;
    matches: number;
    wins: number;
    description: string;
    members: { role: string; name: string }[];
  }>("/v1/public/clans/" + id);
  return (
    <Page
      label="Clan record"
      title={clan ? "[" + clan.tag + "] " + clan.name : "Clan unavailable"}
      description={clan?.description}
    >
      <Link className="gold" href="/community#clans">
        ← Clan standings
      </Link>
      {clan && (
        <>
          <Numbers
            items={{
              Level: clan.level,
              "Season XP": clan.seasonXp,
              Matches: clan.matches,
              Wins: clan.wins,
            }}
          />
          <h2>Roster</h2>
          <div className="cards">
            {clan.members.map((m, i) => (
              <article key={i}>
                {m.name} · {m.role}
              </article>
            ))}
          </div>
        </>
      )}
    </Page>
  );
}
