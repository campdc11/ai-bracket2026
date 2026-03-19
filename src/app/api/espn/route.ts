import { NextResponse } from "next/server";
import { fetchESPNResults } from "@/lib/espn";
import { getResults, saveResults } from "@/lib/data";

export async function GET() {
  try {
    const espnGames = await fetchESPNResults();
    return NextResponse.json({ games: espnGames });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST() {
  try {
    const espnGames = await fetchESPNResults();
    const results = getResults();

    for (const game of espnGames) {
      const idx = results.games.findIndex((g) => g.gameId === game.gameId);
      if (idx >= 0) {
        results.games[idx] = game;
      } else {
        results.games.push(game);
      }
    }

    results.lastUpdated = new Date().toISOString();
    saveResults(results);

    return NextResponse.json({ ok: true, synced: espnGames.length });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
