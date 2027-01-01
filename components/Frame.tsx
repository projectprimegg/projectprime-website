import { ServiceStatus } from "./ServiceStatus";
import Link from "next/link";
import {
  date,
  getNight,
  getSeason,
  type Mastery,
  type Stats,
} from "@/lib/prime";
export function Page({
  label,
  title,
  description,
  children,
}: {
  label: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="wrap page">
      <div className="kicker">{label}</div>
      <h1>{title}</h1>
      {description && <p className="intro">{description}</p>}
      {children}
    </main>
  );
}
export function Unavailable({ href }: { href: string }) {
  return (
    <p className="notice" role="status">
      Couldn’t load this from the game service.{" "}
      <a className="gold" href={href}>
        Try again ↗
      </a>
    </p>
  );
}
export function Numbers({ items }: { items: Record<string, number | string> }) {
  return (
    <dl className="numbers">
      {Object.entries(items).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v.toLocaleString("en-US")}</dd>
        </div>
      ))}
    </dl>
  );
}
export function StatsBlock({
  stats,
  mastery,
}: {
  stats: Stats;
  mastery: Mastery[];
}) {
  return (
    <>
      <Numbers
        items={{
          Matches: stats.matches,
          Wins: stats.wins,
          Kills: stats.kills,
          Deaths: stats.deaths,
          Assists: stats.assists,
          Headshots: stats.headshots,"K/D":stats.deaths?(stats.kills/stats.deaths).toFixed(2):"—","Win rate":stats.matches?Math.round(stats.wins*100/stats.matches)+"%":"—",Accuracy:stats.shotsFired?(100*stats.shotsHit/stats.shotsFired).toFixed(1)+"%":"—",Damage:stats.damage??"—","Hours played":stats.secondsPlayed?(stats.secondsPlayed/3600).toFixed(1):"—", Bounties:stats.bounties??"—",
        }}
      />
      {mastery.some((x) => x.level || x.kills) && (
        <>
          <h2>Mastery</h2>
          <div className="cards">
            {mastery
              .filter((x) => x.level || x.kills)
              .sort((a, b) => b.level - a.level || b.kills - a.kills)
              .slice(0, 6)
              .map((x) => (
                <article key={x.name}>
                  <h3>{x.name}</h3>Level {x.level} · {x.kills} kills
                </article>
              ))}
          </div>
        </>
      )}
    </>
  );
}
export async function Events() {
  const [night, season] = await Promise.all([getNight(), getSeason()]);
  return (
    <div className="events">
      <article>
        <ServiceStatus />
        <h3>{season?.current?.name || "Season standings"}</h3>
        {season?.current && (
          <p>Season ends {date(season.current.endsAt)} UTC</p>
        )}
        <Link href="/leaderboards" className="gold">
          View standings →
        </Link>
      </article>
      <article>
        <div className="kicker">Play Night</div>
        {night?.playlist ? (
          <>
            <h3>{night.playlist.name}</h3>
            <p>
              {new Date(night.startsAt * 1000).toLocaleString("en-GB", {
                weekday: "short",
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "UTC",
              })}{" "}
              – {new Date(night.endsAt * 1000).toISOString().slice(11, 16)} UTC
            </p>
            <p>{night.playlist.description}</p>
          </>
        ) : (
          <p>Schedule unavailable. Check Play Night in the game.</p>
        )}
      </article>
    </div>
  );
}
