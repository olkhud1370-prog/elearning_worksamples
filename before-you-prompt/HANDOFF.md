# Before You Prompt: handoff for a new session

Read this first. It records where the project stands, the decisions behind it,
and how to keep working on it. The README covers file structure and the build
pipeline in more detail.

## Roles

- The owner of this portfolio is the instructional designer. They decide on
  strategy, content, learning objectives and design approval.
- Claude is the development partner, responsible for implementation, visual
  design support, functionality and debugging. Recommend improvements; do not
  change approved content without asking.

## Current status (end of the V4 round)

- **V4 is published** on `main` with the revised assessment and page colors
  (served by GitHub Pages), approved by the designer. Work on new versions in a
  review branch.
- The video is `media/before-you-prompt-v4.mp4`: 1920 x 1080, 30 fps, 3:44,
  AAC audio, embedded captions. The learning experience (`index.html`) plays it.
- The portfolio entry is `article#before-you-prompt` in the site's root
  `index.html`, placed after Engineer Onboarding. Its cover image is
  `/before-you-prompt-cover.png` and `.webp` in the site root.
- **Narration credit:** made with the ElevenLabs free plan, for non-commercial
  use with attribution in the title. Keep "Before You Prompt | Narration by
  elevenlabs.io" as the displayed title in `index.html`. Review the license
  before any commercial use.

## Working rules

- **Publishing to `main` needs an explicit "Publish" from the designer for each
  new version.** Otherwise commit and push to the review branch only.
- No em dashes in learner-facing copy.
- HTML, CSS and vanilla JavaScript; must work as a static site; accessible
  (keyboard, visible focus, reduced motion, responsive).
- Keep approved narration, wording, sequence, policy content, photographs,
  music cue, prompt transformations and assessments unless asked.
- Work incrementally. For visual changes, show key frames for approval before a
  full render where practical.
- The designer finds timestamped feedback ("2:14, ...") or screenshots easiest
  to give; ask for those when something is unclear.

## Briefs

All in `docs/briefs/`:

- `PRODUCTION_BRIEF.md`: the original brief (V1).
- `V2_Revision_Instructions.md`: music cue, policy moved after the two
  questions, filter diagram, headings, steps, tasks, closing, end card.
- `V3_Revision_Instructions.md`: art direction, typography and timing pass
  (Manrope, palette, navy framework, pictograms, split-screen closing).

## Decisions worth knowing

- **The narration is never regenerated.** Reordering is done by cutting the
  original narration in silent pauses (edit list in `tools/build_cues.py`).
  The policy block plays after the two guiding questions.
- **Video timing comes from word timings** (`align/words.json`), so every
  animation is tied to the spoken word that triggers it (`cues.js`).
- **The framework diagram** (two guiding questions): every item enters the
  Permission check; not-permitted items stop there; permitted items go on to
  Relevance, which drops the unneeded one; only permitted, relevant items reach
  the outcome. Relevance never overrides permission.
- **The worked prompt** uses abstract chips in the diagram, never the real
  example details.
- **V4 backgrounds:** the opening, policy and worked example stay light; the
  two-question framework and everything after the worked example are navy.
  The designer considered navy throughout and chose to keep this mix.
- **Navy screens share one box style** (thin outline, translucent fill). Boxes
  light up and labels turn bold as the voice names them (`drawBoxes`).
- **Fonts:** Manrope in the video; Inter in the learning pages (unchanged).
- **The wrapper:** when the video ends, a status note appears and focus moves
  to "Start knowledge checks".
- The V2 render was deleted from the working tree in V3 (still in git history).

## How to rebuild and check

From `video-source/` (needs Python 3, ffmpeg, Node with Playwright):

```bash
python3 tools/build_cues.py   # edit list, mixed audio, cues, captions, cue sheet
node tools/render.js          # writes ../media/before-you-prompt-v4.mp4 (about 4 to 9 min)
```

If the output file name changes for a new version, update `tools/render.js`,
the `<video>` source in `index.html`, and the README.

QA scripts in `video-source/tools/qa/`:

- `frames.js OUTDIR "name=C.cue_name+0.5" ...`: render stills at cue times.
- `sheet.py DIR OUT.png name1 name2 ...`: contact sheet of those stills.
- `textcheck.js`: confirms the original and revised prompts match the brief.
- `byp-test.js` (42 interaction checks) and `ended-test.js` (end-of-video
  behaviour): need a local server first, from the repository root:

```bash
node before-you-prompt/video-source/tools/qa/serve.js "$PWD"
```

Use this server, not `python3 -m http.server`: without byte-range support the
video download can stay open and `byp-test.js` hangs.

## Version history

- **V1:** first prototype from the production brief.
- **V2:** music intro and outro, policy reordered, filter diagram, headings,
  steps and tasks scenes, closing panel, end card, "Start knowledge checks".
- **V3:** Manrope and new palette, music-only cover, navy framework, larger
  pictograms, split-screen closing, navy end card.
- **V4** (designer feedback in session, no brief file): 2.5 s music opening with
  the title held until a straight cut to the laptop; question diagram retimed to
  the voice, questions turn bold as asked; review steps and everyday tasks on
  navy in boxes; closing steps in boxes with bold action words; icon on the
  practice card. The V3 render was removed from the working tree (still in git
  history).
- **Assessment revision** (after V4, designer approved): two recall checks that
  match the video, then a prompt revision set in a different organization with
  its own rules. These replace the assessment wording in `PRODUCTION_BRIEF.md`.
  Saved progress uses the key `before-you-prompt:v2`.
- **Page colors** (designer approved): the video page is navy with a thin white
  outline around the video; every other page is white with navy buttons. The
  captions button reads "Turn captions on" / "Turn captions off".
