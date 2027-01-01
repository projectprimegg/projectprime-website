import { Showcase } from "@/components/Showcase";
import Link from "next/link";
import { Page } from "@/components/Frame";
import { Screens } from "@/components/Gallery";
import { modes, rules, arenas, supports } from "@/lib/arenas";
export const metadata = { title: "Game" };
export default function Game() {
  return (
    <Page
      label="The game"
      title="Choose your fight"
      description="Switch between first-person combat and your Hunter’s alternate form. Learn the routes in Practice, then bring a friend or find a match online."
    >
      <div className="links">
        <a href="#showcase">Hunter roster &amp; weapons ↓</a>
      </div>
      <Showcase />
      <h2>In the arena</h2>
      <Screens />
      <h2>Start playing</h2>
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
      <h2>Multiplayer modes</h2>
      <div className="cards">
        {modes.map((m) => (
          <article key={m}>
            <h3>{m}</h3>
            <p>{rules[m]}</p>
            <Link className="gold" href={"/maps?mode=" + encodeURIComponent(m)}>
              {arenas.filter((n) => supports(n, m)).length} arenas →
            </Link>
          </article>
        ))}
      </div>
      <h2>Make it yours</h2>
      <p>
        Customize your Hunter and equipment in Hunters. In Settings → Video,
        choose Performance, Competitive, Enhanced or Ultra. Try a night match
        with Arena lighting or enable reduced motion in Accessibility.
      </p>
    </Page>
  );
}
