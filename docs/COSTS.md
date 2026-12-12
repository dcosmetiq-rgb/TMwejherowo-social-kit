# Token use per week

Measured from Claude Code session logs at Toastmasters Wejherowo (Claude Opus), three full weekly cycles: intake of meeting files, posts for the week, rendering, scheduling in Marky, and a short analysis.

| Week | Cached context re-read | New context written | Generated text | Total |
|---|---|---|---|---|
| A | 14.4 M | 0.46 M | 65 k | ~15 M |
| B | 26.6 M | 1.33 M | 75 k | ~28 M |
| C | 16.8 M | 0.68 M | 98 k | ~17.5 M |

- Over 95% is cached context: the agent re-reads the conversation (strategy, What Works, contact sheets) at every step. Cache reads cost about a tenth of normal input.
- Transcription (whisper.cpp), rendering (Chrome, ffmpeg) and music run locally and use no tokens.
- At API prices of $5 per million input and $25 per million output tokens (Opus 4.5 level), one week is roughly $12 to $24. On a Claude subscription you pay nothing extra; it counts against your usage limits.

## How to use fewer tokens

1. Start a **new session every week**. A session that runs for several weeks drags all old context along.
2. Run the **weekly stats review in its own short session**, not after the agent has looked at photos.
3. Use a smaller model (Sonnet) for texts and the plan; keep the larger model for reviewing photos and decisions.
