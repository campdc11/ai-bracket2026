import { NextResponse } from "next/server";
import { getAllPicks, getResults } from "@/lib/data";
import { computeScores } from "@/lib/scoring";

export async function GET() {
  const allPicks = getAllPicks();
  const results = getResults();
  const scores = computeScores(allPicks, results);
  scores.sort((a, b) => b.total - a.total);
  return NextResponse.json(scores);
}
