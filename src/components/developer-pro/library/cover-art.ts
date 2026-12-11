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

/** One face of an open page. Drawn flat so room lights cannot blow it out. */
export function makeLeafMap(text: string, folio: string) {
  return texture(900, 1200, (g, canvas) => {
    g.fillStyle = "#f4efe4";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.strokeStyle = "rgba(90,64,32,0.14)";
    g.lineWidth = 2;
    for (let y = 280; y < canvas.height - 120; y += 56) {
      g.beginPath();
      g.moveTo(86, y);
      g.lineTo(canvas.width - 86, y);
      g.stroke();
    }
    const shade = g.createLinearGradient(0, 0, 46, 0);
    shade.addColorStop(0, "rgba(70,48,24,0.16)");
    shade.addColorStop(1, "rgba(70,48,24,0)");
    g.fillStyle = shade;
    g.fillRect(0, 0, 46, canvas.height);
    g.fillStyle = "#8a6434";
    g.font = `500 28px ${SERIF}`;
    g.textAlign = "left";
    g.fillText("LOOP", 86, 110);
    g.fillRect(86, 132, 72, 2);
    g.fillStyle = INK;
    g.font = `500 46px ${SERIF}`;
    wrap(g, text, 86, 230, canvas.width - 180, 64, "left");
    g.fillStyle = "#8a6434";
    g.font = `500 24px ${SERIF}`;
    g.textAlign = "center";
    g.fillText(folio, canvas.width / 2, canvas.height - 64);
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
  return texture(640, 160, (g, canvas) => {
    g.fillStyle = "#1a120c";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.strokeStyle = GOLD;
    g.lineWidth = 6;
    g.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    g.fillStyle = GOLD;
    g.font = `600 48px ${SERIF}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, canvas.width / 2, canvas.height / 2);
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
