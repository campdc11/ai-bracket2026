import { AIPicks, Pick } from "./bracket";

export interface GameResult {
  gameId: string;
  round: number;
  winner: string;
  winnerSeed: number;
  loserSeed: number;
  upset: boolean;
}

export interface Results {
  lastUpdated: string | null;
  games: GameResult[];
}

export const ROUND_POINTS: Record<number, number> = {
  1: 1,
  2: 2,
  3: 4,
  4: 8,
  5: 16,
  6: 32,
};

export function scorePickAgainstResult(pick: Pick, result: GameResult): number {
  if (pick.winner !== result.winner) return 0;
  const base = ROUND_POINTS[result.round] ?? 0;
  const upsetBonus = result.upset ? result.winnerSeed : 0;
  return base + upsetBonus;
}

export interface ScoreBreakdown {
  ai: string;
  total: number;
  byRound: Record<number, number>;
  correct: number;
}

export function computeScores(allPicks: AIPicks[], results: Results): ScoreBreakdown[] {
  const resultMap = new Map<string, GameResult>();
  for (const r of results.games) {
    resultMap.set(r.gameId, r);
  }

  return allPicks.map((aiPicks) => {
    const byRound: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    let total = 0;
    let correct = 0;

    for (const pick of aiPicks.picks) {
      const result = resultMap.get(pick.gameId);
      if (!result) continue;
      const pts = scorePickAgainstResult(pick, result);
      if (pts > 0) {
        correct++;
        total += pts;
        byRound[result.round] = (byRound[result.round] ?? 0) + pts;
      }
    }

    return { ai: aiPicks.ai, total, byRound, correct };
  });
}
