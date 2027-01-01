import Link from "next/link";
import { ArenaBrowser } from "@/components/Gallery";
import { Page } from "@/components/Frame";
export const metadata = { title: "Arenas" };
export default async function Arenas({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  return (
    <Page
      label="Arena browser"
      title="Native arenas"
      description="Choose a mode to find a compatible arena. Open a capture to see all supported modes."
    >
      <div className="links">
        <Link href="/forge">Browse & publish in Forge →</Link><a href="#forge">Custom arenas & Forge ↓</a>
        <Link href="/maps/archive">Legacy map library →</Link>
      </div>
      <ArenaBrowser key={mode} initial={mode} />
      <h2 id="forge">Custom arenas</h2>
      <div className="cards">
        <article>
          <h3>Import an arena</h3>
          <p>
            On desktop, open Settings → Game files → Custom arenas → Import
            arena. Choose a compiled .ppearena, a .pk3 or .zip bundle, a .bsp or
            .map level, or a .json recipe.
          </p>
        </article>
        <article>
          <h3>Host a match</h3>
          <p>
            Choose the installed arena in Practice or Host. Joining players
            receive the matching version from the host and the game verifies it
            automatically.
          </p>
        </article>
        <article>
          <h3>Arena Forge</h3>
          <p>
            Open Settings → Game files → Arena Forge → Build arena. Start from
            Relay Court, test in Practice and leave the room before publishing
            through Community.
          </p>
        </article>
      </div>
    </Page>
  );
}
