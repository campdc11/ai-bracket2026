import { getAllPicks, getResults } from "@/lib/data";
import { computeScores } from "@/lib/scoring";
import Leaderboard from "@/components/Leaderboard";

export const dynamic = "force-dynamic";

export default function Home() {
  const allPicks = getAllPicks();
  const results = getResults();
  const scores = computeScores(allPicks, results);
  scores.sort((a, b) => b.total - a.total);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 3, color: "var(--text)" }}>
          Leaderboard
        </div>
        {results.lastUpdated && (
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "var(--muted)", marginTop: 4, letterSpacing: 1 }}>
            Last updated: {new Date(results.lastUpdated).toLocaleString()}
          </div>
        )}
      </div>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
        <Leaderboard scores={scores} />
      </div>
    </div>
  );
}
