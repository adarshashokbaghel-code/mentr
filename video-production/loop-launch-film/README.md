# Loop launch film

Cinematic product film for **Loop by Mentr**. Isolated from the Next.js app.

## Product truth used

- Loop is Mentr’s free company OA practice product: company DSA/OA packs, aptitude, edutorial walkthroughs, timed Python in the browser, profile, ranking.
- Tagline: **Free company OA practice in the browser**
- Canonical URL: **https://mentr.in/loop**
- Dark theme, Geist typography, Loop glass mark, cobalt/ember blossom accents.

This film does not invent an LMS dashboard. Progress is the real Loop profile.

## Requirements

- App running at `http://localhost:3000` and API at `http://localhost:5000`
- MongoDB from the repo `.env`
- `ffmpeg` on PATH
- Node 20+
- Python 3 for the isolated `.venv` used by `npm run audio`

## Setup

```bash
cd video-production/loop-launch-film
npm install
npx playwright install chromium
python3 -m venv .venv
.venv/bin/pip install numpy edge-tts
npm run audio
npm run prep
FORCE=1 npm run capture
```

`npm run prep` creates a local demo account (`Maya Chen`) and stores a Playwright session in `.auth.json`. Do not commit that file. Ranking names on the profile page are cropped out of both the 16:9 and vertical films.

Recordings and screenshots used by Remotion live in `public/recordings` and `public/screenshots`.

`FORCE=1` recaptures every clip. Omit it to keep existing recordings.

## Preview and render

```bash
npm run studio
npm run preview
npm run preview:vertical
npm run frames
npm run render:16x9
npm run render:vertical
npm run thumbnail
```

Outputs land in `renders/`:

- `loop-launch-film-preview.mp4` — half-scale review cut
- `loop-launch-film-16x9.mp4` — 1920×1080, 30fps, 66s
- `loop-launch-film-vertical.mp4` — 1080×1920 social cut with a full readable product plate, not a landscape crop
- `loop-launch-film-thumbnail.png`

## Licenses

- Remotion: Remotion License (company use may require a paid license)
- Geist / Geist Mono: SIL Open Font License via `@remotion/google-fonts`
- Loop logos: product brand assets from `/public`; launch mark keyed from the glass logo PNG
- Next.js dev badge: hidden during Playwright capture so local recordings stay free of the development overlay
- Score, SFX, and mix: original, generated for this film. The instrumental is a driving minor-key march written for Loop; it is not the Bella Ciao song or melody.
- Voiceover: original script, spoken with Microsoft Edge neural TTS (`en-US-AndrewNeural`) for this local production
- Product footage: captured from the local Loop app

## Scene breakdown (16:9)

1. 0–6s — Opening mark, LOOP by Mentr
2. 6–13s — Real Loop splash resolving into the homepage
3. 13–15.4s — Title: Solve any Company Specific DSA/OA Questions
4. 15.4–17.2s — Landing hero
5. 17.2–20s — Company packs
6. 20–23s — Google DSA sheet
7. 23–25.2s — Title: Understand the idea
8. 25.2–30s — Edutorial: Existence of a Path
9. 30–32.2s — Title: Put it to the test
10. 32.2–41.6s — Python solve, Accepted, submit result
11. 41.6–43.4s — Aptitude ground
12. 43.4–47s — Aptitude solve, correct answer
13. 47–49.2s — Title: Every step counts
14. 49.2–53.8s — Profile progress
15. 53.8–57.6s — Profile submissions and streak
16. 57.6–66s — Close, tagline, Start your loop, mentr.in/loop

Voiceover sits on the title and product beats, with the score ducked underneath. The same soundtrack is used on the 16:9 and vertical cuts.
