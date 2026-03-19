import fs from "fs";
import path from "path";
import { AIPicks, Team } from "./bracket";
import { Results } from "./scoring";

const DATA_DIR = path.join(process.cwd(), "data");
const PICKS_DIR = path.join(DATA_DIR, "picks");

export const AI_NAMES = [
  "claude",
  "chatgpt",
  "gemini",
  "grok",
  "llama",
  "deepseek",
  "perplexity",
  "qwen",
];

function readJson<T>(filePath: string): T | null {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(filePath: string, data: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function getTeams(): Team[] {
  return readJson<Team[]>(path.join(DATA_DIR, "teams.json")) ?? [];
}

export function getResults(): Results {
  return readJson<Results>(path.join(DATA_DIR, "results.json")) ?? { lastUpdated: null, games: [] };
}

export function saveResults(results: Results): void {
  writeJson(path.join(DATA_DIR, "results.json"), results);
}

export function getPicksForAI(ai: string): AIPicks | null {
  return readJson<AIPicks>(path.join(PICKS_DIR, `${ai}.json`));
}

export function savePicksForAI(ai: string, picks: AIPicks): void {
  writeJson(path.join(PICKS_DIR, `${ai}.json`), picks);
}

export function getAllPicks(): AIPicks[] {
  return AI_NAMES.map((ai) => getPicksForAI(ai)).filter(Boolean) as AIPicks[];
}
