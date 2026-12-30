import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const python = join(root, ".venv", "bin", "python");
const edge = join(root, ".venv", "bin", "edge-tts");

function run(bin, args) {
  const result = spawnSync(bin, args, { stdio: "inherit", cwd: root });
  if (result.status !== 0) {
    throw new Error(`${bin} failed: ${args.join(" ")}`);
  }
}

function ffmpeg(args) {
  run("ffmpeg", ["-y", ...args]);
}

if (!existsSync(python) || !existsSync(edge)) {
  throw new Error("Missing .venv. Run: python3 -m venv .venv && .venv/bin/pip install numpy edge-tts");
}

run(python, [join(root, "scripts", "generate-score.py")]);

ffmpeg([
  "-f", "lavfi", "-i", "anoisesrc=color=brown:sample_rate=48000:duration=1.1:amplitude=0.4",
  "-af", "highpass=f=180,lowpass=f=2400,afade=t=in:st=0:d=0.08,afade=t=out:st=0.55:d=0.55,volume=0.45",
  join(root, "public", "audio", "whoosh.wav"),
]);

ffmpeg([
  "-f", "lavfi", "-i", "sine=frequency=920:sample_rate=48000:duration=0.07",
  "-af", "afade=t=out:st=0.02:d=0.05,volume=0.18",
  join(root, "public", "audio", "click.wav"),
]);

ffmpeg([
  "-f", "lavfi", "-i", "sine=frequency=72:sample_rate=48000:duration=0.55",
  "-f", "lavfi", "-i", "sine=frequency=48:sample_rate=48000:duration=0.55",
  "-filter_complex",
  "[0]volume=0.28,afade=t=out:st=0.08:d=0.47[a];[1]volume=0.32,afade=t=out:st=0.1:d=0.45[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.9[out]",
  "-map", "[out]",
  join(root, "public", "audio", "impact.wav"),
]);

ffmpeg([
  "-f", "lavfi", "-i", "sine=frequency=196:sample_rate=48000:duration=1.8",
  "-af", "afade=t=in:st=0:d=0.2,afade=t=out:st=0.7:d=1.1,volume=0.12",
  join(root, "public", "audio", "resolve.wav"),
]);

const lines = [
  ["01-open.mp3", "This is Loop, by Mentr."],
  ["02-practice.mp3", "Free company O.A. practice, in the browser."],
  ["03-packs.mp3", "Company packs, for D.S.A. and aptitude."],
  ["04-sheet.mp3", "Open a company sheet. Start solving."],
  ["05-idea.mp3", "Understand the idea. Then make it yours."],
  ["06-solve.mp3", "Put it to the test. Timed Python, in the browser."],
  ["07-aptitude.mp3", "Aptitude, in the same loop."],
  ["08-progress.mp3", "Every step counts."],
  ["09-profile.mp3", "Your progress stays with you."],
  ["10-close.mp3", "Start your loop. At mentr dot in, slash loop."],
];

for (const [file, text] of lines) {
  const out = join(root, "public", "audio", "vo", file);
  run(edge, [
    "--voice", "en-US-AndrewNeural",
    "--rate=-6%",
    "--pitch=-1Hz",
    "--text", text,
    "--write-media", out,
  ]);
}

run("node", [join(root, "scripts", "mix-soundtrack.mjs")]);
console.log("Wrote original soundtrack, voiceover, and SFX");
