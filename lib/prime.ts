// Server-side client for ProjectPrime.Online. Only anonymous public data may use a shared cache.
export const origin = "https://51.161.113.128/anchorage86";
export const fmt = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 2 });
export const date = (time: number) =>
  new Date(time * 1000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
export const validId = (s: string) => /^[A-Za-z0-9_-]{24}$/.test(s);
export async function read<T>(path: string, ttl = 0): Promise<T | null> {
  try {
    const request = () =>
      fetch(origin + path, {
        ...(ttl
          ? { next: { revalidate: ttl } }
          : { cache: "no-store" as const }),
        redirect: "error",
        signal: AbortSignal.timeout(4200),
      });
    // Retry transient transport failures once. Respect rate limits and private records.
    const response = await request().catch(() => request());
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}
export type Night = {
  startsAt: number;
  endsAt: number;
  open: boolean;
  playlist: { name: string; description: string };
};
export type Season = {
  current: { name: string; startsAt: number; endsAt: number };
};
export type Entry = {
  rank: number;
  name: string;
  userId: string;
  clanTag: string;
  matches: number;
  value: number;
  stars: number;
};
export type Board = {
  total: number;
  entries: Entry[];
  minimumMatches: number;
  minimumShots: number;
};
export const categories = {
  competitive: "Competitive rating",
  hunter: "Hunter mastery",
  weapon: "Weapon mastery",
  wins: "Victories",
  kills: "Eliminations",
  accuracy: "Accuracy",
  "win-rate": "Win rate",
  bounties: "Bounties",
  prestige: "Prestige",
  nightmare: "Nightmare",
};
export const periods = {
  season: "This season",
  week: "This week",
  lifetime: "All time",
};
export type Stats = {
  matches: number;
  wins: number;
  kills: number;
  deaths: number;
  headshots: number;
  assists: number;
  damage: number;
  shotsHit: number;
  shotsFired: number;
  secondsPlayed: number;
  bounties: number;
};
export type Mastery = {
  id: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  wins: number;
  secondsPlayed: number;
  name: string;
  level: number;
  kills: number;
};
export type Profile = {
  name: string;
  title: string;
  rankName: string;
  level: number;
  prestige: number;
  stars: number;
  stats: Stats;
  hunters: Mastery[];
  weapons: Mastery[];
  achievements: { name: string; unlocked: boolean }[];
};
export type ClanBoard = {
  entries: {
    rank: number;
    clanId: string;
    name: string;
    tag: string;
    score: number;
    members: number;
    level: number;
  }[];
  total: number;
};
export type Tournament = {
  name: string;
  status: string;
  capacity: number;
  entrants: { name: string }[];
};
export const getNight = () => read<Night>("/v1/play-night", 60);
export const getSeason = () => read<Season>("/v1/public/seasons", 300);

export type Progression = {
  recentRewards?: { matchId: string; won: boolean; draw: boolean }[];
  profile: import("./career").ArmoryData["profile"] & {
    level: number;
    prestige: number;
    xpIntoLevel: number;
    xpForNextLevel: number;
    lifetimeXp: number;
    matches: number;
    wins: number;
    rankName: string;
  };
  catalog: import("./career").Cosmetic[];
};
export type Career = {
  stats: Stats;
  hunters: Mastery[];
  weapons: Mastery[];
  bounties: {
    description: string;
    rewardSalvage: number;
    rewardXp: number;
    name: string;
    progress: number;
    target: number;
    completed: boolean;
  }[];
  achievements: { name: string; unlocked: boolean }[];
};
export type History = {
  total: number;
  entries: {
    eligible: boolean;
    duration: number;
    objectiveCaptures: number;
    objectiveTicks: number;
    ratingChange: number;
    ranked: boolean;
    matchId: string;
    hunterId: string;
    score: number;
    placement: number;
    damage: number;
    headshots: number;
    medals: string[];
    personalRecords: string[];
    map: string;
    mode: string;
    won: boolean;
    draw: boolean;
    completedAt: number;
    kills: number;
    deaths: number;
    xp: number;
    salvage: number;
  }[];
};
