import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const audio = join(root, "public", "audio");
mkdirSync(audio, { recursive: true });

function run(bin, args) {
  const result = spawnSync(bin, args, { stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${bin} failed: ${args.join(" ")}`);
  }
}

const lines = [
  ["01-open.mp3", 2.15],
  ["02-practice.mp3", 13.18],
  ["03-packs.mp3", 16.55],
  ["04-sheet.mp3", 20.12],
  ["05-idea.mp3", 23.22],
  ["06-solve.mp3", 30.22],
  ["07-aptitude.mp3", 41.72],
  ["08-progress.mp3", 47.18],
  ["09-profile.mp3", 49.42],
  ["10-close.mp3", 58.05],
];

const sfx = [
  ["impact.wav", 0.4, 0.38],
  ["whoosh.wav", 5.6, 0.22],
  ["whoosh.wav", 12.6, 0.2],
  ["whoosh.wav", 19.6, 0.2],
  ["whoosh.wav", 29.6, 0.2],
  ["click.wav", 34.2, 0.28],
  ["click.wav", 37.2, 0.24],
  ["whoosh.wav", 41.6, 0.2],
  ["click.wav", 46.2, 0.26],
  ["whoosh.wav", 50.6, 0.2],
  ["whoosh.wav", 57.2, 0.2],
  ["resolve.wav", 57.8, 0.36],
];

const voInputs = [];
const voFilters = [];
lines.forEach(([file, start], i) => {
  voInputs.push("-i", join(audio, "vo", file));
  const delay = Math.round(start * 1000);
  voFilters.push(
    `[${i + 1}]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=90,lowpass=f=7800,acompressor=threshold=-18dB:ratio=3:attack=8:release=80,volume=1.18,adelay=${delay}|${delay}[vo${i}]`,
  );
});

const voMix = lines.map((_, i) => `[vo${i}]`).join("");
const voChain = `${voFilters.join(";")};${voMix}amix=inputs=${lines.length}:normalize=0:dropout_transition=0,alimiter=limit=0.92[vo]`;

run("ffmpeg", [
  "-y",
  "-i",
  join(audio, "score.wav"),
  ...voInputs,
  "-filter_complex",
  `${voChain};[vo]apad=whole_dur=66,atrim=0:66[vout]`,
  "-map",
  "[vout]",
  join(audio, "vo-bed.wav"),
]);

const sfxInputs = [];
const sfxFilters = [];
sfx.forEach(([file, start, gain], i) => {
  sfxInputs.push("-i", join(audio, file));
  const delay = Math.round(start * 1000);
  sfxFilters.push(
    `[${i}]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=${gain},adelay=${delay}|${delay}[fx${i}]`,
  );
});
const fxMix = sfx.map((_, i) => `[fx${i}]`).join("");
run("ffmpeg", [
  "-y",
  ...sfxInputs,
  "-filter_complex",
  `${sfxFilters.join(";")};${fxMix}amix=inputs=${sfx.length}:normalize=0:dropout_transition=0,apad=whole_dur=66,atrim=0:66[fx]`,
  "-map",
  "[fx]",
  join(audio, "fx-bed.wav"),
]);

run("ffmpeg", [
  "-y",
  "-i",
  join(audio, "score.wav"),
  "-i",
  join(audio, "vo-bed.wav"),
  "-i",
  join(audio, "fx-bed.wav"),
  "-filter_complex",
  [
    "[0]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.86[bgm]",
    "[1]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=1.0[vo]",
    "[2]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.92[fx]",
    "[vo]asplit=2[voA][voB]",
    "[bgm][voA]sidechaincompress=threshold=0.028:ratio=7.5:attack=18:release=280:makeup=1.15[ducked]",
    "[ducked][voB][fx]amix=inputs=3:normalize=0:dropout_transition=0,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.5:LRA=9,apad=whole_dur=66,atrim=0:66[out]",
  ].join(";"),
  "-map",
  "[out]",
  "-ar",
  "48000",
  "-ac",
  "2",
  join(audio, "soundtrack.wav"),
]);

console.log("Wrote", join(audio, "soundtrack.wav"));
