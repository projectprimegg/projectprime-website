import { Player } from "@/components/Theatre";
import { Hub } from "@/components/Hub";
import { cookies } from "next/headers";
import { Page } from "@/components/Frame";
import { Screens } from "@/components/Gallery";
import { projectPrimeVideos } from "@/lib/videos";
export const metadata = { title: "Theatre" };
export default async function Theatre() {
  return (
    <Page
      label="Theatre"
      title="Watch the action"
      description="Watch a clip, review a local recording or find a replay in the cloud."
    >
      <Hub current="/media" />
      <Player signedIn={(await cookies()).has("__Host-prime-web")} />
      <h2>In the arena</h2>
      <Screens />
      <h2>Watch live in the game</h2>
      <p>
        Open Play → Browse Lobbies. Pick a live match and choose Watch. If a
        room is full, Queue lets you spectate until a seat opens.
      </p>
      <h2>Community archive</h2>
      <p>Earlier Project Prime gameplay and montages on YouTube.</p>
      <div className="cards">
        {projectPrimeVideos.map((v, i) => (
          <a
            key={v.id}
            className="archive-link"
            href={v.url}
            target="_blank"
            rel="noreferrer"
          >
            {
              [
                "Hade · Montage",
                "Luigi 63 · PC matches",
                "Avium · Montage",
                "The Truth vs Avium",
                "The Truth vs Kikere · Pro Core",
                "The Truth vs Kikere · Harvester",
              ][i]
            }{" "}
            ↗
          </a>
        ))}
      </div>
    </Page>
  );
}
