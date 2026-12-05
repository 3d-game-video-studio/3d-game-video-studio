# 3D GAME & VIDEO STUDIO

A personal-use, frontend-first 3D gaming and 9:16 social Reel creation studio built with **React**, **TypeScript**, **Three.js / React Three Fiber**, **Tailwind CSS**, **Framer Motion**, **Web Audio API**, **MediaRecorder API**, and **Browser Speech Synthesis**.

## Important Technical & Security Disclosures

1. **Local Access Gate (Not Real Authentication):**
   - Because this is a pure frontend personal-use application with no backend or database, the login screen (`studio-owner` / `StudioGold2026`) is a **local access gate** for convenience. It does not provide server-side or cryptographic security.
2. **Predetermined-Result Entertainment Mode:**
   - Every game lets the owner select the final outcome before pressing **Start** or **Start Game & Record**. The result locks during the round and the 3D physics/animation stops deterministically on that selection. It is explicitly labeled as predetermined-result entertainment animation, not random gambling.
3. **Video Recording Format (MP4 vs. WebM):**
   - The 9:16 studio compositor records at `1080×1920`, `720×1280`, or `540×960` using `MediaRecorder`. It prefers native `video/mp4` when supported by the browser, and falls back to `video/webm` otherwise. Recorded files always keep their real MIME type and extension (`.mp4` or `.webm`) and are never mislabeled.
4. **Voice-Over & Audio Tracks:**
   - Web Audio API SFX and procedural background music are mixed directly into the recorded video audio track.
   - Browser `window.speechSynthesis` (English, Hindi, Marathi) plays live on speakers without exposing any API keys, as browsers do not expose `speechSynthesis` output to `MediaStream`.
5. **Privacy & Temporary Data:**
   - Zero game history, zero saved results, zero user accounts, and zero analytics. Recorded clips reside solely in RAM via `URL.createObjectURL` and can be released immediately via **Release Video Memory**.

## Development Commands

```bash
npm install
npm run dev
npm run build
```
