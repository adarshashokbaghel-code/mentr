import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

// Final soundtrack mix for the Loop launch film (v2).
// Score + polished VO + UI sound design, VO-keyed ducking, then two-pass
// loudnorm to -14 LUFS integrated / -1.5 dBTP (YouTube/LinkedIn friendly).
// All times are seconds on the 30 fps film timeline (frame / 30).

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const audio = join(root, "public", "audio");
const tmp = join(audio, ".mix");
mkdirSync(tmp, { recursive: true });
const DUR = 66;

function run(bin, args, capture = false) {
  const result = spawnSync(bin, args, { stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit", encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`${bin} failed: ${args.join(" ")}\n${result.stderr ?? ""}`);
  }
  return result;
}

const f = (frame) => frame / 30;

// [file, start seconds] — placed in the gaps of the edit (see LoopLaunchFilm.tsx).
export const VO = [
  ["01-open.wav", 1.55],
  ["02-practice.wav", 13.0],
  ["03-packs.wav", 17.8],
  ["04-sheet.wav", 20.6],
  ["05-idea.wav", 23.85],
  ["06-solve.wav", 30.6],
  ["07-aptitude.wav", 41.8],
  ["08-progress.wav", 47.15],
  ["09-profile.wav", 49.45],
  ["10-close.wav", 58.15],
];

// Whoosh peaks ~0.65 s in, swish ~0.3 s in: start them so the peak hits the cut.
const whooshInto = (frame, gain) => ["whoosh.wav", f(frame) - 0.65, gain];
const swishInto = (frame, gain = 0.28) => ["swish.wav", f(frame) - 0.3, gain];

export const SFX = [
  ["impact.wav", 0.22, 0.42], // logo mark lands
  swishInto(176, 0.3), // into the 3D product grid
  whooshInto(384, 0.42), // title: Solve any company question (score drops here)
  ["impact.wav", f(384), 0.26],
  swishInto(464), // landing: code window typing
  ["type.wav", f(470), 0.3],
  swishInto(528), // company packs
  swishInto(608), // company sheet
  whooshInto(704, 0.32), // title: Edutorial
  swishInto(768),
  whooshInto(912, 0.38), // title: Solve
  swishInto(976),
  ["type.wav", f(982), 0.24], // code lands in the editor
  ["click.wav", f(1058), 0.55], // Run
  ["click.wav", f(1125), 0.6], // Submit
  ["chime.wav", f(1130), 0.62], // "Accepted" modal
  swishInto(1248), // aptitude list
  swishInto(1312), // aptitude question
  ["click.wav", f(1386), 0.55], // pick option C
  ["chime.wav", f(1388), 0.22], // correct (quieter echo of the Accepted chime)
  whooshInto(1408, 0.36), // title: Progress
  swishInto(1472),
  ["impact.wav", f(1728), 0.55], // close card, on the score's final downbeat
  ["resolve.wav", f(1728), 0.5],
];

function bed(entries, out, inputGain = 1) {
  const inputs = [];
  const chains = [];
  entries.forEach(([file, start, gain = inputGain], i) => {
    inputs.push("-i", join(audio, file.endsWith(".wav") && file.match(/^\d\d-/) ? "vo/" + file : file));
    const d = Math.max(0, Math.round(start * 1000));
    chains.push(`[${i}]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=${gain},adelay=${d}|${d}[s${i}]`);
  });
  const labels = entries.map((_, i) => `[s${i}]`).join("");
  run("ffmpeg", [
    "-y", "-v", "error", ...inputs,
    "-filter_complex",
    `${chains.join(";")};${labels}amix=inputs=${entries.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR},atrim=0:${DUR}[o]`,
    "-map", "[o]", "-ar", "48000", out,
  ]);
}

// Warn if two VO lines would overlap.
for (let i = 0; i < VO.length - 1; i++) {
  const p = run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(audio, "vo", VO[i][0])], true);
  const end = VO[i][1] + parseFloat(p.stdout) - 0.25;
  if (end > VO[i + 1][1]) console.warn(`VO overlap: ${VO[i][0]} ends ${end.toFixed(2)}s > next starts ${VO[i + 1][1]}s`);
}

bed(VO, join(audio, "vo-bed.wav"), 1.0);
bed(SFX, join(audio, "fx-bed.wav"));

const pre = join(tmp, "premaster.wav");
run("ffmpeg", [
  "-y", "-v", "error",
  "-i", join(audio, "score.wav"),
  "-i", join(audio, "vo-bed.wav"),
  "-i", join(audio, "fx-bed.wav"),
  "-filter_complex",
  [
    "[0]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.62[bgm]",
    "[1]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=1.0[vo]",
    "[2]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.9[fx]",
    "[vo]asplit=2[voKey][voMix]",
    // Ducking: ~6-8 dB under speech, fast enough to clear consonants, smooth release.
    "[bgm][voKey]sidechaincompress=threshold=0.018:ratio=6:attack=25:release=420:knee=4[ducked]",
    "[ducked][voMix][fx]amix=inputs=3:normalize=0:dropout_transition=0," +
    "acompressor=threshold=-16dB:ratio=1.8:attack=20:release=250," +
    `alimiter=limit=0.7:attack=4:release=60:level=disabled,apad=whole_dur=${DUR},atrim=0:${DUR}[out]`,
  ].join(";"),
  "-map", "[out]", "-ar", "48000", "-ac", "2", pre,
]);

// Loudness: measure the premaster, apply static gain to hit -14 LUFS, then a
// brick-wall limiter at -2.2 dBFS sample peak (true peak lands around -1.5 dBTP).
// Static gain + limiter keeps the mix dynamics intact (no loudnorm pumping).
function measure(file) {
  const r = run("ffmpeg", ["-hide_banner", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], true);
  const s = r.stderr.slice(r.stderr.lastIndexOf("Summary:"));
  return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) };
}
const TARGET = -14;
const out = join(audio, "soundtrack.wav");
const before = measure(pre);
let gain = TARGET - before.I;
let result;
for (let pass = 0; pass < 3; pass++) {
  run("ffmpeg", [
    "-y", "-v", "error", "-i", pre,
    "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.776:attack=2:release=80:level=disabled,atrim=0:${DUR}`,
    "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", out,
  ]);
  result = measure(out);
  if (Math.abs(result.I - TARGET) <= 0.2) break;
  gain += TARGET - result.I;
}
console.log(`Premaster ${before.I} LUFS -> soundtrack ${result.I} LUFS, true peak ${result.TP} dBTP (gain ${gain.toFixed(2)} dB)`);
console.log("Wrote", out);
