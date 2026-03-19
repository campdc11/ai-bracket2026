import { NextRequest, NextResponse } from "next/server";
import { getResults, saveResults } from "@/lib/data";
import { GameResult } from "@/lib/scoring";

export async function GET() {
  return NextResponse.json(getResults());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const results = getResults();

  const game: GameResult = {
    gameId: body.gameId,
    round: Number(body.round),
    winner: body.winner,
    winnerSeed: Number(body.winnerSeed) || 0,
    loserSeed: Number(body.loserSeed) || 0,
    upset: body.winnerSeed > body.loserSeed && body.loserSeed > 0,
  };

  const idx = results.games.findIndex((g) => g.gameId === game.gameId);
  if (idx >= 0) {
    results.games[idx] = game;
  } else {
    results.games.push(game);
  }

  results.lastUpdated = new Date().toISOString();
  saveResults(results);

  return NextResponse.json({ ok: true, game });
}
