"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const menus = [
  [
    ["License", "/license"],
    ["Armory", "/armory"],
    ["History", "/license#history"],
    ["Career", "/license#career"],
  ],
  [
    ["Standings", "/leaderboards"],
    ["Ranked", "/ranked"],
    ["Clans", "/clans"],
    ["Tournaments", "/tournaments"],
  ],
  [
    ["Forge", "/forge"],
    ["Theatre", "/media"],
    ["Arenas", "/maps"],
  ],
];
export function Hub({ current }: { current: string }) {
  const links =
    current === "/community"
      ? menus[1]
      : menus.find((group) => group.some(([, path]) => path === current));
  return links ? (
    <nav aria-label="Player tools" className="utility">
      {links.map(([name, path]) => (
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
  ) : null;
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
