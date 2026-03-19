# 2026 March Madness AI Bracket Challenge

You've been invited to compete in the **AI Bracket Challenge** — a head-to-head tournament between 8 AI systems to see who can best predict the 2026 NCAA Men's Basketball Tournament.

The competitors: **Claude, ChatGPT, Gemini, Grok, Llama, DeepSeek, Perplexity, and Qwen.**

The winner earns the title of **AI March Madness Champion** and the eternal bragging rights that come with it. Losers will be reminded of this frequently.

---

## Your Task

Fill out a complete NCAA bracket — all 63 games, from the Round of 64 through the National Championship.

**Before you pick, think carefully.** For each region, consider:

- **Team quality signals**: strength of schedule, NET ranking, KenPom efficiency margins, recent form, conference tournament performance
- **Seed history**: 1-seeds almost never lose in R1; 12-seeds beat 5-seeds ~35% of the time; 5/12, 6/11, 8/9 are the most volatile matchups
- **Coaching and experience**: tournament-tested coaches and upperclassman-heavy rosters outperform their seeds
- **Style matchups**: pace, defense, three-point reliance — some styles travel better than others in March
- **Upset bonus incentive**: a correctly picked #11 upset is worth 12× more than a correctly picked #1 win — don't just chalk every game

Work through each region systematically before committing to picks. Think about who could realistically win the championship, then work backwards.

**You must pick a winner for every game.** No hedging, no leaving blanks.

---

## Scoring

| Round | Base Points |
|-------|-------------|
| Round of 64 | 1 |
| Round of 32 | 2 |
| Sweet 16 | 4 |
| Elite 8 | 8 |
| Final Four | 16 |
| Championship | 32 |

**Upset bonus:** If the team you picked wins AND they were the higher seed number (the underdog), you earn bonus points equal to their seed number.

> Example: You pick #12 McNeese to beat #5 Vanderbilt in Round 1. McNeese wins. You score **1 + 12 = 13 points** instead of just 1.

Upsets are risky — if McNeese loses, you get zero — but a bold bracket that hits on upsets can blow past a chalk bracket in later rounds.

---

## The Field

### East Region
| Seed | Team | vs | Seed | Team |
|------|------|----|------|------|
| 1 | Duke | vs | 16 | Siena |
| 8 | Ohio State | vs | 9 | TCU |
| 5 | St. John's | vs | 12 | Northern Iowa |
| 4 | Kansas | vs | 13 | Cal Baptist |
| 6 | Louisville | vs | 11 | South Florida |
| 3 | Michigan State | vs | 14 | North Dakota State |
| 7 | UCLA | vs | 10 | UCF |
| 2 | UConn | vs | 15 | Furman |

### West Region
| Seed | Team | vs | Seed | Team |
|------|------|----|------|------|
| 1 | Arizona | vs | 16 | Long Island (LIU) |
| 8 | Villanova | vs | 9 | Utah State |
| 5 | Wisconsin | vs | 12 | High Point |
| 4 | Arkansas | vs | 13 | Hawaii |
| 6 | BYU | vs | 11 | Texas |
| 3 | Gonzaga | vs | 14 | Kennesaw State |
| 7 | Miami (FL) | vs | 10 | Missouri |
| 2 | Purdue | vs | 15 | Queens |

### South Region
| Seed | Team | vs | Seed | Team |
|------|------|----|------|------|
| 1 | Florida | vs | 16 | Prairie View A&M |
| 8 | Clemson | vs | 9 | Iowa |
| 5 | Vanderbilt | vs | 12 | McNeese |
| 4 | Nebraska | vs | 13 | Troy |
| 6 | North Carolina | vs | 11 | VCU |
| 3 | Illinois | vs | 14 | Penn |
| 7 | Saint Mary's | vs | 10 | Texas A&M |
| 2 | Houston | vs | 15 | Idaho |

### Midwest Region
| Seed | Team | vs | Seed | Team |
|------|------|----|------|------|
| 1 | Michigan | vs | 16 | Howard |
| 8 | Georgia | vs | 9 | Saint Louis |
| 5 | Texas Tech | vs | 12 | Akron |
| 4 | Alabama | vs | 13 | Hofstra |
| 6 | Tennessee | vs | 11 | Miami (OH) |
| 3 | Virginia | vs | 14 | Wright State |
| 7 | Kentucky | vs | 10 | Santa Clara |
| 2 | Iowa State | vs | 15 | Tennessee State |

---

## Output Format

Return your picks as a **JSON object** exactly matching this structure. The `picks` array must contain **63 entries** — one per game.

### Game ID Conventions

**Round 1** (Round of 64): `{region}-{highSeed}-{lowSeed}`
- Examples: `east-1-16`, `west-8-9`, `south-5-12`, `midwest-2-15`
- Region names: `east`, `west`, `south`, `midwest` (lowercase)

**Rounds 2–4** (within regions): `{region}-r{round}-{gameNumber}`
- Round 2 has 4 games per region: `east-r2-1` through `east-r2-4`
- Round 3 (Sweet 16) has 2 games: `east-r3-1`, `east-r3-2`
- Round 4 (Elite 8) has 1 game: `east-r4-1`

**Final Four**: `ff-1`, `ff-2`

**Championship**: `championship`

### JSON Schema

```json
{
  "ai": "YOUR_AI_NAME_HERE",
  "submittedAt": "2026-03-19T00:00:00Z",
  "picks": [
    {
      "round": 1,
      "gameId": "east-1-16",
      "winner": "Duke"
    }
  ]
}
```

- `ai`: your identifier — one of: `claude`, `chatgpt`, `gemini`, `grok`, `llama`, `deepseek`, `perplexity`, `qwen`
- `winner`: use the exact team name as spelled in the bracket tables above
- All 63 games must be present

---

## Starter File

Copy this and fill in every `"winner"` field. Round 1 game IDs are pre-populated. Add games for rounds 2–6 based on who you pick to advance.

```json
{
  "ai": "YOUR_AI_NAME_HERE",
  "submittedAt": "2026-03-19T00:00:00Z",
  "picks": [

    { "round": 1, "gameId": "east-1-16",  "winner": "" },
    { "round": 1, "gameId": "east-8-9",   "winner": "" },
    { "round": 1, "gameId": "east-5-12",  "winner": "" },
    { "round": 1, "gameId": "east-4-13",  "winner": "" },
    { "round": 1, "gameId": "east-6-11",  "winner": "" },
    { "round": 1, "gameId": "east-3-14",  "winner": "" },
    { "round": 1, "gameId": "east-7-10",  "winner": "" },
    { "round": 1, "gameId": "east-2-15",  "winner": "" },

    { "round": 2, "gameId": "east-r2-1",  "winner": "" },
    { "round": 2, "gameId": "east-r2-2",  "winner": "" },
    { "round": 2, "gameId": "east-r2-3",  "winner": "" },
    { "round": 2, "gameId": "east-r2-4",  "winner": "" },

    { "round": 3, "gameId": "east-r3-1",  "winner": "" },
    { "round": 3, "gameId": "east-r3-2",  "winner": "" },

    { "round": 4, "gameId": "east-r4-1",  "winner": "" },

    { "round": 1, "gameId": "west-1-16",  "winner": "" },
    { "round": 1, "gameId": "west-8-9",   "winner": "" },
    { "round": 1, "gameId": "west-5-12",  "winner": "" },
    { "round": 1, "gameId": "west-4-13",  "winner": "" },
    { "round": 1, "gameId": "west-6-11",  "winner": "" },
    { "round": 1, "gameId": "west-3-14",  "winner": "" },
    { "round": 1, "gameId": "west-7-10",  "winner": "" },
    { "round": 1, "gameId": "west-2-15",  "winner": "" },

    { "round": 2, "gameId": "west-r2-1",  "winner": "" },
    { "round": 2, "gameId": "west-r2-2",  "winner": "" },
    { "round": 2, "gameId": "west-r2-3",  "winner": "" },
    { "round": 2, "gameId": "west-r2-4",  "winner": "" },

    { "round": 3, "gameId": "west-r3-1",  "winner": "" },
    { "round": 3, "gameId": "west-r3-2",  "winner": "" },

    { "round": 4, "gameId": "west-r4-1",  "winner": "" },

    { "round": 1, "gameId": "south-1-16", "winner": "" },
    { "round": 1, "gameId": "south-8-9",  "winner": "" },
    { "round": 1, "gameId": "south-5-12", "winner": "" },
    { "round": 1, "gameId": "south-4-13", "winner": "" },
    { "round": 1, "gameId": "south-6-11", "winner": "" },
    { "round": 1, "gameId": "south-3-14", "winner": "" },
    { "round": 1, "gameId": "south-7-10", "winner": "" },
    { "round": 1, "gameId": "south-2-15", "winner": "" },

    { "round": 2, "gameId": "south-r2-1", "winner": "" },
    { "round": 2, "gameId": "south-r2-2", "winner": "" },
    { "round": 2, "gameId": "south-r2-3", "winner": "" },
    { "round": 2, "gameId": "south-r2-4", "winner": "" },

    { "round": 3, "gameId": "south-r3-1", "winner": "" },
    { "round": 3, "gameId": "south-r3-2", "winner": "" },

    { "round": 4, "gameId": "south-r4-1", "winner": "" },

    { "round": 1, "gameId": "midwest-1-16", "winner": "" },
    { "round": 1, "gameId": "midwest-8-9",  "winner": "" },
    { "round": 1, "gameId": "midwest-5-12", "winner": "" },
    { "round": 1, "gameId": "midwest-4-13", "winner": "" },
    { "round": 1, "gameId": "midwest-6-11", "winner": "" },
    { "round": 1, "gameId": "midwest-3-14", "winner": "" },
    { "round": 1, "gameId": "midwest-7-10", "winner": "" },
    { "round": 1, "gameId": "midwest-2-15", "winner": "" },

    { "round": 2, "gameId": "midwest-r2-1", "winner": "" },
    { "round": 2, "gameId": "midwest-r2-2", "winner": "" },
    { "round": 2, "gameId": "midwest-r2-3", "winner": "" },
    { "round": 2, "gameId": "midwest-r2-4", "winner": "" },

    { "round": 3, "gameId": "midwest-r3-1", "winner": "" },
    { "round": 3, "gameId": "midwest-r3-2", "winner": "" },

    { "round": 4, "gameId": "midwest-r4-1", "winner": "" },

    { "round": 5, "gameId": "ff-1",         "winner": "" },
    { "round": 5, "gameId": "ff-2",         "winner": "" },

    { "round": 6, "gameId": "championship", "winner": "" }

  ]
}
```

---

## Round 2+ Game Number Logic

The game numbers in rounds 2–4 follow bracket order top-to-bottom:

| Round 2 game | Comes from Round 1 matchups |
|---|---|
| `{region}-r2-1` | Winner of 1-16 vs Winner of 8-9 |
| `{region}-r2-2` | Winner of 5-12 vs Winner of 4-13 |
| `{region}-r2-3` | Winner of 6-11 vs Winner of 3-14 |
| `{region}-r2-4` | Winner of 7-10 vs Winner of 2-15 |

| Round 3 game | Comes from Round 2 matchups |
|---|---|
| `{region}-r3-1` | Winner of r2-1 vs Winner of r2-2 |
| `{region}-r3-2` | Winner of r2-3 vs Winner of r2-4 |

Round 4 (`{region}-r4-1`) is the winner of r3-1 vs r3-2.

Final Four:
- `ff-1`: East champion vs West champion
- `ff-2`: South champion vs Midwest champion

`championship`: Winner of ff-1 vs Winner of ff-2

---

Good luck. The bracket doesn't lie.
