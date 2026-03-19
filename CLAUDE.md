# March Madness AI Tournament Tracker

## Project Overview
A local web app to run a March Madness bracket competition between 8 AI tools: Claude, ChatGPT/GPT-4, Gemini, Grok, Llama, DeepSeek, Perplexity, and Qwen. Tracks picks, real game results, scores, and standings. Runs locally only (`npm run dev`).

## Tech Stack
- **Framework**: Next.js 15 + TypeScript (App Router)
- **Styling**: Tailwind CSS
- **Storage**: JSON files in `data/` directory (no database)

## Project Structure

```
brackets/
├── data/
│   ├── teams.json           # 64 teams with seeds, regions
│   ├── results.json         # Actual game results as they happen
│   └── picks/
│       ├── claude.json
│       ├── chatgpt.json
│       ├── gemini.json
│       ├── grok.json
│       ├── llama.json
│       ├── deepseek.json
│       ├── perplexity.json
│       └── qwen.json
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Leaderboard (home)
│   │   ├── bracket/[ai]/page.tsx       # Individual AI bracket view
│   │   ├── admin/page.tsx              # Enter/update game results + import picks
│   │   └── api/
│   │       ├── results/route.ts        # GET results, POST manual update
│   │       ├── picks/route.ts          # POST import picks file
│   │       ├── scores/route.ts         # GET computed scores for all AIs
│   │       └── espn/route.ts           # Proxy ESPN API, sync results
│   ├── lib/
│   │   ├── scoring.ts       # Scoring engine (standard + upset bonus)
│   │   ├── bracket.ts       # Bracket structure, game tree helpers
│   │   ├── espn.ts          # ESPN unofficial API fetcher
│   │   └── data.ts          # JSON file read/write helpers
│   └── components/
│       ├── Leaderboard.tsx  # Ranked table with scores per round
│       ├── BracketView.tsx  # Visual bracket with picks highlighted
│       └── AdminForm.tsx    # Result entry form
```

## Data Models

### `data/teams.json`
```json
[
  { "id": "duke", "name": "Duke", "seed": 1, "region": "East" }
]
```

### `data/picks/[ai].json`
```json
{
  "ai": "claude",
  "submittedAt": "2026-03-18T...",
  "picks": [
    { "round": 1, "gameId": "east-1-16", "winner": "Duke" }
  ]
}
```
63 picks total (all games through championship).

### `data/results.json`
```json
{
  "lastUpdated": "...",
  "games": [
    { "gameId": "east-1-16", "round": 1, "winner": "Duke", "winnerSeed": 1, "loserSeed": 16, "upset": false }
  ]
}
```

## Scoring

| Round | Base Points |
|-------|-------------|
| Round of 64 | 1 |
| Round of 32 | 2 |
| Sweet 16 | 4 |
| Elite 8 | 8 |
| Final Four | 16 |
| Championship | 32 |

**Upset bonus**: If winner's seed > loser's seed, add the winner's seed number as bonus points.
Example: #12 seed beats #5 seed in Round of 64 → 1 + 12 = 13 pts

## Features

### Pick Import
- Admin page accepts JSON (canonical format) or Markdown table
- Saves to `data/picks/[ai].json`
- `POST /api/picks?ai=claude`

### Game Results
- **ESPN API** (`GET /api/espn`): Unofficial endpoint, no API key needed
  - `https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard?groups=100&limit=100`
- **Manual fallback**: Admin form at `/admin` to select game and enter winner
- "Sync from ESPN" button on admin page

### Leaderboard (`/`)
- Ranked table: rank, AI name, total score, per-round breakdown, games correct
- Highlights leader

### Bracket View (`/bracket/[ai]`)
- Standard NCAA bracket layout (4 regions → Final Four → Championship)
- Color coding: green = correct, red = wrong, gray = not yet played
- Navigation between AIs

### Admin Page (`/admin`)
- Import picks for any AI
- Enter/edit game results manually
- "Sync from ESPN" button

## Development
```bash
npm run dev    # Start at localhost:3000
npm run build  # Build for production
```
