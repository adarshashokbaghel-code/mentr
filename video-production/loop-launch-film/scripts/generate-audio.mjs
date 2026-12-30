import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

// Voiceover + SFX + score pipeline for the Loop launch film (v2).
//  1. generate-score.py  -> public/audio/score.wav + synthesized UI SFX
//  2. edge-tts           -> public/audio/vo/*.mp3 (raw takes)
//  3. ffmpeg polish      -> public/audio/vo/*.wav (trimmed, tightened pauses, warm EQ)
//  4. mix-soundtrack.mjs -> public/audio/soundtrack.wav (-14 LUFS, <= -1 dBTP)

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const python = join(root, ".venv", "bin", "python");
const edge = join(root, ".venv", "bin", "edge-tts");
const voDir = join(root, "public", "audio", "vo");
mkdirSync(voDir, { recursive: true });

function run(bin, args) {
  const result = spawnSync(bin, args, { stdio: "inherit", cwd: root });
  if (result.status !== 0) {
    throw new Error(`${bin} failed: ${args.join(" ")}`);
  }
}

if (!existsSync(python) || !existsSync(edge)) {
  throw new Error("Missing .venv. Run: python3 -m venv .venv && .venv/bin/pip install numpy edge-tts");
}

run(python, [join(root, "scripts", "generate-score.py")]);

// Natural-speed Andrew voice. Copy is written for spoken rhythm:
// commas instead of full stops keep phrases flowing (no rigid sentence gaps), and
// "Timed Python" was heard as "Time Python" (the d is swallowed before the P). The line
// now reads "timed coding rounds", which the voice releases cleanly (verified with ASR).
// en-US-AndrewNeural ("warm, confident") is the best male voice the Edge endpoint serves
// reliably; the old take used it slowed (-6%) and pitched down, which made it flat.
const VOICE = process.env.LOOP_VOICE ?? "en-US-AndrewNeural";
const lines = [
  ["01-open", "This is Loop, by Mentr.", "+0%"],
  ["02-practice", "Free company O.A. practice, right in your browser.", "+4%"],
  ["03-packs", "Company packs, for DSA and aptitude.", "+4%"],
  ["04-sheet", "Pick a company sheet, and start solving.", "+4%"],
  ["05-idea", "Understand the idea, then make it yours.", "+2%"],
  ["06-solve", "Put it to the test, with timed coding rounds, in Python.", "+3%"],
  ["07-aptitude", "And aptitude, in the same loop.", "+4%"],
  ["08-progress", "Every step counts.", "+0%"],
  ["09-profile", "And your progress stays with you.", "+2%"],
  ["10-close", "Start your loop, at mentr dot in, slash loop.", "+0%"],
];

// Trim edge silence, squeeze any internal pause longer than ~160 ms down to ~120 ms,
// then a gentle broadcast chain: rumble cut, low-mid warmth, presence lift, de-harsh,
// light compression and a very short room so it doesn't sound dry/robotic.
const polish = [
  "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=mono",
  "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02:stop_periods=-1:stop_duration=0.16:stop_threshold=-46dB:stop_silence=0.12",
  "highpass=f=75",
  "equalizer=f=160:t=q:w=0.9:g=2.2",
  "equalizer=f=420:t=q:w=1.2:g=-1.6",
  "equalizer=f=3200:t=q:w=1.0:g=2.0",
  "equalizer=f=7200:t=q:w=1.4:g=-1.8",
  "acompressor=threshold=-20dB:ratio=2.6:attack=6:release=120:makeup=2",
  "aecho=0.9:0.9:23|41:0.10|0.06",
  "apad=pad_dur=0.25",
].join(",");

for (const [name, text, rate] of lines) {
  const raw = join(voDir, `${name}.mp3`);
  // The Edge endpoint occasionally drops a request; retry a few times before failing.
  let ok = false;
  for (let attempt = 1; attempt <= 5 && !ok; attempt++) {
    const r = spawnSync(edge, ["--voice", VOICE, `--rate=${rate}`, "--text", text, "--write-media", raw], { cwd: root, stdio: ["ignore", "ignore", "pipe"] });
    ok = r.status === 0;
    if (!ok) spawnSync("sleep", [String(2 * attempt)]);
  }
  if (!ok) throw new Error(`edge-tts failed for ${name}`);
  run("ffmpeg", ["-y", "-v", "error", "-i", raw, "-af", polish, "-ar", "48000", "-ac", "1", join(voDir, `${name}.wav`)]);
}

run("node", [join(root, "scripts", "mix-soundtrack.mjs")]);
console.log("Wrote score, SFX, polished voiceover and soundtrack");
