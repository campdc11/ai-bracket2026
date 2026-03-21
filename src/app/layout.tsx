import type { Metadata } from "next";
import { type ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "March Madness 2026 — AI Bracket Challenge",
  description: "Track AI bracket picks for March Madness 2026",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body style={{ background: "var(--bg)", color: "var(--text)", minHeight: "100vh" }}>
        <header style={{
          background: "linear-gradient(135deg, #0f1117 0%, #1a1f2e 100%)",
          borderBottom: "2px solid var(--accent)",
          padding: "20px 40px",
          display: "flex",
          alignItems: "center",
          gap: 24,
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}>
          <div>
            <div style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 38,
              letterSpacing: 2,
              color: "var(--accent)",
              lineHeight: 1,
            }}>
              March Madness 2026
            </div>
            <div style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 11,
              color: "var(--muted)",
              letterSpacing: 3,
              textTransform: "uppercase",
              marginTop: 2,
            }}>
              AI Bracket Challenge &nbsp;·&nbsp; Seed-Bonus Scoring
            </div>
          </div>
          <nav style={{ marginLeft: "auto", display: "flex", gap: 24 }}>
            <a href="/" className="nav-link">Leaderboard</a>
            <a href="/compare" className="nav-link">Compare</a>
            <a href="/results" className="nav-link">Results</a>
            <a href="/admin" className="nav-link">Admin</a>
          </nav>
        </header>
        <main style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
