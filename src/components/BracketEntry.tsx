"use client";

import { useState, useEffect, useMemo, useCallback } from "react";

// Maps each R2+ game to its two feeder game IDs
const BRACKET_TREE: Record<string, [string, string]> = {
  // East
  "east-r2-1": ["east-1-16", "east-8-9"],
  "east-r2-2": ["east-5-12", "east-4-13"],
  "east-r2-3": ["east-6-11", "east-3-14"],
  "east-r2-4": ["east-7-10", "east-2-15"],
  "east-r3-1": ["east-r2-1", "east-r2-2"],
  "east-r3-2": ["east-r2-3", "east-r2-4"],
  "east-r4-1": ["east-r3-1", "east-r3-2"],
  // West
  "west-r2-1": ["west-1-16", "west-8-9"],
  "west-r2-2": ["west-5-12", "west-4-13"],
  "west-r2-3": ["west-6-11", "west-3-14"],
  "west-r2-4": ["west-7-10", "west-2-15"],
  "west-r3-1": ["west-r2-1", "west-r2-2"],
  "west-r3-2": ["west-r2-3", "west-r2-4"],
  "west-r4-1": ["west-r3-1", "west-r3-2"],
  // South
  "south-r2-1": ["south-1-16", "south-8-9"],
  "south-r2-2": ["south-5-12", "south-4-13"],
  "south-r2-3": ["south-6-11", "south-3-14"],
  "south-r2-4": ["south-7-10", "south-2-15"],
  "south-r3-1": ["south-r2-1", "south-r2-2"],
  "south-r3-2": ["south-r2-3", "south-r2-4"],
  "south-r4-1": ["south-r3-1", "south-r3-2"],
  // Midwest
  "midwest-r2-1": ["midwest-1-16", "midwest-8-9"],
  "midwest-r2-2": ["midwest-5-12", "midwest-4-13"],
  "midwest-r2-3": ["midwest-6-11", "midwest-3-14"],
  "midwest-r2-4": ["midwest-7-10", "midwest-2-15"],
  "midwest-r3-1": ["midwest-r2-1", "midwest-r2-2"],
  "midwest-r3-2": ["midwest-r2-3", "midwest-r2-4"],
  "midwest-r4-1": ["midwest-r3-1", "midwest-r3-2"],
  // Final Four
  "ff-1": ["east-r4-1", "west-r4-1"],
  "ff-2": ["south-r4-1", "midwest-r4-1"],
  // Championship
  "championship": ["ff-1", "ff-2"],
};

const ROUND_NAMES: Record<number, string> = {
  2: "Round of 32",
  3: "Sweet 16",
  4: "Elite 8",
  5: "Final Four",
  6: "Championship",
};

const REGION_ORDER = ["east", "west", "south", "midwest"];

function getRound(gameId: string): number {
  if (gameId === "championship") return 6;
  if (gameId.startsWith("ff-")) return 5;
  if (gameId.includes("-r4-")) return 4;
  if (gameId.includes("-r3-")) return 3;
  if (gameId.includes("-r2-")) return 2;
  return 1;
}

interface TeamInfo {
  name: string;
  seed: number;
}

interface ResultGame {
  gameId: string;
  round: number;
  winner: string;
  winnerSeed: number;
  loserSeed: number;
}

interface ResultsData {
  games: ResultGame[];
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontFamily: "'DM Mono', monospace",
  fontSize: 11,
  color: "var(--muted)",
  letterSpacing: 2,
  textTransform: "uppercase",
  marginBottom: 8,
};

const sectionStyle: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  padding: "24px 28px",
};

const sectionTitleStyle: React.CSSProperties = {
  fontFamily: "'Bebas Neue', sans-serif",
  fontSize: 22,
  letterSpacing: 3,
  color: "var(--text)",
  marginBottom: 8,
};

export default function BracketEntry() {
  const [results, setResults] = useState<ResultsData | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  const loadResults = useCallback(async () => {
    const res = await fetch("/api/results");
    const data = await res.json();
    setResults(data);
  }, []);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  // Build a map of gameId -> winner TeamInfo from results
  const winnerMap = useMemo(() => {
    const map: Record<string, TeamInfo> = {};
    for (const g of results?.games ?? []) {
      if (g.winner) {
        map[g.gameId] = { name: g.winner, seed: g.winnerSeed };
      }
    }
    return map;
  }, [results]);

  // Build a map of gameId -> full result (to check existing winners)
  const resultMap = useMemo(() => {
    const map: Record<string, ResultGame> = {};
    for (const g of results?.games ?? []) {
      map[g.gameId] = g;
    }
    return map;
  }, [results]);

  function getTeams(gameId: string): [TeamInfo | null, TeamInfo | null] {
    const [f1, f2] = BRACKET_TREE[gameId];
    return [winnerMap[f1] ?? null, winnerMap[f2] ?? null];
  }

  async function submitWinner(gameId: string, winner: TeamInfo, loser: TeamInfo) {
    setSaving(gameId);
    try {
      await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          round: getRound(gameId),
          winner: winner.name,
          winnerSeed: winner.seed,
          loserSeed: loser.seed,
        }),
      });
      await loadResults();
    } finally {
      setSaving(null);
    }
  }

  // Group game IDs by round then region key
  const gamesByRound = useMemo(() => {
    const grouped: Record<number, Record<string, string[]>> = {};
    for (const gameId of Object.keys(BRACKET_TREE)) {
      const round = getRound(gameId);
      let regionKey: string;
      if (gameId === "championship") regionKey = "championship";
      else if (gameId.startsWith("ff-")) regionKey = "ff";
      else regionKey = gameId.split("-")[0];

      if (!grouped[round]) grouped[round] = {};
      if (!grouped[round][regionKey]) grouped[round][regionKey] = [];
      grouped[round][regionKey].push(gameId);
    }
    return grouped;
  }, []);

  if (!results) {
    return (
      <section style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Bracket Result Entry</h2>
        <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: "var(--muted)" }}>Loading...</p>
      </section>
    );
  }

  return (
    <section style={sectionStyle}>
      <h2 style={sectionTitleStyle}>Bracket Result Entry</h2>
      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "var(--muted)", marginBottom: 28 }}>
        Click the winning team for each game. Teams are derived from prior round results. Green = already recorded.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        {[2, 3, 4, 5, 6].map((round) => {
          const regionMap = gamesByRound[round];
          if (!regionMap) return null;

          const regions =
            round <= 4
              ? REGION_ORDER.filter((r) => regionMap[r])
              : round === 5
              ? ["ff"]
              : ["championship"];

          return (
            <div key={round}>
              <h3 style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 18,
                letterSpacing: 3,
                color: "var(--accent, #f59e0b)",
                marginBottom: 16,
                borderBottom: "1px solid var(--border)",
                paddingBottom: 8,
              }}>
                {ROUND_NAMES[round]}
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {regions.map((regionKey) => {
                  const games = regionMap[regionKey];
                  if (!games) return null;
                  const regionLabel =
                    regionKey === "ff" ? "Final Four" :
                    regionKey === "championship" ? "Championship" :
                    regionKey.charAt(0).toUpperCase() + regionKey.slice(1);

                  return (
                    <div key={regionKey}>
                      {round <= 4 && <p style={labelStyle}>{regionLabel}</p>}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                        {games.map((gameId) => {
                          const [team1, team2] = getTeams(gameId);
                          const existing = resultMap[gameId];
                          return (
                            <GameCard
                              key={gameId}
                              gameId={gameId}
                              team1={team1}
                              team2={team2}
                              existingWinner={existing?.winner ?? null}
                              isSaving={saving === gameId}
                              onPick={(winner, loser) => submitWinner(gameId, winner, loser)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function GameCard({
  gameId,
  team1,
  team2,
  existingWinner,
  isSaving,
  onPick,
}: {
  gameId: string;
  team1: TeamInfo | null;
  team2: TeamInfo | null;
  existingWinner: string | null;
  isSaving: boolean;
  onPick: (winner: TeamInfo, loser: TeamInfo) => void;
}) {
  const hasBothTeams = team1 && team2;

  return (
    <div style={{
      background: "var(--surface2)",
      border: "1px solid var(--border)",
      borderRadius: 8,
      padding: "10px 14px",
      minWidth: 260,
      opacity: isSaving ? 0.5 : 1,
      transition: "opacity 0.15s",
    }}>
      <p style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 10,
        color: "var(--muted)",
        letterSpacing: 1,
        marginBottom: 8,
      }}>
        {gameId}
      </p>
      {isSaving ? (
        <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: "var(--muted)" }}>Saving...</p>
      ) : hasBothTeams ? (
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <TeamBtn
            team={team1}
            isWinner={existingWinner === team1.name}
            onClick={() => onPick(team1, team2)}
          />
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "var(--muted)" }}>vs</span>
          <TeamBtn
            team={team2}
            isWinner={existingWinner === team2.name}
            onClick={() => onPick(team2, team1)}
          />
        </div>
      ) : (
        <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: "var(--muted)", fontStyle: "italic" }}>
          {!team1 && !team2
            ? "TBD vs TBD"
            : !team1
            ? `TBD vs ${team2!.name}`
            : `${team1.name} vs TBD`}
        </p>
      )}
    </div>
  );
}

function TeamBtn({
  team,
  isWinner,
  onClick,
}: {
  team: TeamInfo;
  isWinner: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        background: isWinner ? "#10b981" : "var(--surface)",
        color: isWinner ? "#000" : "var(--text)",
        border: `1px solid ${isWinner ? "#10b981" : "var(--border)"}`,
        borderRadius: 6,
        padding: "6px 12px",
        fontFamily: "'DM Mono', monospace",
        fontSize: 12,
        cursor: "pointer",
        fontWeight: isWinner ? 600 : 400,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ opacity: 0.55, fontSize: 10, marginRight: 4 }}>#{team.seed}</span>
      {team.name}
    </button>
  );
}
