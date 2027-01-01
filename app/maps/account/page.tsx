import Link from "next/link";
import { MapAccountPanel } from "@/components/maps/MapAccount";
import { AuthReturnNotice } from "@/components/license/AuthReturnNotice";

export const metadata = { title: "Map Creator Access" };

export default function AccountPage() {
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
        <span className="eyebrow">LEGACY ACCOUNT</span>
        <h1>Creator access.</h1>
        <p>
          Publish without registering, or sign in with your legacy map account
          to keep map ownership across devices.
        </p>
        <Link className="text-link" href="/maps/archive">
          ← Map Library
        </Link>
      </section>
      <AuthReturnNotice />
      <MapAccountPanel />
    </main>
  );
}
