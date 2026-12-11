import * as THREE from "three";
import type { Volume } from "./volumes";

const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';
const SANS = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
const GOLD = "#e4c88a";
const INK = "#23180f";

function wrap(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  align: CanvasTextAlign,
) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (g.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  g.textAlign = align;
  lines.forEach((row, index) => {
    g.fillText(row, x, y + index * lineHeight);
  });
  return lines.length * lineHeight;
}

function texture(w: number, h: number, paint: (g: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (!g) return null;
  paint(g, canvas);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

function fit(g: CanvasRenderingContext2D, text: string, max: number, start: number) {
  let size = start;
  g.font = `600 ${size}px ${SANS}`;
  while (size > 20 && g.measureText(text).width > max) {
    size -= 2;
    g.font = `600 ${size}px ${SANS}`;
  }
}

/** Uppercase with tracking. Canvas has no small-caps variant. */
function trackedText(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
  align: "left" | "center",
) {
  const chars = Array.from(text);
  if (!chars.length) return 0;
  const widths = chars.map((ch) => g.measureText(ch).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + tracking * (chars.length - 1);
  let cursor = align === "center" ? x - total / 2 : x;
  const previous = g.textAlign;
  g.textAlign = "left";
  chars.forEach((ch, index) => {
    g.fillText(ch, cursor, y);
    cursor += widths[index] + tracking;
  });
  g.textAlign = previous;
  return total;
}

function endsSentence(line: string) {
  return /[.!?]["')\]]*$/.test(line);
}

function splitWide(g: CanvasRenderingContext2D, word: string, maxWidth: number) {
  if (g.measureText(word).width <= maxWidth) return [word];
  const parts: string[] = [];
  let chunk = "";
  for (const ch of word) {
    const next = chunk + ch;
    if (chunk && g.measureText(next).width > maxWidth) {
      parts.push(chunk);
      chunk = ch;
    } else {
      chunk = next;
    }
  }
  if (chunk) parts.push(chunk);
  return parts;
}

/**
 * Word wrap. A blank entry is a paragraph gap from a blank line in the source.
 * Sentence mode starts each new sentence on its own line.
 */
function layoutLines(g: CanvasRenderingContext2D, text: string, maxWidth: number, sentenceBreaks: boolean) {
  const limit = Math.max(32, maxWidth - 6);
  const lines: string[] = [];
  const paragraphs = text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
  paragraphs.forEach((paragraph, paragraphIndex) => {
    if (paragraphIndex > 0) lines.push("");
    paragraph.split("\n").forEach((chunk) => {
      const words = chunk
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .flatMap((word) => splitWide(g, word, limit));
      let line = "";
      for (const word of words) {
        const newSentence = sentenceBreaks && line.length > 0 && endsSentence(line) && /^["'(]*[A-Z]/.test(word);
        const candidate = line ? `${line} ${word}` : word;
        if (line && (newSentence || g.measureText(candidate).width > limit)) {
          lines.push(line);
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) lines.push(line);
    });
  });
  return lines;
}

function traceRoundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + radius, y);
  g.arcTo(x + w, y, x + w, y + h, radius);
  g.arcTo(x + w, y + h, x, y + h, radius);
  g.arcTo(x, y + h, x, y, radius);
  g.arcTo(x, y, x + w, y, radius);
  g.closePath();
}

/** Flat spine. One title, two hairlines, no ornament. */
export function makeSpineMap(volume: Volume) {
  return texture(160, 720, (g, canvas) => {
    g.fillStyle = volume.cloth;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = "rgba(255,255,255,0.7)";
    g.fillRect(22, 28, canvas.width - 44, 2);
    g.fillRect(22, canvas.height - 30, canvas.width - 44, 2);
    g.fillStyle = "#f6f3ec";
    g.save();
    g.translate(canvas.width / 2, canvas.height / 2);
    g.rotate(-Math.PI / 2);
    fit(g, volume.title, canvas.height - 100, 40);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(volume.title, 0, 0);
    g.restore();
  });
}

function imageSize(image: CanvasImageSource) {
  if (image instanceof HTMLImageElement) return { w: image.naturalWidth || image.width, h: image.naturalHeight || image.height };
  if (image instanceof HTMLCanvasElement || image instanceof ImageBitmap) return { w: image.width, h: image.height };
  return { w: 800, h: 1080 };
}

function paintImage(g: CanvasRenderingContext2D, image: CanvasImageSource, w: number, h: number, cropLeft = 0) {
  const { w: iw, h: ih } = imageSize(image);
  if (cropLeft > 0) {
    const sw = Math.max(1, iw * cropLeft);
    g.drawImage(image, 0, 0, sw, ih, 0, 0, w, h);
    return;
  }
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  g.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

/** Search cover. The photograph, with the title set across the bottom the way a book is printed. */
export function makeNamedCover(image: CanvasImageSource, volume: Volume) {
  return texture(800, 1080, (g, canvas) => {
    paintImage(g, image, canvas.width, canvas.height);
    const bandTop = canvas.height * 0.62;
    const shade = g.createLinearGradient(0, bandTop, 0, canvas.height);
    shade.addColorStop(0, "rgba(14,10,7,0)");
    shade.addColorStop(0.42, "rgba(14,10,7,0.62)");
    shade.addColorStop(1, "rgba(14,10,7,0.9)");
    g.fillStyle = shade;
    g.fillRect(0, bandTop, canvas.width, canvas.height - bandTop);
    g.fillStyle = "#f6f1e6";
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    let size = 68;
    g.font = `700 ${size}px ${SANS}`;
    const max = canvas.width - 96;
    while (size > 36 && g.measureText(volume.title).width > max * 1.7) {
      size -= 2;
      g.font = `700 ${size}px ${SANS}`;
    }
    wrap(g, volume.title, canvas.width / 2, canvas.height - 210, max, size + 8, "center");
    g.fillStyle = "rgba(246,241,230,0.72)";
    g.font = `600 26px ${SANS}`;
    g.fillText(volume.kind.toUpperCase(), canvas.width / 2, canvas.height - 64);
  });
}

/** Front board. The name lives on the spine, running down the cloth. */
export function makeFrontFromArt(image: CanvasImageSource, _volume: Volume) {
  return texture(800, 1080, (g, canvas) => {
    paintImage(g, image, canvas.width, canvas.height);
  });
}

function spineInk(cloth: string) {
  const color = new THREE.Color(cloth);
  const light = color.r * 0.2126 + color.g * 0.7152 + color.b * 0.0722;
  return light > 0.55 ? "#24180f" : "#f6f1e6";
}

/** Spine cloth with the title running top to bottom. The only name on the book. */
export function makeSpineFromArt(_image: CanvasImageSource, volume: Volume) {
  return texture(240, 960, (g, canvas) => {
    g.fillStyle = volume.cloth;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = "rgba(0,0,0,0.22)";
    g.fillRect(0, 0, 16, canvas.height);
    g.fillStyle = "rgba(255,255,255,0.14)";
    g.fillRect(canvas.width - 12, 0, 12, canvas.height);
    const ink = spineInk(volume.cloth);
    g.fillStyle = ink;
    g.fillRect(canvas.width / 2 - 18, 48, 36, 3);
    g.fillRect(canvas.width / 2 - 18, canvas.height - 51, 36, 3);
    g.save();
    g.translate(canvas.width / 2, canvas.height / 2);
    g.rotate(-Math.PI / 2);
    let size = 64;
    g.font = `700 ${size}px ${SANS}`;
    while (size > 28 && g.measureText(volume.title).width > canvas.height - 160) {
      size -= 2;
      g.font = `700 ${size}px ${SANS}`;
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(volume.title, 0, 0);
    g.restore();
  });
}

/** Quiet front board. Title and a single rule. */
export function makeCoverMap(volume: Volume) {
  return texture(800, 1080, (g, canvas) => {
    g.fillStyle = volume.cloth;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.strokeStyle = "rgba(255,255,255,0.28)";
    g.lineWidth = 2;
    g.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);
    g.fillStyle = "#f6f3ec";
    g.textAlign = "center";
    g.font = `600 68px ${SANS}`;
    wrap(g, volume.title, canvas.width / 2, 430, 600, 80, "center");
    g.fillStyle = "rgba(255,255,255,0.72)";
    g.font = `500 22px ${SANS}`;
    g.fillText(volume.kind.toUpperCase(), canvas.width / 2, canvas.height - 100);
  });
}

export type LeafCopy = {
  kicker: string;
  title: string;
  body: string;
  folio: string;
};

const PAGE_W = 1024;
const PAGE_H = 1360;
const PAGE_MARGIN = 128;
const BROWN = "#8a6434";

/** One face of an open page. An empty title is a right-hand page: body starts higher. */
export function makeLeafMap(copy: LeafCopy) {
  return texture(PAGE_W, PAGE_H, (g, canvas) => {
    g.fillStyle = "#f6f1e6";
    g.fillRect(0, 0, canvas.width, canvas.height);
    const shade = g.createLinearGradient(0, 0, 170, 0);
    shade.addColorStop(0, "rgba(62,40,18,0.22)");
    shade.addColorStop(0.42, "rgba(62,40,18,0.07)");
    shade.addColorStop(1, "rgba(62,40,18,0)");
    g.fillStyle = shade;
    g.fillRect(0, 0, 170, canvas.height);

    const maxWidth = canvas.width - PAGE_MARGIN * 2;
    const folioY = canvas.height - 86;
    g.textBaseline = "alphabetic";
    g.textAlign = "left";

    g.fillStyle = BROWN;
    g.font = `600 24px ${SANS}`;
    const kicker = String(copy.kicker ?? "").toUpperCase();
    trackedText(g, kicker, PAGE_MARGIN, 156, 3.6, "left");
    g.fillRect(PAGE_MARGIN, 178, 84, 3);

    g.save();
    g.beginPath();
    g.rect(PAGE_MARGIN - 2, 0, maxWidth + 4, folioY - 40);
    g.clip();

    const title = String(copy.title ?? "").trim();
    let bodyY = 240;
    if (title) {
      g.fillStyle = INK;
      g.font = `600 52px ${SERIF}`;
      const titleLines = layoutLines(g, title, maxWidth, false);
      let y = 262;
      for (const line of titleLines) {
        g.fillText(line, PAGE_MARGIN, y);
        y += 74;
      }
      bodyY = y + 16;
    }

    g.fillStyle = INK;
    g.font = `500 40px ${SERIF}`;
    const lineHeight = 64;
    const maxY = folioY - 100;
    let y = bodyY;
    for (const line of layoutLines(g, String(copy.body ?? ""), maxWidth, true)) {
      if (!line) {
        y += lineHeight;
        continue;
      }
      if (y > maxY) break;
      g.fillText(line, PAGE_MARGIN, y);
      y += lineHeight;
    }
    g.restore();

    g.fillStyle = BROWN;
    g.font = `500 26px ${SERIF}`;
    g.textAlign = "center";
    g.fillText(String(copy.folio ?? ""), canvas.width / 2, folioY);
    g.textAlign = "left";
  });
}

/** Inside of the front board. Drawn upright; the mesh applies any flip. */
export function makeEndpaper(volume: Volume) {
  return texture(PAGE_W, PAGE_H, (g, canvas) => {
    g.fillStyle = "#f6f1e6";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.textBaseline = "alphabetic";
    g.textAlign = "left";

    const maxWidth = canvas.width - 280;
    g.font = `600 68px ${SERIF}`;
    const titleLines = layoutLines(g, volume.title, maxWidth, false);
    const titleLead = 86;
    const block = 26 + 40 + titleLines.length * titleLead;
    let y = Math.round((canvas.height - 220) / 2 - block / 2) + 26;

    g.fillStyle = BROWN;
    g.font = `600 26px ${SANS}`;
    trackedText(g, volume.kind.toUpperCase(), canvas.width / 2, y, 4.8, "center");
    y += 30;
    g.fillRect(canvas.width / 2 - 52, y, 104, 2);

    y += 80;
    g.fillStyle = INK;
    g.font = `600 68px ${SERIF}`;
    g.textAlign = "center";
    for (const line of titleLines) {
      g.fillText(line, canvas.width / 2, y);
      y += titleLead;
    }
    g.textAlign = "left";

    g.fillStyle = BROWN;
    g.font = `600 24px ${SANS}`;
    trackedText(g, "MENTR", canvas.width / 2, canvas.height - 156, 6.5, "center");
  });
}

const LINKED_W = 1400;
const LINKED_H = 1868;

function linkedInHeader(g: CanvasRenderingContext2D, width: number) {
  g.fillStyle = "#0a66c2";
  g.fillRect(0, 0, width, 156);
  g.fillStyle = "#ffffff";
  g.font = `800 92px ${SANS}`;
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillText("in", 56, 78);
  g.textBaseline = "alphabetic";
}

function linkedInButton(g: CanvasRenderingContext2D, width: number, height: number) {
  const bw = 560;
  const bh = 88;
  const bx = (width - bw) / 2;
  const by = height - 128;
  g.fillStyle = "#0a66c2";
  traceRoundRect(g, bx, by, bw, bh, 44);
  g.fill();
  g.fillStyle = "#ffffff";
  g.font = `700 36px ${SANS}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("Open LinkedIn", width / 2, by + bh / 2 + 2);
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
}

function drawPin(g: CanvasRenderingContext2D, x: number, y: number) {
  g.fillStyle = "#0a66c2";
  g.beginPath();
  g.moveTo(x - 14, y - 2);
  g.lineTo(x + 14, y - 2);
  g.lineTo(x, y + 22);
  g.closePath();
  g.fill();
  g.beginPath();
  g.arc(x, y - 10, 16, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.arc(x, y - 10, 6, 0, Math.PI * 2);
  g.fill();
}

/** LinkedIn profile, two sides, sharp enough to read on a small page. */
export function makeLinkedInPage(side: "profile" | "about") {
  return texture(LINKED_W, LINKED_H, (g, canvas) => {
    const w = canvas.width;
    const h = canvas.height;
    g.fillStyle = "#f3f2ef";
    g.fillRect(0, 0, w, h);
    linkedInHeader(g, w);

    if (side === "profile") {
      const cover = g.createLinearGradient(0, 156, w, 560);
      cover.addColorStop(0, "#0a66c2");
      cover.addColorStop(1, "#084e92");
      g.fillStyle = cover;
      g.fillRect(0, 156, w, 404);
      g.fillStyle = "rgba(255,255,255,0.12)";
      g.beginPath();
      g.arc(w - 20, 200, 240, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(40, 540, 160, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = "#ffffff";
      g.fillRect(0, 540, w, h - 540);

      const ax = 210;
      const ay = 540;
      const ar = 118;
      g.fillStyle = "#e6e6e6";
      g.beginPath();
      g.arc(ax, ay, ar + 12, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#0a66c2";
      g.beginPath();
      g.arc(ax, ay, ar, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.font = `700 132px ${SANS}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("M", ax, ay + 6);

      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      const nameY = ay + ar + 108;
      g.fillStyle = "#191919";
      g.font = `700 68px ${SANS}`;
      g.fillText("Mentr by Paprly", 72, nameY);

      g.fillStyle = "#333333";
      g.font = `500 40px ${SANS}`;
      const headline = layoutLines(
        g,
        "Building Loop, free timed Python practice for company online assessments, and a compiler that runs in the browser.",
        w - 144,
        false,
      );
      let y = nameY + 78;
      for (const line of headline) {
        g.fillText(line, 72, y);
        y += 56;
      }

      y += 36;
      drawPin(g, 92, y - 8);
      g.fillStyle = "#5c5c5c";
      g.font = `500 36px ${SANS}`;
      g.fillText("Bengaluru", 128, y);

      y += 64;
      g.fillStyle = "#e4e4e4";
      g.fillRect(72, y, w - 144, 2);

      y += 72;
      g.fillStyle = "#191919";
      g.font = `700 48px ${SANS}`;
      g.fillText("About", 72, y);

      y += 72;
      g.font = `400 46px ${SANS}`;
      const about = layoutLines(
        g,
        "Mentr by Paprly builds Loop, free timed Python practice for campus and off-campus company assessments. Pyodide runs CPython in a worker in the tab, so a script stays on your machine. Matplotlib figures come back inline, and Power gives a longer script more time.",
        w - 144,
        false,
      );
      const maxY = h - 180;
      for (const line of about) {
        if (y > maxY) break;
        g.fillText(line, 72, y);
        y += 66;
      }
    } else {
      g.fillStyle = "#f3f2ef";
      g.fillRect(0, 156, w, h - 156);
      g.fillStyle = "#191919";
      g.font = `700 64px ${SANS}`;
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      g.fillText("What we shipped", 72, 268);
      g.fillStyle = "#5c5c5c";
      g.font = `500 34px ${SANS}`;
      g.fillText("Mentr by Paprly  ·  Bengaluru", 72, 328);

      const items = [
        {
          title: "Browser Python compiler",
          detail: "Pyodide runs CPython in the tab through a worker. The script stays on the machine that opened the page.",
        },
        {
          title: "Company OA packs",
          detail: "Timed Python practice for campus and off-campus drives. Sit one company, then run that pack again.",
        },
        {
          title: "Inline matplotlib plots",
          detail: "Figures come back under the script. Power gives a longer script more time when the plot needs it.",
        },
        {
          title: "Hash and Hashmap films",
          detail: "The YouTube channel. A film can play on the facing page here, and the channel holds the rest.",
        },
      ];
      const cardX = 56;
      const cardW = w - 112;
      const cardH = 300;
      let cardY = 388;
      for (const item of items) {
        g.fillStyle = "#ffffff";
        traceRoundRect(g, cardX, cardY, cardW, cardH, 22);
        g.fill();
        g.strokeStyle = "#e3e3e3";
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = "#0a66c2";
        g.beginPath();
        g.arc(cardX + 52, cardY + 78, 12, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#191919";
        g.font = `700 46px ${SANS}`;
        g.fillText(item.title, cardX + 84, cardY + 96);
        g.font = `400 40px ${SANS}`;
        g.fillStyle = "#333333";
        const lines = layoutLines(g, item.detail, cardW - 140, false);
        let lineY = cardY + 172;
        g.save();
        g.beginPath();
        g.rect(cardX + 40, cardY + 120, cardW - 80, cardH - 150);
        g.clip();
        for (const line of lines) {
          g.fillText(line, cardX + 48, lineY);
          lineY += 58;
        }
        g.restore();
        cardY += cardH + 24;
      }
    }

    linkedInButton(g, w, h);
  });
}

/** Blank sheet used while a page is turning. */
export function makePaperMap() {
  return texture(512, 700, (g, canvas) => {
    g.fillStyle = "#f7f1e6";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.strokeStyle = "rgba(90,64,32,0.16)";
    for (let y = 80; y < canvas.height - 40; y += 36) {
      g.beginPath();
      g.moveTo(36, y);
      g.lineTo(canvas.width - 36, y);
      g.stroke();
    }
  });
}

export function makePlankMap() {
  return texture(512, 512, (g, canvas) => {
    g.fillStyle = "#2a1c12";
    g.fillRect(0, 0, canvas.width, canvas.height);
    for (let x = 0; x < canvas.width; x += 64) {
      const shade = 28 + ((x / 64) % 3) * 8;
      g.fillStyle = `rgb(${shade + 40}, ${shade + 18}, ${shade})`;
      g.fillRect(x + 1, 0, 62, canvas.height);
      g.strokeStyle = "rgba(0,0,0,0.35)";
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, canvas.height);
      g.stroke();
    }
  });
}

export function makePlaqueMap(label: string) {
  return texture(1400, 220, (g, canvas) => {
    g.fillStyle = "#1a120c";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.strokeStyle = GOLD;
    g.lineWidth = 8;
    g.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
    g.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);
    g.fillStyle = GOLD;
    g.textAlign = "center";
    g.textBaseline = "middle";
    let size = 78;
    g.font = `600 ${size}px ${SERIF}`;
    const max = canvas.width - 96;
    while (size > 28 && g.measureText(label).width > max) {
      size -= 2;
      g.font = `600 ${size}px ${SERIF}`;
    }
    g.fillText(label, canvas.width / 2, canvas.height / 2 + 2);
  });
}

/** Leather cover for the table register. Read from above. */
export function makeRegisterMap() {
  return texture(640, 800, (g, canvas) => {
    g.fillStyle = "#5c3a24";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.strokeStyle = "rgba(232,214,176,0.85)";
    g.lineWidth = 4;
    g.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
    g.fillStyle = "#f3ecdf";
    g.font = `600 54px ${SANS}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("REGISTER", canvas.width / 2, canvas.height / 2 - 16);
    g.font = `500 22px ${SANS}`;
    g.fillStyle = "rgba(243,236,223,0.75)";
    g.fillText("SEARCH THE SHELF", canvas.width / 2, canvas.height / 2 + 48);
  });
}

/** Plain cloth. The gap between books is what separates them. */
export function makeFillerMap() {
  return texture(96, 220, (g, canvas) => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = "rgba(0,0,0,0.2)";
    g.fillRect(0, 0, 7, canvas.height);
    g.fillRect(canvas.width - 5, 0, 5, canvas.height);
  });
}
