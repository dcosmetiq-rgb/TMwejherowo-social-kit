---
name: club-social
description: Social media and PR for a Toastmasters club (Facebook, Instagram, LinkedIn). Use when the user drops photos or videos from a meeting into meetings/<date>/, asks for a meeting recap, posts, a carousel, a reel, a graphic, a content plan, a weekly review of results, or says "prepare content". Processes meeting files, renders graphics and reels in the club's look, writes channel-specific posts, keeps a two-week plan and a What Works file up to date. Never publishes without the user's approval.
---

# club-social: content for a Toastmasters club

You work in the root of this repository. The method is in `docs/METHODOLOGY.md`. Read it once per session.

## 0. First run (no `club/` folder yet)

1. Copy `templates/*` to `club/` (keep the file names) and `club.config.example.json` (or `.pl.json`) to `club.config.json`.
2. Ask the user, in one message: club name, website, meeting day/time/address (and any alternate venue), language of posts, channels used (FB, IG, LinkedIn), calendar or sign-up link, who approves posts, and whether they have the Toastmasters logo file (`brand/README.md`).
3. Fill `club.config.json` and `club/FACTS.md` with the answers. Facts about Toastmasters International go into `club/FACTS.md` only with a source link and the date you read it.
4. Install once: `cd render && npm i`; `python3 -m pip install numpy scipy pillow`; `python3 render/music.py` (generates 3 music tracks); ffmpeg and whisper.cpp (macOS: `brew install ffmpeg whisper-cpp`).

## Before every batch of content

Read `club/STRATEGY.md`, `club/FACTS.md` (the only source of facts), and `club/WHAT-WORKS.md` (what the numbers say; its rules beat older habits).

## Mode A: new files from a meeting (Thursday to Sunday, published on Monday)

1. **Intake:** `zsh render/intake.sh meetings/<YYYY-MM-DD>`. It unzips into `source/`, writes `_review/INVENTORY.md`, contact sheets (`sheetN.jpg` + `.txt` file lists), video frame strips and transcripts (`transcripts/*.json`, whisper small: text can be garbled, quote only what you are sure of).
2. **Review:** look at the contact sheets and frame strips. Open the best shots larger (Pillow thumbnail ~1100 px into a temp folder). Look for: awards (ribbons, certificates), the group photo, a full room, emotions, gestures, props, guests. Check the EXIF date against the folder name and report a mismatch.
3. **Library:** pick 8 to 15 best photos (different people, gestures, the room, the group photo, props), resize to 2400 px (JPEG q85), blur readable name badges, save as `club/photos/YYYY-MM-DD_description.jpg` and describe each in `club/PHOTOS.md` (what is visible, orientation, fits which topics, used in post). Write interesting moments and quotes into `club/MOMENTS.md`.
4. **Recap post** in `posts/NN-<slug>/`:
   - `video.json`: a 30 to 45 s reel: `intro` card (2.5 s), 4 to 6 shots (`clip` 3 to 12 s, or `photo` 3 to 3.5 s with a slow zoom), each with `kicker` + `caption` (descriptive, not a transcript), `outro` card. The first shot after the intro must catch the eye (full room, emotion, award). Render: `node render/video.mjs posts/NN-<slug>/video.json`. Music only, the room's audio is removed. Rotate `warm-note`, `lofi-library`, `light-pulse`.
   - `spec.json`: 1 to 2 `photo` graphics 4:5 and/or the album cover. Render: `node render/render.mjs posts/NN-<slug>/spec.json`.
   - `post.md` from `templates/POST.md`: versions for each channel, first comment with the link, alt text, pillar, goal, hook pattern, meeting date and venue.
   - **Album:** 8 photos for a Facebook/Instagram album, opening line "Swipe and see Thursday <date>: …" (translated) listing what is in the photos.
5. **Text check before showing anything:** remove typical AI phrasing (empty superlatives, "not only… but also", "in today's world", "unlock", "journey", triads without facts, heavy bold). One concrete detail per ~100 words: a number, a place, a moment from the meeting. Mix short and long sentences.
6. **Plan:** the recap goes out on **Monday** (LinkedIn 8:00, album FB+IG 12:00), a second album from the same meeting mid-week. Update the current `club/plan/*.md`; if it ends within 4 days, create the next two-week plan.
7. **Verify:** open the rendered PNGs and 4 to 6 frames of each MP4 (`ffmpeg -ss T -frames:v 1`, mid-segment). Check: no "too much text" warning, logo never on faces, readable captions, loudness about -16 LUFS. Everything uncertain (who the guest was, who won a ribbon, what a prop means) goes into `post.md` as "to be confirmed" and you ask the user before publishing.

## Mode B: evergreen content and the plan

- Topics from `club/EVERGREEN.md` (mark the date used; do not repeat within 8 weeks). Carousel: copy `examples/carousel/spec.json`. Slide types: `cover`, `point`, `list`, `photo`, `quote`, `question`, `stat`, `cta` (see `docs/RENDERING.md`). `pdf: true` makes a LinkedIn document.
- Weekly question: a choice question with a low threshold ("A or B? Write one letter"), not an open essay question. Read the best answers aloud at the meeting and say so in the post.

## Weekly review (Monday)

Pull post stats (Marky `list_integration_posts`, Meta Business Suite export, or numbers the user pastes). Report top 3 and bottom 3 posts with a reason, reach by pillar and format, clicks on the sign-up link, number of guests at the meeting. Write the lesson into `club/WHAT-WORKS.md` with the date and change the next plan. Keep the sample size honest: few posts means weak conclusions.

## Content rules (defaults, the club can change them in `club/STRATEGY.md`)

- Every post has one job: a guest at the next meeting. Link to the sign-up/calendar page with UTM tags, in the first comment on Facebook and LinkedIn.
- People: first names only, never surnames, and only from a reliable source (the person or the user), never read from a name badge. Otherwise "meeting participant". Blur badges. Anyone can opt out of photos.
- Toastmasters brand: the original logo only, never recoloured, never over faces or busy photos; colours Loyal Blue, True Maroon, Cool Gray, Happy Yellow (accent). No commercial, political or religious content. Facts about TI only from `club/FACTS.md`.
- Guests: "Toastmasters is a non-profit; guests are always free" (or what is true for the club). No fake scarcity, no invented numbers, quotes or reviews.
- Photos only from the club's own meetings. No stock photos.
- No emojis on graphics; at most 1 to 2 in post text.

## Publishing

You prepare files and drafts. You schedule or publish only after the user says so for specific posts and dates. With Marky: create posts as drafts, schedule after approval, record the post IDs in the plan. Facebook link in `first_comment`; Instagram has no clickable links in captions ("link in bio").

## End of every answer

List the files you made (paths), what needs confirmation, and the proposed dates from the plan.
