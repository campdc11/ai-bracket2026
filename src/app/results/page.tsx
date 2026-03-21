import { getTeams, getResults } from "@/lib/data";
import { GameResult } from "@/lib/scoring";
import { Team, Region } from "@/lib/bracket";

export const dynamic = "force-dynamic";

const SEED_PAIRS: [number, number][] = [
  [1, 16], [8, 9], [5, 12], [4, 13],
  [6, 11], [3, 14], [7, 10], [2, 15],
];

const REGION_COLORS: Record<string, string> = {
  East: "#6366f1",
  West: "#f97316",
  South: "#ec4899",
  Midwest: "#10b981",
};

const ROUND_LABELS = ["R1", "R2", "S16", "E8"];

const COL_W = 110;
const CONN_W = 20;
const TEAM_H = 24;
const GAME_H = 48;
const UNIT = GAME_H;
const TOTAL_H = 8 * UNIT;
const REGION_W = 4 * COL_W + 3 * CONN_W;

function gameTopPos(r: number, i: number) {
  return i * UNIT * Math.pow(2, r) + (UNIT * (Math.pow(2, r) - 1)) / 2;
}
function roundLeftPos(r: number) { return r * (COL_W + CONN_W); }
function roundLeftPosMirrored(r: number) { return REGION_W - (r + 1) * COL_W - r * CONN_W; }

interface Slot {
  team: string;
  seed: number | null;
  won: boolean | null; // true=won, false=lost, null=not played
  upset: boolean;
}

interface DisplayGame {
  gameId: string;
  top: Slot;
  bot: Slot;
}

function buildDisplayGames(
  region: Region,
  teams: Team[],
  resultMap: Map<string, GameResult>
): DisplayGame[][] {
  const regionKey = region.toLowerCase();
  const bySeeds = new Map<number, Team>();
  for (const t of teams.filter(t => t.region === region)) bySeeds.set(t.seed, t);

  // R1
  const r1: DisplayGame[] = SEED_PAIRS.map(([s1, s2]) => {
    const gameId = `${regionKey}-${s1}-${s2}`;
    const result = resultMap.get(gameId);
    const t1 = bySeeds.get(s1)?.name ?? `Seed ${s1}`;
    const t2 = bySeeds.get(s2)?.name ?? `Seed ${s2}`;
    return {
      gameId,
      top: { team: t1, seed: s1, won: result ? result.winner === t1 : null, upset: result?.upset && result.winner === t1 ? true : false },
      bot: { team: t2, seed: s2, won: result ? result.winner === t2 : null, upset: result?.upset && result.winner === t2 ? true : false },
    };
  });

  function advancer(game: DisplayGame): string {
    if (game.top.won === true) return game.top.team;
    if (game.bot.won === true) return game.bot.team;
    return "TBD";
  }

  function makeGame(gameId: string, topSrc: DisplayGame, botSrc: DisplayGame): DisplayGame {
    const topTeam = advancer(topSrc);
    const botTeam = advancer(botSrc);
    const result = resultMap.get(gameId);
    return {
      gameId,
      top: { team: topTeam, seed: null, won: result ? result.winner === topTeam : null, upset: result?.upset && result.winner === topTeam ? true : false },
      bot: { team: botTeam, seed: null, won: result ? result.winner === botTeam : null, upset: result?.upset && result.winner === botTeam ? true : false },
    };
  }

  const r2 = [
    makeGame(`${regionKey}-r2-1`, r1[0], r1[1]),
    makeGame(`${regionKey}-r2-2`, r1[2], r1[3]),
    makeGame(`${regionKey}-r2-3`, r1[4], r1[5]),
    makeGame(`${regionKey}-r2-4`, r1[6], r1[7]),
  ];

  const r3 = [
    makeGame(`${regionKey}-r3-1`, r2[0], r2[1]),
    makeGame(`${regionKey}-r3-2`, r2[2], r2[3]),
  ];

  const r4 = [makeGame(`${regionKey}-r4-1`, r3[0], r3[1])];

  return [r1, r2, r3, r4];
}

function slotStyle(slot: Slot): React.CSSProperties {
  if (slot.team === "TBD") {
    return { background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--muted)" };
  }
  if (slot.won === true) {
    return slot.upset
      ? { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.5)", color: "#fbbf24" }
      : { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.4)", color: "#fff" };
  }
  if (slot.won === false) {
    return { background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.25)", color: "#6b7280", textDecoration: "line-through" };
  }
  return { background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" };
}

function TeamSlot({ slot, showSeed }: { slot: Slot; showSeed: boolean }) {
  return (
    <div style={{
      ...slotStyle(slot),
      borderRadius: 4,
      display: "flex",
      alignItems: "center",
      gap: 6,
      padding: "4px 8px",
      height: TEAM_H,
      overflow: "hidden",
      boxSizing: "border-box",
    }} title={slot.team}>
      {showSeed && slot.seed !== null && (
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#6b7280", minWidth: 14, textAlign: "right", flexShrink: 0 }}>
          {slot.seed}
        </span>
      )}
      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {slot.team}
      </span>
      {slot.upset && slot.won === true && (
        <span style={{ fontSize: 10, flexShrink: 0 }}>🔥</span>
      )}
    </div>
  );
}

function RegionBracket({ region, teams, resultMap, mirrored = false }: {
  region: Region;
  teams: Team[];
  resultMap: Map<string, GameResult>;
  mirrored?: boolean;
}) {
  const games = buildDisplayGames(region, teams, resultMap);
  const labels = mirrored ? [...ROUND_LABELS].reverse() : ROUND_LABELS;
  const getLeft = mirrored ? roundLeftPosMirrored : roundLeftPos;

  const totalGames = games.flat().length;
  const playedGames = games.flat().filter(g => resultMap.has(g.gameId)).length;

  return (
    <div style={{ width: "100%", background: "var(--surface)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 20px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: REGION_COLORS[region], boxShadow: `0 0 8px ${REGION_COLORS[region]}`, flexShrink: 0 }} />
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 3, color: "var(--text)", flex: 1 }}>
          {region} Region
        </span>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: playedGames === totalGames ? "#10b981" : "var(--muted)", letterSpacing: 1 }}>
          {playedGames}/{totalGames} games
        </span>
      </div>

      <div style={{ padding: "14px 14px 18px", overflowX: "auto" }}>
        {/* Round labels */}
        <div style={{ display: "flex", height: 18, marginBottom: 4 }}>
          {labels.map((label, r) => (
            <div key={r} style={{ width: COL_W, marginLeft: r > 0 ? CONN_W : 0, textAlign: "center", fontFamily: "'DM Mono', monospace", fontSize: 10, color: "var(--muted)", letterSpacing: 2, textTransform: "uppercase" }}>
              {label}
            </div>
          ))}
        </div>

        {/* Bracket body */}
        <div style={{ position: "relative", width: REGION_W, height: TOTAL_H }}>
          {/* Connector lines SVG */}
          <svg style={{ position: "absolute", top: 0, left: 0, overflow: "visible", pointerEvents: "none" }} width={REGION_W} height={TOTAL_H}>
            {Array.from({ length: games.length - 1 }, (_, r) => {
              const gamesInNext = Math.pow(2, games.length - 1 - r - 1);
              return Array.from({ length: gamesInNext }, (_, i) => {
                const topCY = gameTopPos(r, i * 2) + GAME_H / 2;
                const botCY = gameTopPos(r, i * 2 + 1) + GAME_H / 2;
                const midY = (topCY + botCY) / 2;
                let x1: number, mid: number, x2: number;
                if (mirrored) {
                  x1 = roundLeftPosMirrored(r);
                  x2 = roundLeftPosMirrored(r + 1) + COL_W;
                  mid = (x1 + x2) / 2;
                } else {
                  x1 = roundLeftPos(r) + COL_W;
                  mid = roundLeftPos(r) + COL_W + CONN_W / 2;
                  x2 = roundLeftPos(r + 1);
                }
                return [
                  <line key={`h1-${r}-${i}`} x1={x1} y1={topCY} x2={mid} y2={topCY} stroke="#2a2f3d" strokeWidth={1} />,
                  <line key={`h2-${r}-${i}`} x1={x1} y1={botCY} x2={mid} y2={botCY} stroke="#2a2f3d" strokeWidth={1} />,
                  <line key={`v-${r}-${i}`} x1={mid} y1={topCY} x2={mid} y2={botCY} stroke="#2a2f3d" strokeWidth={1} />,
                  <line key={`hm-${r}-${i}`} x1={mid} y1={midY} x2={x2} y2={midY} stroke="#2a2f3d" strokeWidth={1} />,
                ];
              });
            })}
          </svg>

          {games.map((roundGames, r) =>
            roundGames.map((game, i) => (
              <div key={game.gameId} style={{ position: "absolute", top: gameTopPos(r, i), left: getLeft(r), width: COL_W, display: "flex", flexDirection: "column", gap: 1 }}>
                <TeamSlot slot={game.top} showSeed={r === 0} />
                <TeamSlot slot={game.bot} showSeed={r === 0} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function FinalFourSection({ teams, resultMap }: { teams: Team[]; resultMap: Map<string, GameResult> }) {
  const regionGames = (["East", "West", "South", "Midwest"] as Region[]).reduce((acc, region) => {
    const games = buildDisplayGames(region, teams, resultMap);
    const e8 = games[3][0];
    acc[region] = e8.top.won === true ? e8.top.team : e8.bot.won === true ? e8.bot.team : "TBD";
    return acc;
  }, {} as Record<string, string>);

  function ffSlot(gameId: string, team: string): Slot {
    const result = resultMap.get(gameId);
    return {
      team,
      seed: null,
      won: result ? result.winner === team : null,
      upset: false,
    };
  }

  const ff1Result = resultMap.get("ff-1");
  const ff2Result = resultMap.get("ff-2");
  const champResult = resultMap.get("championship");

  const ff1Winner = ff1Result?.winner ?? "TBD";
  const ff2Winner = ff2Result?.winner ?? "TBD";

  return (
    <div style={{ marginTop: 32 }}>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, letterSpacing: 4, color: "var(--gold)", textAlign: "center", marginBottom: 20 }}>
        🏀 Final Four &amp; Championship
      </div>
      <div style={{ background: "linear-gradient(135deg, var(--surface) 0%, #1a1f2e 100%)", border: "1px solid var(--border)", borderRadius: 12, padding: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
        {/* FF Semi 1 */}
        <div>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, letterSpacing: 2, color: "var(--muted)", marginBottom: 12, borderBottom: "1px solid var(--border)", paddingBottom: 8 }}>
            Semifinal 1 · East vs West
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 1, width: COL_W }}>
            <TeamSlot slot={ffSlot("ff-1", regionGames.East)} showSeed={false} />
            <TeamSlot slot={ffSlot("ff-1", regionGames.West)} showSeed={false} />
          </div>
          {ff1Result && (
            <div style={{ marginTop: 8, fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#10b981" }}>✓ {ff1Winner} advances</div>
          )}
        </div>

        {/* FF Semi 2 */}
        <div>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, letterSpacing: 2, color: "var(--muted)", marginBottom: 12, borderBottom: "1px solid var(--border)", paddingBottom: 8 }}>
            Semifinal 2 · South vs Midwest
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 1, width: COL_W }}>
            <TeamSlot slot={ffSlot("ff-2", regionGames.South)} showSeed={false} />
            <TeamSlot slot={ffSlot("ff-2", regionGames.Midwest)} showSeed={false} />
          </div>
          {ff2Result && (
            <div style={{ marginTop: 8, fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#10b981" }}>✓ {ff2Winner} advances</div>
          )}
        </div>

        {/* Championship */}
        <div style={{
          gridColumn: "1/-1",
          background: "linear-gradient(135deg, rgba(245,158,11,0.1), rgba(249,115,22,0.05))",
          border: `2px solid ${champResult ? "#10b981" : "var(--gold)"}`,
          borderRadius: 10,
          padding: 28,
          textAlign: "center",
        }}>
          <div style={{ fontSize: 36, marginBottom: 6 }}>🏆</div>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 14, letterSpacing: 4, color: "var(--gold)", marginBottom: 10 }}>
            2026 NCAA National Champion
          </div>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 52, lineHeight: 1, color: "#fff", letterSpacing: 2 }}>
            {champResult?.winner ?? "TBD"}
          </div>
          {!champResult && (
            <div style={{ marginTop: 10, fontFamily: "'DM Mono', monospace", fontSize: 11, color: "var(--muted)" }}>
              {ff1Winner} vs {ff2Winner}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const teams = getTeams();
  const results = getResults();
  const resultMap = new Map<string, GameResult>();
  for (const g of results.games) resultMap.set(g.gameId, g);

  const totalGames = 63;
  const played = results.games.length;

  return (
    <div>
      <div style={{ marginBottom: 24, display: "flex", alignItems: "flex-end", gap: 16 }}>
        <div>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 3, color: "var(--text)" }}>
            Results Bracket
          </div>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "var(--muted)", marginTop: 4, letterSpacing: 1 }}>
            Actual game results · Use to verify data entry
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, color: played === totalGames ? "#10b981" : "var(--gold)" }}>
            {played}/{totalGames}
          </div>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "var(--muted)", letterSpacing: 1 }}>games entered</div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        {[
          { bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.4)", label: "Winner", color: "#fff" },
          { bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.5)", label: "Upset winner 🔥", color: "#fbbf24" },
          { bg: "rgba(239,68,68,0.06)", border: "rgba(239,68,68,0.25)", label: "Eliminated", color: "#6b7280" },
          { bg: "var(--surface2)", border: "var(--border)", label: "Not yet played", color: "var(--text)" },
        ].map(({ bg, border, label, color }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "'DM Mono', monospace", fontSize: 11 }}>
            <div style={{ width: 28, height: 16, borderRadius: 3, background: bg, border: `1px solid ${border}` }} />
            <span style={{ color }}>{label}</span>
          </div>
        ))}
      </div>

      {/* 2x2 region grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {(["East", "West", "South", "Midwest"] as Region[]).map(region => (
          <RegionBracket
            key={region}
            region={region}
            teams={teams}
            resultMap={resultMap}
            mirrored={region === "West" || region === "Midwest"}
          />
        ))}
      </div>

      <FinalFourSection teams={teams} resultMap={resultMap} />
    </div>
  );
}
