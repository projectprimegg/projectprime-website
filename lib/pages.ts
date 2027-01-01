import type { Metadata } from "next";
export const site = "https://projectprime.gg";
export const pages = {
  "/": [
    "Project Prime",
    "Play Project Prime on Windows. Discover the Hunters, classic and cooperative modes, current game releases and community events.",
    "horizon",
  ],
  "/game": [
    "Game",
    "Explore seven interactive Hunter models and their arm cannons, compare game modes and find compatible arenas.",
    "play-29",
  ],
  "/maps": [
    "Arena browser",
    "Filter native, Prime and Echoes arenas by collection, team variant and supported game mode.",
    "ice-hive",
  ],
  "/download": [
    "Download",
    "Download the verified Windows launcher and follow the Project Prime installation and update guide.",
    "horizon",
  ],
  "/news": [
    "News",
    "Read the current Project Prime preview release notes and check the next Play Night.",
    "magma-core",
  ],
  "/leaderboards": [
    "Leaderboards",
    "Explore verified Hunter standings by season, week, weapon, victories, accuracy and mastery.",
    "play-30",
  ],
  "/tournaments": [
    "Tournaments",
    "Follow Project Prime clan championships, registration and round-by-round results.",
    "play-29",
  ],
  "/community": [
    "Community",
    "Meet players on Discord, find your local Play Night time and follow clan standings.",
    "play-33",
  ],
  "/media": [
    "Theatre",
    "Watch gameplay, open a local replay timeline or explore your Project Prime replay library.",
    "play-30",
  ],
  "/forge": [
    "Arena Forge",
    "Share editable Project Prime arenas and prefabs through the in-game community library.",
    "ice-hive",
  ],
} as const;
export function metadataFor(path: keyof typeof pages): Metadata {
  const [title, description, image] = pages[path];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      siteName: "Project Prime",
      type: "website",
      url: path,
      description,
      images: ["/art/" + image + ".webp"],
    },
  };
}
