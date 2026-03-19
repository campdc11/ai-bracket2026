export type Region = "East" | "South" | "Midwest" | "West";

export interface Team {
  id: string;
  name: string;
  seed: number;
  region: Region;
}

export interface Game {
  gameId: string;
  round: number;
  region?: Region | "FinalFour" | "Championship";
  team1?: string;
  team2?: string;
  winner?: string;
  winnerSeed?: number;
  loserSeed?: number;
  upset?: boolean;
}

export interface Pick {
  round: number;
  gameId: string;
  winner: string;
}

export interface AIPicks {
  ai: string;
  submittedAt: string;
  picks: Pick[];
}

// Round names
export const ROUND_NAMES: Record<number, string> = {
  1: "Round of 64",
  2: "Round of 32",
  3: "Sweet 16",
  4: "Elite 8",
  5: "Final Four",
  6: "Championship",
};

// Seeds paired in each region for round 1
const SEED_PAIRS: [number, number][] = [
  [1, 16],
  [8, 9],
  [5, 12],
  [4, 13],
  [6, 11],
  [3, 14],
  [7, 10],
  [2, 15],
];

export function getRegionGameId(region: string, seed1: number, seed2: number): string {
  const r = region.toLowerCase().replace(/\s+/g, "-");
  return `${r}-${seed1}-${seed2}`;
}

export function generateBracketGameIds(): Game[] {
  const regions: Region[] = ["East", "South", "Midwest", "West"];
  const games: Game[] = [];

  // Round 1 - 8 games per region
  for (const region of regions) {
    for (const [s1, s2] of SEED_PAIRS) {
      games.push({
        gameId: getRegionGameId(region, s1, s2),
        round: 1,
        region,
      });
    }
  }

  // Rounds 2-4 within regions
  for (const region of regions) {
    const r = region.toLowerCase().replace(/\s+/g, "-");
    // Round 2: 4 games
    for (let i = 1; i <= 4; i++) {
      games.push({ gameId: `${r}-r2-${i}`, round: 2, region });
    }
    // Round 3 (Sweet 16): 2 games
    for (let i = 1; i <= 2; i++) {
      games.push({ gameId: `${r}-r3-${i}`, round: 3, region });
    }
    // Round 4 (Elite 8): 1 game
    games.push({ gameId: `${r}-r4-1`, round: 4, region });
  }

  // Final Four: 2 games
  games.push({ gameId: "ff-1", round: 5, region: "FinalFour" });
  games.push({ gameId: "ff-2", round: 5, region: "FinalFour" });

  // Championship
  games.push({ gameId: "championship", round: 6, region: "Championship" });

  return games;
}

export function getAllGameIds(): string[] {
  return generateBracketGameIds().map((g) => g.gameId);
}

// Get round 1 game ID for a team by seed/region
export function getRound1GameId(region: string, seed: number): string {
  const pair = SEED_PAIRS.find(([s1, s2]) => s1 === seed || s2 === seed);
  if (!pair) return "";
  return getRegionGameId(region, pair[0], pair[1]);
}
