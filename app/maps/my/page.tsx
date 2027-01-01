import Link from "next/link";
import { MapCreatorDashboard } from "@/components/maps/MapCreatorDashboard";

export const metadata = { title: "My Community Maps" };

export default function MyMapsPage() {
  return (
    <main className="page-shell maps-library">
      <p className="notice">
        Legacy map service · .ppmap downloads and creator accounts are separate
        from the current game.{" "}
        <Link className="gold" href="/maps#forge">
          Current arena formats →
        </Link>
      </p>
      <section className="page-hero maps-hero">
        <span className="eyebrow">CREATOR DASHBOARD</span>
        <h1>My Maps.</h1>
        <p>
          Publish new maps, inspect immutable revision history, or choose which
          version players discover in-game.
        </p>
        <Link className="text-link" href="/maps/archive">
          ← Map Library
        </Link>
      </section>
      <MapCreatorDashboard />
    </main>
  );
}
