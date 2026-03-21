"use client";

import { useState } from "react";
import { generateBracketGameIds } from "@/lib/bracket";

const gameOptions = generateBracketGameIds().map((g) => ({
  value: g.gameId,
  label: `[R${g.round}] ${g.gameId}`,
  round: g.round,
}));

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "var(--surface2)",
  border: "1px solid var(--border)",
  borderRadius: 6,
  padding: "8px 12px",
  color: "var(--text)",
  fontFamily: "'DM Mono', monospace",
  fontSize: 13,
  outline: "none",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontFamily: "'DM Mono', monospace",
  fontSize: 11,
  color: "var(--muted)",
  letterSpacing: 2,
  textTransform: "uppercase",
  marginBottom: 6,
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

const descStyle: React.CSSProperties = {
  fontFamily: "'DM Sans', sans-serif",
  fontSize: 13,
  color: "var(--muted)",
  marginBottom: 20,
};

function Btn({ children, onClick, type, color }: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "submit" | "button";
  color: string;
}) {
  return (
    <button
      type={type ?? "button"}
      onClick={onClick}
      style={{
        background: color,
        color: "#000",
        border: "none",
        borderRadius: 6,
        padding: "8px 20px",
        fontFamily: "'DM Mono', monospace",
        fontSize: 13,
        fontWeight: 500,
        cursor: "pointer",
        letterSpacing: 1,
      }}
    >
      {children}
    </button>
  );
}

function StatusMsg({ msg }: { msg: string }) {
  if (!msg) return null;
  const isError = msg.toLowerCase().startsWith("error");
  return (
    <p style={{
      marginTop: 10,
      fontFamily: "'DM Mono', monospace",
      fontSize: 12,
      color: isError ? "#ef4444" : "#10b981",
    }}>
      {msg}
    </p>
  );
}

export default function AdminForm() {
  const [gameId, setGameId] = useState(gameOptions[0]?.value ?? "");
  const [winner, setWinner] = useState("");
  const [winnerSeed, setWinnerSeed] = useState("");
  const [loserSeed, setLoserSeed] = useState("");
  const [resultStatus, setResultStatus] = useState("");

  async function submitResult(e: React.FormEvent) {
    e.preventDefault();
    setResultStatus("Saving...");
    const selectedGame = gameOptions.find((g) => g.value === gameId);
    try {
      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          round: selectedGame?.round ?? 1,
          winner,
          winnerSeed: parseInt(winnerSeed) || 0,
          loserSeed: parseInt(loserSeed) || 0,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setResultStatus(`Saved: ${data.game.winner} wins ${gameId}`);
        setWinner("");
        setWinnerSeed("");
        setLoserSeed("");
      } else {
        setResultStatus(`Error: ${data.error}`);
      }
    } catch (err) {
      setResultStatus(`Error: ${err}`);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Manual result entry */}
      <section style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Enter Game Result Manually</h2>
        <form onSubmit={submitResult} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={labelStyle}>Game</label>
            <select value={gameId} onChange={(e) => setGameId(e.target.value)} style={inputStyle}>
              {gameOptions.map((g) => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Winner Name</label>
              <input
                value={winner}
                onChange={(e) => setWinner(e.target.value)}
                style={inputStyle}
                placeholder="e.g. Duke"
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Winner Seed</label>
              <input
                type="number" min="1" max="16"
                value={winnerSeed}
                onChange={(e) => setWinnerSeed(e.target.value)}
                style={inputStyle}
                placeholder="1–16"
              />
            </div>
            <div>
              <label style={labelStyle}>Loser Seed</label>
              <input
                type="number" min="1" max="16"
                value={loserSeed}
                onChange={(e) => setLoserSeed(e.target.value)}
                style={inputStyle}
                placeholder="1–16"
              />
            </div>
          </div>
          <div>
            <Btn type="submit" color="#10b981">Save Result</Btn>
          </div>
          <StatusMsg msg={resultStatus} />
        </form>
      </section>

    </div>
  );
}
