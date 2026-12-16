# My-Claude-Video-Editor

Faceless explainer videos for n8n automations, built in code with [Remotion](https://www.remotion.dev).

- `storyboard/index.html`, `storyboard/order-placed.html` – the approved storyboards.
- `editor/` – the Remotion project.
  - `src/kit.tsx` – style system: background, badge, pills, gradient headlines, glass cards, icon circles.
  - `src/scenes.tsx` – the animated slides, each timed to the voiceover (absolute seconds).
  - `src/rec.tsx` – screen-recording segments: green frame, zoom shots, highlight rings, word-by-word captions.
  - `src/Main.tsx` – timeline, progress bar, voiceover, ducked music and sound effects.
  - `src/words.json` – corrected word-level transcript (Whisper); `src/speech.json` – speech spans used for ducking.
  - `src/order/` – the Order-Placed video: `Order.tsx` (timeline), `parts.tsx` (workflow map, chapter slides, checklist, trim mapping `o()`), its own `words.json`/`speech.json`.
  - `scripts/make_audio.py` – generates the original lo-fi music bed and SFX.

## Render

The source video is not committed. Put it at `editor/public/media/main.mp4`, then:

```bash
cd editor && npm install
python3 scripts/make_audio.py public 86
npx remotion render src/index.ts Main out/final.mp4 --codec=h264 --crf=18
```

Order-Placed: the source is pre-processed with ffmpeg (API secrets blurred, five long pauses cut) into `editor/public/media/order_edit.mp4`. Times in `src/order/` are written in source seconds and mapped onto the edited timeline with `o()`.

```bash
python3 scripts/make_audio.py /tmp/mus 296 && cp /tmp/mus/music.wav public/music_order.wav
npx remotion render src/index.ts OrderPlaced out/order-placed.mp4
```

`npx remotion studio src/index.ts` opens a live preview for tweaking timings.
