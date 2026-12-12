# Rendering graphics and reels

All text, the club name, website and meeting line come from `club.config.json`. Defaults for labels are English; override any of them in `labels` (see `club.config.example.pl.json`).

## Graphics and carousels

```
node render/render.mjs posts/01-stage-fright/spec.json
```

```json
{ "name": "stage-fright", "out": "graphics", "format": "4:5", "pdf": true, "slides": [ ... ] }
```

- `format`: `4:5` (default, feed), `1:1`, `9:16` (stories), `16:9`.
- `pdf: true` also writes a multi-page PDF to upload as a LinkedIn document.
- Slides get page numbers automatically (`"number": false` to switch off).
- Wrap words in `<em>` to colour them (yellow on dark slides, blue on light). `<b>` in body text.
- A warning "too much text" means the slide overflows: shorten it.

| Type | Fields | Theme |
|---|---|---|
| `cover` | `kicker`, `title`, `sub`, `swipe: false` | dark |
| `point` | `kicker`, `big` (a number), `title`, `body`, `tip`, `tipLabel` | light |
| `list` | `kicker`, `title`, `items` [ ] | light |
| `photo` | `img` (path relative to the spec), `pos` (CSS background-position), `photoH` (% of height, 60), `kicker`, `title`, `sub`, `size` | dark |
| `quote` | `quote`, `who`, `role`, `size` | maroon |
| `question` | `kicker`, `q`, `sub` | light |
| `stat` | `num`, `title`, `body`, `source`, `size` | light |
| `cta` | `kicker`, `title`, `sub`, `button`, `url` | dark |

Any slide accepts `theme` (`dark`, `light`, `maroon`) and `css` (extra CSS).

The `photo` type keeps the photo on top and text on a dark panel, so the logo and text never sit on faces.

## Reels (9:16, 30 fps)

```
node render/video.mjs posts/02-recap/video.json
```

```json
{ "name": "recap-dec-3", "out": "video", "music": "warm-note", "segments": [
  { "type": "card", "template": "intro", "dur": 2.5, "title": "Thursday<br><em>in 30 seconds</em>" },
  { "type": "photo", "file": "../../club/photos/2026-12-03_group.jpg", "dur": 3.5, "kicker": "Dec 3", "caption": "16 people in the library" },
  { "type": "clip", "file": "../../meetings/2026-12-03/source/VID_001.mp4", "start": 4, "dur": 6, "caption": "A first speech" },
  { "type": "card", "template": "outro", "dur": 3.5 }
]}
```

| Segment | Fields |
|---|---|
| `card` | `template`: `intro` (`kicker`, `title`, `sub`), `outro` (`kicker`, `title`, `sub`, `url`), `question` (`q`, `sub`, `end`, `timer` [green, yellow, red seconds], `simTo`), `tip` (`kicker`, `title`, `body`); `dur`; `theme` |
| `photo` | `file`, `dur`, `kicker`, `caption`, `y` (vertical crop 0..1), `zoomTo` (1.12) |
| `clip` | `file`, `start`, `dur`, `kicker`, `caption`, `fit` (`auto`, `cover`, `contain`), `zoom`, `x` (0..1), `keepAudio` |

- `music`: `warm-note`, `lofi-library`, `light-pulse` (generate them once with `python3 render/music.py`) or a path to your own audio file. `"music": null` keeps no music.
- The room's audio is removed by default. Use `keepAudio: true` only with the speaker's consent.
- The output is normalised to about -16 LUFS, with a cover JPEG for previews.
