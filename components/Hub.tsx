"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
export function Hub({ current }: { current: string }) {
  return (
    <nav aria-label="Player tools" className="utility">
      {[
        ["License", "/license"],
        ["Armory", "/armory"],
        ["Ranked", "/ranked"],
        ["Standings", "/leaderboards"],
        ["Clans", "/clans"],
        ["Tournaments", "/tournaments"],
        ["Forge", "/forge"],
        ["Replays", "/media"],
      ].map(([name, path]) => (
        <Link
          key={path}
          href={path}
          aria-current={current === path ? "page" : undefined}
          prefetch={false}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
export function SignIn() {
  const path = usePathname();
  return (
    <p className="notice">
      <Link href={"/license?next=" + encodeURIComponent(path)} className="gold">
        Sign in with your Hunter License →
      </Link>
    </p>
  );
}
