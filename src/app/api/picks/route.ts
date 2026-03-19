import { NextRequest, NextResponse } from "next/server";
import { savePicksForAI, AI_NAMES } from "@/lib/data";
import { AIPicks, Pick } from "@/lib/bracket";

function parseMarkdownTable(md: string, ai: string): AIPicks {
  const lines = md
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|") && !l.match(/^[\|\s\-:]+$/));

  const picks: Pick[] = [];

  for (const line of lines.slice(1)) {
    // Skip header row separator and header
    const cells = line
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);
    if (cells.length < 3) continue;
    const round = parseInt(cells[0]);
    const gameId = cells[1];
    const winner = cells[2];
    if (!isNaN(round) && gameId && winner) {
      picks.push({ round, gameId, winner });
    }
  }

  return { ai, submittedAt: new Date().toISOString(), picks };
}

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ai = searchParams.get("ai");

  if (!ai || !AI_NAMES.includes(ai)) {
    return NextResponse.json({ error: "Invalid AI name" }, { status: 400 });
  }

  const contentType = req.headers.get("content-type") ?? "";
  let picks: AIPicks;

  if (contentType.includes("application/json")) {
    const body = await req.json();
    picks = body as AIPicks;
    picks.ai = ai;
    picks.submittedAt = picks.submittedAt ?? new Date().toISOString();
  } else {
    const text = await req.text();
    if (text.trim().startsWith("{")) {
      picks = JSON.parse(text) as AIPicks;
      picks.ai = ai;
    } else {
      picks = parseMarkdownTable(text, ai);
    }
  }

  savePicksForAI(ai, picks);
  return NextResponse.json({ ok: true, count: picks.picks.length });
}
