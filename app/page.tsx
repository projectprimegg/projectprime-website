import Link from "next/link";
import { Hero, Screens } from "@/components/Gallery";
import { Events } from "@/components/Frame";
import { art } from "@/lib/arenas";
export const revalidate = 60;
export default function Home() {
  return (
    <main>
      <Hero />
      <section className="wrap content">
        <div className="kicker">In-game captures</div>
        <div className="row">
          <h2>Inside the arena</h2>
          <Link className="gold" href="/game#showcase">
            Meet the Hunters →
          </Link>
        </div>
        <Screens />
      </section>
      <section className="wrap">
        <Events />
      </section>
      <section className="wrap content">
        <div className="kicker">Arena browser</div>
        <div className="row">
          <h2>Native arenas</h2>
          <Link className="gold" href="/maps">
            Explore all 26 →
          </Link>
        </div>
        <div className="grid">
          {["Capture", "Bounty", "Nodes"].map((m, i) => (
            <Link className="tile" key={m} href={"/maps?mode=" + m}>
              <img
                src={art(["Sic Transit", "Alinos Gateway", "Sanctorus"][i])}
                alt=""
                loading="lazy"
              />
              <b>{m}</b>
              <span className="arrow">↗</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
