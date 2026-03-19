import { getAllPicks, getResults } from "@/lib/data";
import { AIPicks } from "@/lib/bracket";
import { GameResult } from "@/lib/scoring";

export const dynamic = "force-dynamic";

const AI_DISPLAY: Record<string, string> = {
  claude: "Claude",
  chatgpt: "ChatGPT",
  gemini: "Gemini",
  grok: "Grok",
  llama: "Meta",
  deepseek: "DeepSeek",
  perplexity: "Perplexity",
  qwen: "Qwen",
};

const REGION_COLORS: Record<string, string> = {
  East: "#6366f1",
  West: "#f97316",
  South: "#ec4899",
  Midwest: "#10b981",
};

function pickWinner(picks: AIPicks, gameId: string): string {
  return picks.picks.find((p) => p.gameId === gameId)?.winner ?? "TBD";
}

function ResultDot({ gameId, winner, resultMap }: {
  gameId: string;
  winner: string;
  resultMap: Map<string, GameResult>;
}) {
  const result = resultMap.get(gameId);
  if (!result) return null;
  const correct = result.winner === winner;
  return (
    <span style={{
      display: "inline-block",
      width: 7,
      height: 7,
      borderRadius: "50%",
      background: correct ? "#10b981" : "#ef4444",
      marginLeft: 5,
      verticalAlign: "middle",
      flexShrink: 0,
    }} />
  );
}

function TeamPill({ label, team, gameId, resultMap, accent }: {
  label: string;
  team: string;
  gameId: string;
  resultMap: Map<string, GameResult>;
  accent?: string;
}) {
  const result = resultMap.get(gameId);
  const correct = result ? result.winner === team : null;
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "5px 10px",
      borderRadius: 5,
      background: correct === true
        ? "rgba(16,185,129,0.08)"
        : correct === false
        ? "rgba(239,68,68,0.08)"
        : "var(--surface2)",
      border: `1px solid ${correct === true ? "rgba(16,185,129,0.3)" : correct === false ? "rgba(239,68,68,0.3)" : "var(--border)"}`,
    }}>
      <span style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 9,
        color: accent ?? "var(--muted)",
        letterSpacing: 1,
        textTransform: "uppercase",
        minWidth: 44,
        flexShrink: 0,
      }}>
        {label}
      </span>
      <span style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 13,
        fontWeight: 500,
        color: correct === false ? "#fca5a5" : "var(--text)",
        textDecoration: correct === false ? "line-through" : "none",
        flex: 1,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }}>
        {team}
      </span>
      <ResultDot gameId={gameId} winner={team} resultMap={resultMap} />
    </div>
  );
}

function AICard({ picks, resultMap }: { picks: AIPicks; resultMap: Map<string, GameResult> }) {
  const ai = picks.ai;
  const displayName = AI_DISPLAY[ai] ?? ai;

  const eastChamp  = pickWinner(picks, "east-r4-1");
  const westChamp  = pickWinner(picks, "west-r4-1");
  const southChamp = pickWinner(picks, "south-r4-1");
  const midwestChamp = pickWinner(picks, "midwest-r4-1");
  const ff1Pick    = pickWinner(picks, "ff-1");
  const ff2Pick    = pickWinner(picks, "ff-2");
  const champion   = pickWinner(picks, "championship");

  const champResult = resultMap.get("championship");
  const champCorrect = champResult ? champResult.winner === champion : null;

  return (
    <div style={{
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: 12,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        background: "var(--surface2)",
        borderBottom: "1px solid var(--border)",
        padding: "12px 16px",
      }}>
        <div style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 20,
          letterSpacing: 3,
          color: "var(--accent)",
        }}>
          {displayName}
        </div>
      </div>

      <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
        {/* Final Four */}
        <div>
          <div style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 9,
            letterSpacing: 3,
            color: "var(--muted)",
            textTransform: "uppercase",
            marginBottom: 6,
          }}>
            Final Four
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <TeamPill label="East"    team={eastChamp}    gameId="east-r4-1"    resultMap={resultMap} accent={REGION_COLORS.East} />
            <TeamPill label="West"    team={westChamp}    gameId="west-r4-1"    resultMap={resultMap} accent={REGION_COLORS.West} />
            <TeamPill label="South"   team={southChamp}   gameId="south-r4-1"   resultMap={resultMap} accent={REGION_COLORS.South} />
            <TeamPill label="Midwest" team={midwestChamp} gameId="midwest-r4-1" resultMap={resultMap} accent={REGION_COLORS.Midwest} />
          </div>
        </div>

        {/* Championship game */}
        <div>
          <div style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 9,
            letterSpacing: 3,
            color: "var(--muted)",
            textTransform: "uppercase",
            marginBottom: 6,
          }}>
            Championship
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <TeamPill label="ff-1" team={ff1Pick} gameId="ff-1" resultMap={resultMap} />
            <TeamPill label="ff-2" team={ff2Pick} gameId="ff-2" resultMap={resultMap} />
          </div>
        </div>

        {/* Champion */}
        <div style={{
          marginTop: "auto",
          background: champCorrect === true
            ? "rgba(16,185,129,0.08)"
            : champCorrect === false
            ? "rgba(239,68,68,0.08)"
            : "linear-gradient(135deg, rgba(245,158,11,0.08), rgba(249,115,22,0.05))",
          border: `1px solid ${champCorrect === true ? "rgba(16,185,129,0.4)" : champCorrect === false ? "rgba(239,68,68,0.4)" : "var(--gold)"}`,
          borderRadius: 8,
          padding: "10px 14px",
          textAlign: "center",
        }}>
          <div style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 9,
            letterSpacing: 3,
            color: "var(--gold)",
            textTransform: "uppercase",
            marginBottom: 4,
          }}>
            🏆 Champion
          </div>
          <div style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 26,
            letterSpacing: 2,
            color: champCorrect === false ? "#fca5a5" : "#fff",
            textDecoration: champCorrect === false ? "line-through" : "none",
            lineHeight: 1.1,
          }}>
            {champion}
          </div>
          {champResult && (
            <div style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 10,
              color: champCorrect ? "#10b981" : "#ef4444",
              marginTop: 4,
            }}>
              {champCorrect ? "✓ correct" : `✗ actual: ${champResult.winner}`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ComparePage() {
  const allPicks = getAllPicks();
  const results = getResults();
  const resultMap = new Map<string, GameResult>();
  for (const g of results.games) resultMap.set(g.gameId, g);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 3, color: "var(--text)" }}>
          Final Four Picks
        </div>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "var(--muted)", marginTop: 4, letterSpacing: 1 }}>
          Head-to-head comparison · All 8 AIs
        </div>
      </div>

      {allPicks.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 0", color: "var(--muted)", fontFamily: "'DM Mono', monospace", fontSize: 13 }}>
          No picks submitted yet.
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 20,
        }}>
          {allPicks.map((picks) => (
            <AICard key={picks.ai} picks={picks} resultMap={resultMap} />
          ))}
        </div>
      )}
    </div>
  );
}
