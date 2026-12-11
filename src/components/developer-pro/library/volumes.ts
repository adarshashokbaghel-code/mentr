import { LINKEDIN_URL } from "@/lib/seo";

export type ShelfVideo = {
  id: string;
  title: string;
  note: string;
};

export type Volume = {
  title: string;
  kind: string;
  href: string;
  cloth: string;
  /** Spine thickness hint, 28–46. */
  width: number;
  /** Wrapped cover photograph in /public. */
  cover: string;
  /** The control that leaves the book for the full piece. */
  detail: string;
  /** Card copy beside the shelf. */
  blurb: string;
  /** Page faces. Text books use pairs: left, right, then the turned spread. */
  sheets: readonly string[];
  /** When set, each spread plays one film on the right-hand page. */
  videos?: readonly ShelfVideo[];
};

export function volumeSpreads(volume: Volume) {
  if (volume.videos && volume.videos.length > 0) return volume.videos.length;
  return Math.max(1, Math.floor(volume.sheets.length / 2));
}

export const VOLUMES: Volume[] = [
  {
    title: "What is Loop",
    kind: "Guide",
    href: "/blog/what-is-loop-by-mentr",
    cloth: "#5c3d8a",
    width: 36,
    cover: "/library/covers/cover-loop.jpg",
    detail: "Read in full",
    blurb: "Loop by Mentr is free company OA practice. Timed Python in the browser, company packs, and edutorials — for campus and off-campus both.",
    sheets: [
      "Loop by Mentr is free company OA practice for campus drives and off-campus both.",
      "The round is timed Python, in the browser, with the walkthrough one click away when you want it.",
      "Company packs hold the questions those drives actually ask, grouped so you can sit one firm at a time.",
      "Read the guide, then open a round. Run it again until the pattern stays.",
    ],
  },
  {
    title: "Company OA practice",
    kind: "Guide",
    href: "/blog/free-company-oa-practice",
    cloth: "#2f4d73",
    width: 42,
    cover: "/library/covers/cover-oa.jpg",
    detail: "Read in full",
    blurb: "Pick a company pack, read the edutorial, sit a timed Python round, then run it again until the pattern stays.",
    sheets: [
      "Pick a company. Read the edutorial until the idea is familiar, then close it.",
      "Sit the timed round the way the drive will feel. The clock is part of the practice.",
      "When a case fails, come back to the walkthrough for that one step, not the whole solution.",
      "Run the same pack again the next day. The second sitting is where it sticks.",
    ],
  },
  {
    title: "Python in the browser",
    kind: "Guide",
    href: "/blog/python-in-browser-webassembly",
    cloth: "#1d4e89",
    width: 34,
    cover: "/library/covers/cover-browser.jpg",
    detail: "Read in full",
    blurb: "Pyodide runs CPython in your tab. A worker, WebAssembly, and no code executed on a server.",
    sheets: [
      "Pyodide is CPython compiled to WebAssembly. Your script runs in the tab, not on a server.",
      "A worker keeps the page responsive while the interpreter starts and while a script is running.",
      "input() is wired to the page. Plots come back as figures you can read inline.",
      "Nothing you type is executed on Mentr’s machines. The runtime stays on yours.",
    ],
  },
  {
    title: "Python Playground",
    kind: "Book",
    href: "/library/python-playground.pdf",
    cloth: "#e6dcc8",
    width: 44,
    cover: "/library/covers/cover-playground.jpg",
    detail: "Open the PDF",
    blurb: "Python Playground: The Needed Basics, by Adarsh Singh. The short book on the basics, then the full PDF.",
    sheets: [
      "Python Playground: The Needed Basics. A short book on the basics of Python, a few hard problems, and projects at the end.",
      "Prerequisites: nothing but the curiosity to think. Go through it. The basics are already in the pages.",
      "A programming language is how you give a machine precise instructions. A wish will not make the sandwich.",
      "A version is an update: the same language, with new levels. The book stays with the basics that do not move.",
    ],
  },
  {
    title: "Compiler for mobile",
    kind: "Guide",
    href: "/blog/python-compiler-for-mobile",
    cloth: "#0f6e56",
    width: 32,
    cover: "/library/covers/cover-mobile.jpg",
    detail: "Read in full",
    blurb: "The same compiler in the hand. Tabs, input(), and a layout that stays usable on a phone.",
    sheets: [
      "The same compiler, in the hand. The editor, the run button, and the output stay on one screen.",
      "Tabs stay reachable. input() still asks on the page, so a prompt is not a dead end.",
      "The layout is built for a thumb, not a squeezed desktop.",
      "Open it on a phone when you want to reread a script or check one case.",
    ],
  },
  {
    title: "How we built it",
    kind: "Guide",
    href: "/openpythoncompiler/how-it-works",
    cloth: "#1a62c4",
    width: 46,
    cover: "/library/covers/cover-architecture.jpg",
    detail: "Read in full",
    blurb: "From a keystroke to a figure. The worker, Pyodide, and the way plots come back into the page.",
    sheets: [
      "A keystroke stays in the editor. Run posts the script to a worker that owns the interpreter.",
      "Pyodide boots once, then stays warm so the next run does not pay the startup again.",
      "Matplotlib figures are copied back into the page and drawn with the output, not in a new tab.",
      "The long version of this lives on the architecture page, with the path from key to figure.",
    ],
  },
  {
    title: "Python compiler",
    kind: "Tool",
    href: "/openpythoncompiler",
    cloth: "#164e9a",
    width: 38,
    cover: "/library/covers/cover-compiler.jpg",
    detail: "Read in full",
    blurb: "Write Python in the browser. Run it on this machine. Share a link when you want another pair of eyes.",
    sheets: [
      "Write Python in the browser and run it on this machine.",
      "Output, errors, and figures come back under the editor.",
      "Share a link when you want another pair of eyes on the same script.",
      "Open the tool from this page when you are ready to type.",
    ],
  },
  {
    title: "Plots and Power",
    kind: "Tool",
    href: "/openpythoncompiler?template=plot",
    cloth: "#c45a12",
    width: 30,
    cover: "/library/covers/cover-plots.jpg",
    detail: "Read in full",
    blurb: "Matplotlib draws inline. Load the scientific stack, and give a longer script Power when it needs the time.",
    sheets: [
      "Matplotlib draws inline, under the script, the way a notebook shows a figure.",
      "Load the scientific stack when the script needs numpy, pandas, or a heavier import.",
      "Power gives a longer script more time. Use it when a plot or a fit is doing real work.",
      "The plot template is the short way in. Open it, run it, then change the data.",
    ],
  },
  {
    title: "Error guides",
    kind: "Guide",
    href: "/openpythoncompiler/errors",
    cloth: "#8c2f2f",
    width: 34,
    cover: "/library/covers/cover-errors.jpg",
    detail: "Read in full",
    blurb: "EOFError, IndentationError, NameError. What broke, why it broke, and a small fix you can run.",
    sheets: [
      "EOFError, IndentationError, NameError. Each guide names the line and the cause.",
      "The note is short on purpose. What broke, why it broke, and a fix you can run.",
      "Use them when the compiler stops and the message is the only clue.",
      "The full index of guides sits next to the compiler.",
    ],
  },
  {
    title: "Company sheet",
    kind: "Tool",
    href: "/loop/sheet",
    cloth: "#245c45",
    width: 40,
    cover: "/library/covers/cover-sheet.jpg",
    detail: "Read in full",
    blurb: "The company packs, in one sheet. Open a problem, read the walkthrough, then solve it yourself.",
    sheets: [
      "The company packs, in one sheet. Filter by firm, then open a problem.",
      "Read the walkthrough first if the pattern is new. Then solve it yourself.",
      "The sheet is the map. The editor is where the round actually happens.",
      "Open the sheet when you want the list, not a single problem.",
    ],
  },
  {
    title: "Content corner",
    kind: "Channel",
    href: "https://www.youtube.com/@HashAndHashmap",
    cloth: "#1a1a1a",
    width: 36,
    cover: "/library/covers/cover-channel.jpg",
    detail: "Watch on YouTube",
    blurb: "Hash and Hashmap. The films play on the page. The channel is the full shelf.",
    sheets: [
      "Hash and Hashmap. Turn the page and a film plays here, in the book.",
      "Python, compilers, interviews, and the pieces around them.",
      "The full channel opens on YouTube when you want the rest of the shelf.",
      "Watch on YouTube for the upload, the comments, and the next film.",
    ],
    videos: [
      {
        id: "EDwAJS6V-KM",
        title: "What Does This Python Code Print?",
        note: "Nested print(). The film plays on the facing page. Watch on YouTube for the full cut.",
      },
      {
        id: "sqEozRvX4zU",
        title: "A Python Compiler in the Browser",
        note: "CPython in the tab, with nothing running on a server. The walkthrough plays here.",
      },
      {
        id: "LzgB0_hu2G0",
        title: "Build Your Own Compiler",
        note: "What happens behind the code, from the source to the thing that runs.",
      },
      {
        id: "IJShgk4H_E8",
        title: "How to Build Voice Agents",
        note: "Speech to text, text to speech, and retrieval, walked through on the page.",
      },
      {
        id: "hSviFuW7z3g",
        title: "Stone Game",
        note: "LeetCode 877, by the mathematics rather than the usual dynamic program.",
      },
      {
        id: "_GVD6or4r24",
        title: "Meesho SDE 1 OA",
        note: "Count subarrays with an exact minimum and maximum. A company round, on the page.",
      },
    ],
  },
  {
    title: "Mentr on LinkedIn",
    kind: "Post",
    href: LINKEDIN_URL,
    cloth: "#0a66c2",
    width: 28,
    cover: "/library/covers/cover-linkedin.jpg",
    detail: "Read in full",
    blurb: "Notes from Mentr on how Loop is built, and what shipped in this version of the compiler.",
    sheets: [
      "Notes from Mentr on how Loop is built, and what shipped in this version.",
      "The posts cover the compiler, the company packs, and the practice loop around them.",
      "This volume leaves the library and opens LinkedIn.",
      "Use Open when you want the feed. The pages here are only the cover note.",
    ],
  },
];

export type WalkInput = { x: number; z: number };

export type BookAnchor = { x: number; y: number; visible: boolean };

export type HeldKeys = { w: boolean; a: boolean; s: boolean; d: boolean };

export type WingTarget = { x: number; z: number; yaw: number; pitch?: number };

/** Shared with the canvas. Refs passed as props get swallowed by the 3D renderer. */
export const librarySession = {
  stick: { x: 0, z: 0 } as WalkInput,
  anchor: { x: 0, y: 0, visible: false } as BookAnchor,
  dragged: false,
  held: { w: false, a: false, s: false, d: false } as HeldKeys,
  feet: { x: 0, y: 0, z: 0 },
  wheel: 0,
  goto: null as WingTarget | null,
};

export function volumeIsExternal(href: string) {
  return href.startsWith("http") || href.endsWith(".pdf");
}
