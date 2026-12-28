# Before You Prompt

Starting a new working session? Read `HANDOFF.md` first. Briefs are in `docs/briefs/`; QA scripts are in `video-source/tools/qa/`.

A microlearning prototype on protecting sensitive information when using
generative AI. A narrated motion-graphics video is followed by two knowledge
checks and an independent prompt revision activity. All people, accounts and
policies in it are fictional.

## What is here

| Path | Contents |
|---|---|
| `index.html`, `app.css`, `app.js` | The learning experience: video, two knowledge checks, prompt revision, completion |
| `transcript.html` | Descriptive transcript (narration plus on-screen text and visual descriptions) |
| `media/before-you-prompt-v4.mp4` | Rendered video (version 4), 1920 x 1080, 30 fps, AAC audio, embedded English captions |
| `media/captions.vtt` | WebVTT captions on the edited timeline |
| `media/poster.jpg` | Player poster frame |
| `fonts/` | Manrope variable font for the video (`OFL-Manrope.txt`) and Inter for the learning pages (`OFL.txt`), both SIL Open Font License |
| `video-source/` | Editable video project (see below) |

## Run the learning experience

Serve the folder with any static web server, then open it in a browser:

```bash
cd before-you-prompt
python3 -m http.server 8000
```

Then open http://localhost:8000/. Opening `index.html` directly from disk also
works, but some browsers block caption files on `file://` pages, so the
caption region can stay empty that way.

Progress (current screen, answers, the learner's revision text and
self-check ticks) is saved in the browser's localStorage only. Nothing is sent
to a server. "Start again" on the completion screen clears it. The `Progress`
object in `app.js` is the single place to connect a SCORM adapter later.

## The video project

`video-source/composition.html` is the editable source. Each frame is drawn by
`renderAt(seconds)` in `composition.js`, which keeps no state between frames.
Text, highlights and labels are live HTML, so wording and timing can be
changed and the video re-rendered.

| Path | Contents |
|---|---|
| `assets/` | Supplied photographs, the original `narration.mp3` and the supplied `music_cue.wav` / `.mp3` (never modified) |
| `align/script.txt`, `align/words.json` | Narration script and its word-level alignment to the recording |
| `tools/align.py` | Recreates `words.json` (offline forced alignment with PocketSphinx) |
| `tools/build_cues.py` | Applies the edit list, writes `cues.js`, `cues.json`, `cue-sheet.md`, the captions, the edited narration and the final mix with music |
| `cue-sheet.md` | The edit list and final cue times, source and output, for every visual change |
| `tools/render.js` | Renders the composition to MP4 with Playwright and ffmpeg |

### Preview in a browser

From `video-source/`, build the cues and edited audio once, then serve and open
the composition with `?preview` to play it with sound and a scrubber:

```bash
python3 tools/build_cues.py
python3 -m http.server 8001
```

Open http://localhost:8001/composition.html?preview (add `&t=120` to start at
2:00).

### Render the MP4

Requirements: Python 3, Node 18 or later with the `playwright` package and its
Chromium, and ffmpeg.

```bash
cd video-source
python3 tools/build_cues.py
node tools/render.js
```

This writes `../media/before-you-prompt-v4.mp4` (about 9 minutes on 4 CPU cores).
`node tools/render.js 20 35` renders only 0:20 to 0:35 to
`build/preview.mp4` for quick checks.

### Change timing, order or music

`EDL` at the top of `tools/build_cues.py` is the edit list: narration segments
in playing order, with silent gaps between them. Every cut sits in a measured
pause in the recording (digital silence), so no words or breaths are cut and
the voice is never re-generated, sped up or pitch shifted. Version 2 uses it
to play the scenario policy after the two guiding questions.

The supplied music cue plays under the opening title (`INTRO` seconds before
the first spoken line) and again on the closing card (`END_CARD`). Its level is
`MUSIC_GAIN_DB`. Visual cues are tied to spoken phrases in `CUE_PHRASES`, so
they follow the speech automatically. After a change, run `build_cues.py` and
render again.

### Re-run the alignment

Only needed if the narration recording changes:

```bash
pip install pocketsphinx
ffmpeg -i assets/narration.mp3 -ac 1 -ar 16000 -f s16le build/narration16k.raw
python3 tools/align.py align/script.txt build/narration16k.raw align/words.json
```

## Not included yet

- Music is limited to the supplied opening and closing cue. The middle of the
  video is narration only, by design.
- No SCORM package.
- Check the narration's usage rights before publishing the finished work
  sample publicly.
