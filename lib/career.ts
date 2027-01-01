export type Cosmetic = {
  id: string;
  name: string;
  description: string;
  slot: string;
  price: number;
  rarity: string;
  accent: string;
  unlockRequirement: string;
  requiredPrestige: number;
  basePrice: number;
  discountPercent: number;
  collection: string;
};
export type ArmoryData = {
  profile: {
    name: string;
    salvage: number;
    ownedItemIds: string[];
    equippedBanner: string;
    equippedBorder: string;
    equippedEmblem: string;
    equippedWeapon: string;
    equippedArmor: string;
    equippedElimination: string;
  };
  catalog: Cosmetic[];
};
export type Purchase = {
  sequence: number;
  occurredAt: number;
  kind: string;
  itemId: string;
  salvageDelta: number;
};
export type PlayerClan = {
  id: string;
  name: string;
  tag: string;
  yourRole: string;
  joinPolicy: string;
  requestPending: boolean;
  members: {
    userId: string;
    name: string;
    role: string;
    contribution: number;
  }[];
  requests: { userId: string; name: string }[];
};
export type Home = {
  clan: PlayerClan | null;
  invitations: { clanId: string; name: string; tag: string }[];
};
export type Championship = {
  id: string;
  name: string;
  status: string;
  capacity: number;
  ownerUserId: string;
  entrants: { name: string; clanId: string; tag: string; roster: string[] }[];
  rounds: {
    id: string;
    round: number;
    clanA: string;
    clanB: string;
    winnerClanId: string;
    status: string;
  }[];
  winnerClanId: string;
};
export type Ranked = {
  enabled: boolean;
  paused: boolean;
  state: string;
  placementsRemaining: number;
  rating: number;
  map: string;
  seasonId: string;
  region: string;
};
export type DuelRow = {
  rank: number;
  name: string;
  rankName: string;
  rating: number;
  rankedMatches: number;
  level: number;
  isYou: boolean;
};
export type Receipt = {
  won: boolean;
  draw: boolean;
  completedAt: number;
  mode: string;
  objectiveCaptures: number;
  objectiveTicks: number;
  placement: number;
  endReason: string;
  eligible: boolean;
  reason: string;
  ratingBefore: number;
  ratingAfter: number;
  ranked: boolean;
  xp: number;
  salvage: number;
  bonusXp: number;
  bonusSalvage: number;
  weapons: {
    name: string;
    shotsFired: number;
    shotsHit: number;
    kills: number;
  }[];
  opponents: { actorId: number; kills: number; deaths: number }[];
  bountyChanges: {
    name: string;
    before: number;
    after: number;
    target: number;
  }[];
};
