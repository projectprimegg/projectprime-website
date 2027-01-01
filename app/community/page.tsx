import { metadataFor } from "@/lib/pages";
export const metadata = metadataFor("/community");
import { Suspense } from "react";
import { Hub } from "@/components/Hub";
import Link from "next/link";
import { Page, Events, Unavailable } from "@/components/Frame";
import {
  read,
  fmt,
  type ClanBoard,
  type Tournament,
  validId,
} from "@/lib/prime";
export default function Community() {
  return (
    <Page
      label="Community"
      title="Find your squad"
      description="Join our Discord to meet players or open Play Night in the game for the weekly featured playlist."
    >
      <Hub current="/community" />
      <div className="actions">
        <a
          className="btn"
          href="https://discord.gg/sudbyZMZh3"
          target="_blank"
          rel="noreferrer"
        >
          Join Discord ↗
        </a>
        <Link className="gold" href="/join">
          Review a lobby invite →
        </Link>
      </div>
      <Suspense fallback={<p role="status">Loading schedule…</p>}>
        <Events />
      </Suspense>
      <Suspense fallback={<p role="status">Loading clans and tournaments…</p>}>
        <Competition />
      </Suspense>
    </Page>
  );
}
async function Competition() {
  const [clans, events] = await Promise.all([
    read<ClanBoard>(
      "/v1/public/clans/leaderboard?period=season&metric=xp&limit=20",
    ),
    read<{ tournaments: Tournament[] }>("/v1/public/tournaments"),
  ]);
  return (
    <>
      {" "}
      <h2 id="clans">Clan standings</h2>
      <p>Top 20 clans by season XP</p>
      {!Array.isArray(clans?.entries) || !clans ? (
        <Unavailable href="/community#clans" />
      ) : clans.entries.length ? (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Clan</th>
                <th>Season XP</th>
                <th>Members</th>
              </tr>
            </thead>
            <tbody>
              {clans.entries.map((c) => (
                <tr key={c.clanId}>
                  <td>{c.rank}</td>
                  <td>
                    {validId(c.clanId) ? (
                      <Link className="gold" href={"/clans/" + c.clanId}>
                        [{c.tag}] {c.name}
                      </Link>
                    ) : (
                      c.name
                    )}
                  </td>
                  <td>{fmt(c.score)}</td>
                  <td>{c.members}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="notice">No clans have posted a score this season.</p>
      )}
      <h2>Tournaments</h2>
      {!events?.tournaments ? (
        <Unavailable href="/community" />
      ) : events.tournaments.length ? (
        <div className="cards">
          {events.tournaments.map((t, i) => (
            <article key={i}>
              <span className="tag">{t.status}</span>
              <h3>{t.name}</h3>
              <p>
                {t.entrants.length} of {t.capacity} teams
              </p>
              <p>{t.entrants.map((e) => e.name).join(" · ")}</p>
            </article>
          ))}
        </div>
      ) : (
        <p>No tournaments listed. Check Discord for announcements.</p>
      )}
    </>
  );
}
