"use client";

import { AIPicks, Team, Region } from "@/lib/bracket";
import { GameResult, Results } from "@/lib/scoring";
import Link from "next/link";

// Layout constants
const TEAM_H = 22;
const GAME_H = 45;
const UNIT = GAME_H;
const TOTAL_H = 8 * UNIT; // 360px
const COL_W = 96;
const CONN_W = 20;
const REGION_W = 4 * COL_W + 3 * CONN_W; // 444px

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

const ALL_AIS = ["claude", "chatgpt", "gemini", "grok", "llama", "deepseek", "perplexity", "qwen"];

const ROUND_LABELS_LTR = ["R1", "R2", "S16", "E8"];
const ROUND_LABELS_RTL = ["E8", "S16", "R2", "R1"];

const REGION_COLORS: Record<string, string> = {
  East: "#6366f1",
  West: "#f97316",
  Midwest: "#10b981",
  South: "#ec4899",
};

function gameTopPos(r: number, i: number): number {
  return i * UNIT * Math.pow(2, r) + (UNIT * (Math.pow(2, r) - 1)) / 2;
}

function roundLeftPos(r: number): number {
  return r * (COL_W + CONN_W);
}

// For mirrored regions (West, Midwest): E8 on left, R1 on right
function roundLeftPosMirrored(r: number): number {
  return REGION_W - (r + 1) * COL_W - r * CONN_W;
}

interface BracketGame {
  gameId: string;
  round: number;
  topTeam: string;
  topSeed: number | null;
  bottomTeam: string;
  bottomSeed: number | null;
  aiPick: string | null;
}

function buildGames(
  region: Region,
  teams: Team[],
  pickMap: Map<string, string>
): BracketGame[][] {
  const regionKey = region.toLowerCase();
  const regionTeams = teams.filter((t) => t.region === region);
  const bySeeds = new Map<number, Team>();
  for (const t of regionTeams) bySeeds.set(t.seed, t);

  // R1: 8 games
  const r1: BracketGame[] = SEED_PAIRS.map(([s1, s2]) => {
    const gameId = `${regionKey}-${s1}-${s2}`;
    return {
      gameId,
      round: 1,
      topTeam: bySeeds.get(s1)?.name ?? `Seed ${s1}`,
      topSeed: s1,
      bottomTeam: bySeeds.get(s2)?.name ?? `Seed ${s2}`,
      bottomSeed: s2,
      aiPick: pickMap.get(gameId) ?? null,
    };
  });

  // R2: 4 games
  const r2: BracketGame[] = Array.from({ length: 4 }, (_, i) => {
    const gameId = `${regionKey}-r2-${i + 1}`;
    const topTeam = r1[i * 2].aiPick ?? "TBD";
    const bottomTeam = r1[i * 2 + 1].aiPick ?? "TBD";
    return {
      gameId,
      round: 2,
      topTeam,
      topSeed: null,
      bottomTeam,
      bottomSeed: null,
      aiPick: pickMap.get(gameId) ?? null,
    };
  });

  // R3 (Sweet 16): 2 games
  const r3: BracketGame[] = Array.from({ length: 2 }, (_, i) => {
    const gameId = `${regionKey}-r3-${i + 1}`;
    const topTeam = r2[i * 2].aiPick ?? "TBD";
    const bottomTeam = r2[i * 2 + 1].aiPick ?? "TBD";
    return {
      gameId,
      round: 3,
      topTeam,
      topSeed: null,
      bottomTeam,
      bottomSeed: null,
      aiPick: pickMap.get(gameId) ?? null,
    };
  });

  // R4 (Elite 8): 1 game
  const r4: BracketGame[] = [
    {
      gameId: `${regionKey}-r4-1`,
      round: 4,
      topTeam: r3[0].aiPick ?? "TBD",
      topSeed: null,
      bottomTeam: r3[1].aiPick ?? "TBD",
      bottomSeed: null,
      aiPick: pickMap.get(`${regionKey}-r4-1`) ?? null,
    },
  ];

  return [r1, r2, r3, r4];
}

type TeamSlotStatus = "pick-pending" | "pick-correct" | "pick-wrong" | "other" | "empty";

function getSlotStatus(
  teamName: string,
  gameId: string,
  aiPick: string | null,
  resultMap: Map<string, GameResult>
): TeamSlotStatus {
  if (!aiPick) return "empty";
  const result = resultMap.get(gameId);
  const isPicked = teamName === aiPick;
  if (!isPicked) return "other";
  if (!result) return "pick-pending";
  return result.winner === aiPick ? "pick-correct" : "pick-wrong";
}

function slotStyle(status: TeamSlotStatus): React.CSSProperties {
  switch (status) {
    case "pick-pending":
      return { background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.35)", color: "#93c5fd" };
    case "pick-correct":
      return { background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.3)", color: "#fff" };
    case "pick-wrong":
      return { background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.4)", color: "#fca5a5", textDecoration: "line-through" };
    case "other":
    case "empty":
    default:
      return { background: "#1c2029", border: "1px solid #2a2f3d", color: "#6b7280" };
  }
}

function TeamSlot({
  name,
  seed,
  status,
  height,
}: {
  name: string;
  seed: number | null;
  status: TeamSlotStatus;
  height: number;
}) {
  return (
    <div
      style={{
        ...slotStyle(status),
        borderRadius: 4,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        padding: "7px 10px",
        height,
        overflow: "hidden",
        boxSizing: "border-box",
        userSelect: "none",
      }}
      title={name}
    >
      {seed !== null && (
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#6b7280", minWidth: 16, textAlign: "right", flexShrink: 0 }}>
          {seed}
        </span>
      )}
      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {name}
      </span>
    </div>
  );
}

function ConnectorLines({ roundCount, mirrored }: { roundCount: number; mirrored: boolean }) {
  const lines: React.ReactElement[] = [];

  for (let r = 0; r < roundCount - 1; r++) {
    const gamesInNext = Math.pow(2, roundCount - 1 - r - 1);
    for (let i = 0; i < gamesInNext; i++) {
      const topIdx = 2 * i;
      const botIdx = 2 * i + 1;
      const topCY = gameTopPos(r, topIdx) + GAME_H / 2;
      const botCY = gameTopPos(r, botIdx) + GAME_H / 2;
      const midY = (topCY + botCY) / 2;

      let x1: number, connMidX: number, x2: number;
      if (mirrored) {
        // Lines point left: from left edge of round r toward right edge of round r+1
        x1 = roundLeftPosMirrored(r);
        x2 = roundLeftPosMirrored(r + 1) + COL_W;
        connMidX = (x1 + x2) / 2;
      } else {
        x1 = roundLeftPos(r) + COL_W;
        connMidX = roundLeftPos(r) + COL_W + CONN_W / 2;
        x2 = roundLeftPos(r + 1);
      }

      lines.push(
        <line key={`h1-${r}-${i}`} x1={x1} y1={topCY} x2={connMidX} y2={topCY} stroke="#2a2f3d" strokeWidth={1} />,
        <line key={`h2-${r}-${i}`} x1={x1} y1={botCY} x2={connMidX} y2={botCY} stroke="#2a2f3d" strokeWidth={1} />,
        <line key={`v-${r}-${i}`} x1={connMidX} y1={topCY} x2={connMidX} y2={botCY} stroke="#2a2f3d" strokeWidth={1} />,
        <line key={`hm-${r}-${i}`} x1={connMidX} y1={midY} x2={x2} y2={midY} stroke="#2a2f3d" strokeWidth={1} />
      );
    }
  }

  return (
    <svg
      className="absolute top-0 left-0 pointer-events-none"
      width={REGION_W}
      height={TOTAL_H}
      style={{ overflow: "visible" }}
    >
      {lines}
    </svg>
  );
}

function RegionBracket({
  region,
  games,
  resultMap,
  mirrored = false,
}: {
  region: Region;
  games: BracketGame[][];
  resultMap: Map<string, GameResult>;
  mirrored?: boolean;
}) {
  const LABEL_H = 20;
  const labels = mirrored ? ROUND_LABELS_RTL : ROUND_LABELS_LTR;
  const getLeft = mirrored ? roundLeftPosMirrored : roundLeftPos;

  // Build set of teams eliminated by known results across all rounds
  const eliminated = new Set<string>();
  for (const roundGames of games) {
    for (const game of roundGames) {
      const result = resultMap.get(game.gameId);
      if (result) {
        if (game.topTeam !== result.winner) eliminated.add(game.topTeam);
        if (game.bottomTeam !== result.winner) eliminated.add(game.bottomTeam);
      }
    }
  }

  function slotStatus(team: string, game: BracketGame, r: number): TeamSlotStatus {
    if (r > 0 && eliminated.has(team)) return "pick-wrong";
    return getSlotStatus(team, game.gameId, game.aiPick, resultMap);
  }

  return (
    <div style={{
      width: "100%",
      background: "var(--surface)",
      borderRadius: 12,
      border: "1px solid var(--border)",
      overflow: "hidden",
    }}>
      {/* Region header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 20px",
        borderBottom: "1px solid #2a2f3d",
      }}>
        <div style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: REGION_COLORS[region],
          boxShadow: `0 0 8px ${REGION_COLORS[region]}`,
          flexShrink: 0,
        }} />
        <span style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 22,
          letterSpacing: 3,
          color: "var(--text)",
        }}>
          {region} Region
        </span>
      </div>

      <div style={{ padding: "16px 16px 20px", background: "var(--surface)", overflowX: "auto" }}>
        {/* Round labels */}
        <div style={{ display: "flex", height: LABEL_H, marginBottom: 4 }}>
          {labels.map((label, r) => (
            <div
              key={r}
              style={{
                width: COL_W,
                marginLeft: r > 0 ? CONN_W : 0,
                textAlign: "center",
                fontFamily: "'DM Mono', monospace",
                fontSize: 10,
                color: "#6b7280",
                letterSpacing: 3,
                textTransform: "uppercase",
              }}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Bracket body */}
        <div className="relative" style={{ width: REGION_W, height: TOTAL_H }}>
          <ConnectorLines roundCount={games.length} mirrored={mirrored} />

          {games.map((roundGames, r) =>
            roundGames.map((game, i) => {
              const top = gameTopPos(r, i);
              const left = getLeft(r);
              const topStatus = slotStatus(game.topTeam, game, r);
              const botStatus = slotStatus(game.bottomTeam, game, r);

              return (
                <div
                  key={game.gameId}
                  className="absolute flex flex-col"
                  style={{ top, left, width: COL_W, gap: 1 }}
                >
                  <TeamSlot name={game.topTeam} seed={r === 0 ? game.topSeed : null} status={topStatus} height={TEAM_H} />
                  <TeamSlot name={game.bottomTeam} seed={r === 0 ? game.bottomSeed : null} status={botStatus} height={TEAM_H} />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function FinalFourSection({
  eastPick,
  westPick,
  southPick,
  midwestPick,
  ffPickMap,
  resultMap,
}: {
  eastPick: string | null;
  westPick: string | null;
  southPick: string | null;
  midwestPick: string | null;
  ffPickMap: Map<string, string>;
  resultMap: Map<string, GameResult>;
}) {
  const ff1TopTeam = eastPick ?? "TBD";
  const ff1BotTeam = westPick ?? "TBD";
  const ff2TopTeam = southPick ?? "TBD";
  const ff2BotTeam = midwestPick ?? "TBD";

  const ff1Pick = ffPickMap.get("ff-1") ?? null;
  const ff2Pick = ffPickMap.get("ff-2") ?? null;
  const champPick = ffPickMap.get("championship") ?? null;

  const champTop = ff1Pick ?? "TBD";
  const champBot = ff2Pick ?? "TBD";

  const champResult = resultMap.get("championship");
  const champIsCorrect = !!(champPick && champResult && champResult.winner === champPick);

  // Teams eliminated by known E8/FF results
  const ffEliminated = new Set<string>();
  for (const [gameId, teams] of [
    ["ff-1", [ff1TopTeam, ff1BotTeam]],
    ["ff-2", [ff2TopTeam, ff2BotTeam]],
  ] as [string, string[]][]) {
    const result = resultMap.get(gameId);
    if (result) {
      teams.forEach(t => { if (t !== result.winner) ffEliminated.add(t); });
    }
  }

  function ffStatus(team: string, gameId: string, pick: string | null): TeamSlotStatus {
    if (ffEliminated.has(team)) return "pick-wrong";
    return getSlotStatus(team, gameId, pick, resultMap);
  }

  const ff1TopStatus = ffStatus(ff1TopTeam, "ff-1", ff1Pick);
  const ff1BotStatus = ffStatus(ff1BotTeam, "ff-1", ff1Pick);
  const ff2TopStatus = ffStatus(ff2TopTeam, "ff-2", ff2Pick);
  const ff2BotStatus = ffStatus(ff2BotTeam, "ff-2", ff2Pick);

  return (
    <div style={{ marginTop: 40 }}>
      {/* Title */}
      <div style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: 28,
        letterSpacing: 4,
        color: "var(--gold)",
        textAlign: "center",
        marginBottom: 24,
      }}>
        🏀 Final Four &amp; Championship
      </div>

      {/* Two FF semis + championship box in a grid */}
      <div style={{
        background: "linear-gradient(135deg, var(--surface) 0%, #1a1f2e 100%)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: 30,
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 40,
      }}>
        {/* FF Semi 1 (East vs West) */}
        <div>
          <div style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 18,
            letterSpacing: 2,
            color: "var(--muted)",
            marginBottom: 16,
            borderBottom: "1px solid var(--border)",
            paddingBottom: 10,
          }}>
            Semifinal 1 · East vs West
          </div>
          <div style={{ display: "flex", flexDirection: "column", width: COL_W, gap: 1 }}>
            <TeamSlot name={ff1TopTeam} seed={null} status={ff1TopStatus} height={TEAM_H} />
            <TeamSlot name={ff1BotTeam} seed={null} status={ff1BotStatus} height={TEAM_H} />
          </div>
        </div>

        {/* FF Semi 2 (South vs Midwest) */}
        <div>
          <div style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 18,
            letterSpacing: 2,
            color: "var(--muted)",
            marginBottom: 16,
            borderBottom: "1px solid var(--border)",
            paddingBottom: 10,
          }}>
            Semifinal 2 · South vs Midwest
          </div>
          <div style={{ display: "flex", flexDirection: "column", width: COL_W, gap: 1 }}>
            <TeamSlot name={ff2TopTeam} seed={null} status={ff2TopStatus} height={TEAM_H} />
            <TeamSlot name={ff2BotTeam} seed={null} status={ff2BotStatus} height={TEAM_H} />
          </div>
        </div>

        {/* Championship box — spans both columns */}
        <div style={{
          gridColumn: "1/-1",
          background: "linear-gradient(135deg, rgba(245,158,11,0.1), rgba(249,115,22,0.05))",
          border: "2px solid var(--gold)",
          borderRadius: 10,
          padding: 30,
          textAlign: "center",
          boxShadow: "0 0 40px rgba(245,158,11,0.1)",
        }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🏆</div>
          <div style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 16,
            letterSpacing: 4,
            color: "var(--gold)",
            marginBottom: 12,
          }}>
            2026 NCAA National Champion
          </div>
          {/* champion name */}
          <div style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 60,
            lineHeight: 1,
            color: "#fff",
            letterSpacing: 2,
          }}>
            {champPick ?? "TBD"}
          </div>
          {/* Championship matchup */}
          <div style={{
            marginTop: 16,
            fontFamily: "'DM Mono', monospace",
            fontSize: 12,
            color: "var(--muted)",
          }}>
            {champTop} vs {champBot} · Championship Game
          </div>
          {/* correct/wrong indicator */}
          {champResult && (
            <div style={{
              marginTop: 8,
              fontFamily: "'DM Mono', monospace",
              fontSize: 12,
              color: champIsCorrect ? "#10b981" : "#ef4444",
            }}>
              {champIsCorrect ? "✓ CORRECT PICK" : `✗ ACTUAL: ${champResult.winner}`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BracketView({
  ai,
  picks,
  results,
  teams,
}: {
  ai: string;
  picks: AIPicks | null;
  results: Results;
  teams: Team[];
}) {
  const resultMap = new Map<string, GameResult>();
  for (const g of results.games) {
    resultMap.set(g.gameId, g);
  }

  const pickMap = new Map<string, string>();
  for (const p of picks?.picks ?? []) {
    pickMap.set(p.gameId, p.winner);
  }

  const correct =
    picks?.picks.filter((p) => {
      const r = resultMap.get(p.gameId);
      return r && r.winner === p.winner;
    }).length ?? 0;

  const total =
    picks?.picks.reduce((sum, p) => {
      const r = resultMap.get(p.gameId);
      if (!r || r.winner !== p.winner) return sum;
      const base = [0, 1, 2, 4, 8, 16, 32][r.round] ?? 0;
      const bonus = r.upset ? r.winnerSeed : 0;
      return sum + base + bonus;
    }, 0) ?? 0;

  const regions: Region[] = ["East", "West", "South", "Midwest"];
  const regionGames: Record<string, BracketGame[][]> = {};
  for (const region of regions) {
    regionGames[region] = buildGames(region, teams, pickMap);
  }

  // Elite 8 winners (AI picks) for Final Four
  const getElite8Pick = (region: Region) => {
    const r4 = regionGames[region][3];
    return r4[0].aiPick ?? null;
  };

  return (
    <div style={{ background: "var(--bg)" }}>
      {/* Navigation */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
        {ALL_AIS.map((a) => (
          <Link
            key={a}
            href={`/bracket/${a}`}
            style={
              a === ai
                ? {
                    background: "#f97316",
                    color: "#000",
                    border: "1px solid #f97316",
                    fontFamily: "'DM Mono', monospace",
                    padding: "4px 12px",
                    borderRadius: 4,
                    fontSize: 14,
                    fontWeight: 500,
                    textDecoration: "none",
                  }
                : {
                    background: "transparent",
                    color: "#6b7280",
                    border: "1px solid #2a2f3d",
                    fontFamily: "'DM Mono', monospace",
                    padding: "4px 12px",
                    borderRadius: 4,
                    fontSize: 14,
                    fontWeight: 500,
                    textDecoration: "none",
                  }
            }
          >
            {AI_DISPLAY[a] ?? a}
          </Link>
        ))}
      </div>

      {!picks ? (
        <div style={{ textAlign: "center", padding: "64px 0", color: "#6b7280" }}>
          No picks found for {AI_DISPLAY[ai] ?? ai}.{" "}
          <Link href="/admin" style={{ textDecoration: "underline", color: "#f97316" }}>
            Import picks
          </Link>
        </div>
      ) : (
        <>
          {/* Score summary */}
          <div style={{
            display: "flex",
            gap: 24,
            marginBottom: 24,
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "16px 24px",
          }}>
            <div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, color: "var(--gold)" }}>{total}</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "var(--muted)", letterSpacing: 2, textTransform: "uppercase" }}>Total Points</div>
            </div>
            <div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, color: "var(--gold)" }}>{correct}</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "var(--muted)", letterSpacing: 2, textTransform: "uppercase" }}>Correct Picks</div>
            </div>
            <div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, color: "var(--gold)" }}>{picks.picks.length}</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "var(--muted)", letterSpacing: 2, textTransform: "uppercase" }}>Total Picks</div>
            </div>
          </div>

          {/* Legend */}
          <div style={{ display: "flex", gap: 20, marginBottom: 24, flexWrap: "wrap" }}>
            {[
              { color: "rgba(59,130,246,0.35)", bg: "rgba(59,130,246,0.08)", label: "AI Pick (pending)", textColor: "#93c5fd" },
              { color: "rgba(16,185,129,0.3)", bg: "rgba(16,185,129,0.08)", label: "Correct", textColor: "#fff" },
              { color: "rgba(239,68,68,0.4)", bg: "rgba(239,68,68,0.08)", label: "Wrong", textColor: "#fca5a5" },
              { color: "#2a2f3d", bg: "#1c2029", label: "Other team", textColor: "#6b7280" },
            ].map(({ color, bg, label, textColor }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#6b7280" }}>
                <div style={{ width: 28, height: 16, borderRadius: 3, background: bg, border: `1px solid ${color}` }} />
                <span style={{ color: textColor }}>{label}</span>
              </div>
            ))}
          </div>

          {/* 2×2 region grid */}
          <div style={{ background: "var(--bg)" }}>
            <div
              style={{
                display: "grid",
                gap: 24,
                gridTemplateColumns: "1fr 1fr",
              }}
            >
              {(["East", "West", "South", "Midwest"] as Region[]).map((region) => (
                <RegionBracket
                  key={region}
                  region={region}
                  games={regionGames[region]}
                  resultMap={resultMap}
                  mirrored={region === "West" || region === "Midwest"}
                />
              ))}
            </div>
          </div>

          {/* Final Four + Championship */}
          <FinalFourSection
            eastPick={getElite8Pick("East")}
            westPick={getElite8Pick("West")}
            southPick={getElite8Pick("South")}
            midwestPick={getElite8Pick("Midwest")}
            ffPickMap={pickMap}
            resultMap={resultMap}
          />
        </>
      )}
    </div>
  );
}
