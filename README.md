# My-Claude-Video-Editor

Faceless explainer video for the n8n DTC order-to-support automation, built in code with [Remotion](https://www.remotion.dev).

- `storyboard/index.html` – the approved shot-by-shot storyboard.
- `editor/` – the Remotion project.
  - `src/kit.tsx` – style system: background, badge, pills, gradient headlines, glass cards, icon circles.
  - `src/scenes.tsx` – the animated slides, each timed to the voiceover (absolute seconds).
  - `src/rec.tsx` – screen-recording segments: green frame, zoom shots, highlight rings, word-by-word captions.
  - `src/Main.tsx` – timeline, progress bar, voiceover, ducked music and sound effects.
  - `src/words.json` – corrected word-level transcript (Whisper); `src/speech.json` – speech spans used for ducking.
  - `scripts/make_audio.py` – generates the original lo-fi music bed and SFX.

## Render

The source video is not committed. Put it at `editor/public/media/main.mp4`, then:

```bash
cd editor && npm install
python3 scripts/make_audio.py public 86
npx remotion render src/index.ts Main out/final.mp4 --codec=h264 --crf=18
```

`npx remotion studio src/index.ts` opens a live preview for tweaking timings.
