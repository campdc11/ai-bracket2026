import { GameResult, Results } from "./scoring";

const ESPN_URL =
  "https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard?groups=100&limit=100";

interface ESPNCompetitor {
  team: { displayName: string; seed?: string };
  winner?: boolean;
  score?: string;
}

interface ESPNEvent {
  id: string;
  name: string;
  status: { type: { completed: boolean; name: string } };
  competitions: Array<{
    competitors: ESPNCompetitor[];
    notes?: Array<{ headline?: string }>;
  }>;
}

interface ESPNScoreboard {
  events: ESPNEvent[];
}

function seedFromNote(notes?: Array<{ headline?: string }>): number | undefined {
  // Notes sometimes include "1st Round" etc — seed comes from team data
  return undefined;
}

export async function fetchESPNResults(): Promise<GameResult[]> {
  const res = await fetch(ESPN_URL, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`ESPN fetch failed: ${res.status}`);
  const data: ESPNScoreboard = await res.json();

  const results: GameResult[] = [];

  for (const event of data.events ?? []) {
    const competition = event.competitions?.[0];
    if (!competition) continue;
    if (!event.status.type.completed) continue;

    const competitors = competition.competitors;
    if (competitors.length !== 2) continue;

    const winner = competitors.find((c) => c.winner);
    const loser = competitors.find((c) => !c.winner);
    if (!winner || !loser) continue;

    const winnerSeed = parseInt(winner.team.seed ?? "0") || 0;
    const loserSeed = parseInt(loser.team.seed ?? "0") || 0;
    const upset = winnerSeed > loserSeed && loserSeed > 0;

    // Use ESPN event ID as gameId for now — admin can remap
    results.push({
      gameId: `espn-${event.id}`,
      round: inferRound(event.name),
      winner: winner.team.displayName,
      winnerSeed,
      loserSeed,
      upset,
    });
  }

  return results;
}

function inferRound(name: string): number {
  const n = name.toLowerCase();
  if (n.includes("first round") || n.includes("round of 64")) return 1;
  if (n.includes("second round") || n.includes("round of 32")) return 2;
  if (n.includes("sweet")) return 3;
  if (n.includes("elite")) return 4;
  if (n.includes("final four") || n.includes("semifinal")) return 5;
  if (n.includes("championship") || n.includes("national")) return 6;
  return 1;
}
