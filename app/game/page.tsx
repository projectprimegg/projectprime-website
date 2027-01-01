import { metadataFor } from "@/lib/pages";
export const metadata = metadataFor("/game");
import {
  available,
  cooperative,
  extra,
  roster,
  poolOf,
  protocol,
} from "@/lib/discovery";
import { Showcase } from "@/components/Showcase";
import Link from "next/link";
import { Page } from "@/components/Frame";
import { Screens } from "@/components/Gallery";
import { modes, rules, arenas } from "@/lib/arenas";
export default async function Game({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  await searchParams;
  return (
    <Page
      label="The game"
      title="Choose your fight"
      description="Switch between first-person combat and your Hunter’s alternate form. Learn the routes in Practice, then bring a friend or find a match online."
    >
      <div className="links">
        <a href="#modes">Explore game modes ↓</a>
        <a href="#start">How to play ↓</a>
      </div>
      <Showcase />
      <h2>In the arena</h2>
      <Screens />
      <h2 id="start">Start playing</h2>
      <div className="cards">
        <article>
          <h3>Online</h3>
          <p>
            Quick Play finds a casual match. Browse Lobbies lets you join, host
            or watch. Bring a party of two to four into a shared search.
          </p>
          <Link className="gold" href="/community">
            Find players →
          </Link>
        </article>
        <article>
          <h3>Practice</h3>
          <p>
            Learn a map alone or add bots. Try Combat Hall first, then adjust
            the difficulty and match rules.
          </p>
          <Link className="gold" href="/maps">
            Explore arenas →
          </Link>
        </article>
        <article>
          <h3>Adventure</h3>
          <p>
            On Windows, choose Play → Local Play → Adventure. Pick a save slot
            to start the offline campaign. Return to your ship to save.
          </p>
          <Link className="gold" href="/download">
            Get started →
          </Link>
        </article>
      </div>
      <h2 id="modes">7 classic modes</h2>
      <p>
        Native arena counts use the protocol {protocol} release catalog. Arena
        and team selection can change the available modes.
      </p>
      <div className="cards">
        {modes.map((m) => (
          <article key={m}>
            <h3>{m}</h3>
            <p>{rules[m]}</p>
            <Link className="gold" href={"/maps?mode=" + encodeURIComponent(m)}>
              {arenas.filter((n) => available(n, m)).length} arenas →
            </Link>
          </article>
        ))}
      </div>
      {(
        [
          ["Cooperative missions", cooperative],
          ["Additional modes", extra],
        ] as const
      ).map(([heading, list]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <div className="cards">
            {Object.entries(list).map(([name, desc]) => (
              <article key={name}>
                <h3>{name}</h3>
                <p>{desc}</p>
                <Link
                  className="gold"
                  href={"/maps?mode=" + encodeURIComponent(name)}
                >
                  {
                    roster.filter(
                      (n) => poolOf(n) === "Native" && available(n, name),
                    ).length
                  }{" "}
                  native arenas →
                </Link>
              </article>
            ))}
          </div>
        </section>
      ))}
      <p>
        Open Practice or Host and select a compatible arena. Installed Prime and
        Echoes arenas are available in non-ranked play. Featured playlists and
        Ranked Duel use their own rules.
      </p>
      <h2>Make it yours</h2>
      <p>
        Customize your Hunter and equipment in Hunters. In Settings → Video,
        choose Performance, Competitive, Enhanced or Ultra. Try a night match
        with Arena lighting or enable reduced motion in Accessibility.
      </p>
    </Page>
  );
}
