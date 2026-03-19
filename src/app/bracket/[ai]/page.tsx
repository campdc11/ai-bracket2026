import { getPicksForAI, getResults, getTeams, AI_NAMES } from "@/lib/data";
import BracketView from "@/components/BracketView";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return AI_NAMES.map((ai) => ({ ai }));
}

export default async function BracketPage({ params }: { params: Promise<{ ai: string }> }) {
  const { ai } = await params;
  if (!AI_NAMES.includes(ai)) notFound();

  const picks = getPicksForAI(ai);
  const results = getResults();
  const teams = getTeams();

  const AI_DISPLAY: Record<string, string> = {
    claude: "Claude",
    chatgpt: "ChatGPT",
    gemini: "Gemini",
    grok: "Grok",
    llama: "Llama",
    deepseek: "DeepSeek",
    perplexity: "Perplexity",
    qwen: "Qwen",
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        {AI_DISPLAY[ai] ?? ai} Bracket
      </h2>
      <BracketView ai={ai} picks={picks} results={results} teams={teams} />
    </div>
  );
}
