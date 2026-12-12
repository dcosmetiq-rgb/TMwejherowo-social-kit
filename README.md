# Toastmasters Social Kit

A method and a toolkit for running social media and PR for a Toastmasters club with an AI agent: from Thursday meeting photos to Monday's album, reel and posts, in a few hours a week.

Built by **Toastmasters Wejherowo** (Poland). In our first month: from 9 to 16 people in the group photo, 19,979 Facebook views from 28 posts, followers from 152 to 210, no paid ads. Details: [docs/CASE-STUDY.md](docs/CASE-STUDY.md).

> Unofficial. This project is not affiliated with, endorsed by or sponsored by Toastmasters International. "Toastmasters International" and the Toastmasters logo are trademarks of Toastmasters International. Follow the [TI brand guidelines](https://www.toastmasters.org/resources/brand-portal) when you use them.

## Three ways to use it

| You have | Start here | What you get |
|---|---|---|
| A phone and a free Claude account | [docs/FREE-CLAUDE.md](docs/FREE-CLAUDE.md) | a club note and ready prompts for albums, reminders, questions, carousels and a weekly review |
| A computer, no AI agent | [docs/METHODOLOGY.md](docs/METHODOLOGY.md) + `templates/` + `render/` | the method, planning templates, and scripts that render on-brand graphics and reels |
| Claude Code | this whole repo | an agent (`.claude/skills/club-social`) that runs the weekly loop with you approving every post |

## The method in one minute

1. **One goal:** every post brings a guest to the next meeting. Measure sign-ups and people in the room, not likes.
2. **Monday:** a photo album from last meeting. Albums got 6 times more clicks than any other format.
3. **Thursday 12:00:** a meeting reminder with a new hook every week, and members reacting in the first hour.
4. **Low-threshold questions:** "Coffee or tea? Write one letter", answers read at the meeting.
5. **AI brings speed, people make the decisions:** first names only, badges blurred, nothing published without approval.
6. **Review every Monday**, write the lesson down, change one thing a month.

Full version: [docs/METHODOLOGY.md](docs/METHODOLOGY.md).

## Quick start with Claude Code

```bash
git clone https://github.com/dcosmetiq-rgb/TMwejherowo-social-kit.git my-club-social && cd my-club-social
cp club.config.example.json club.config.json      # or club.config.example.pl.json
cd render && npm i && cd ..
python3 -m pip install numpy scipy pillow
python3 render/music.py                            # generates 3 royalty-free music tracks
brew install ffmpeg whisper-cpp                    # macOS; on Linux use your package manager
```

Then open Claude Code in the folder and say: **"set up the club"**. The agent copies `templates/` to `club/`, asks about your club and fills in the config. After each meeting, put the photos and videos in `meetings/<YYYY-MM-DD>/` and say **"prepare content from meetings/2026-12-03"**.

Try the renderer without any photos:

```bash
CLUB_CONFIG=club.config.example.json node render/render.mjs examples/carousel/spec.json
CLUB_CONFIG=club.config.example.json node render/video.mjs examples/reel/spec.json
```

## What's inside

| Path | What |
|---|---|
| `docs/METHODOLOGY.md` | the method: goal, pillars, weekly rhythm, workflow, rules |
| `docs/CASE-STUDY.md` | our numbers, by format, time and channel |
| `docs/FREE-CLAUDE.md` | how to do it on a free Claude account, with prompts |
| `docs/RENDERING.md` | slide types and reel segments |
| `docs/COSTS.md` | token use per week and how to reduce it |
| `.claude/skills/club-social/SKILL.md` | the agent's instructions for Claude Code |
| `templates/` | strategy, facts, What Works, post, plan, photo library, evergreen topics |
| `render/render.mjs` | graphics and carousels (4:5, 1:1, 9:16) + LinkedIn PDF |
| `render/video.mjs` | 9:16 reels from photos, clips and animated cards (Table Topics timer) |
| `render/intake.sh` | unzip, inventory, contact sheets, transcripts of meeting files |
| `render/music.py` | background music synthesised in code (no licensing issues) |
| `club.config.example*.json` | club name, website, meeting line, language, labels, colours |

## Requirements

Node 18+, Google Chrome or Chromium, ffmpeg, Python 3 with numpy, scipy and Pillow, whisper.cpp (only for transcripts). Fonts (Montserrat, Source Sans 3, open licence) load from the Fontsource CDN.

## Privacy

Meeting photos, videos, transcripts and finished posts stay on your computer: `meetings/`, `posts/` and `club/photos/` are in `.gitignore`. Do not publish people's photos in a public repository. Get consent for photos and names; anyone can opt out.

## Logo

The Toastmasters logo is not included. Download it from the [Brand Portal](https://www.toastmasters.org/resources/brand-portal) (member login) and put it in `brand/`. See [brand/README.md](brand/README.md).

## License

Code and documents: MIT, see [LICENSE](LICENSE). Polish version of this page: [README.pl.md](README.pl.md).
