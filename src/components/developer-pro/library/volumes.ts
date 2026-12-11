import { LINKEDIN_URL } from "@/lib/seo";
import { readingSheets, volumeLiveSrc } from "./book-pages";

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
  if (volumeLiveSrc(volume)) return 1;
  return Math.max(1, Math.floor(readingSheets(volume).length / 2));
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
    blurb: "Loop is free timed Python practice for company online assessments, sat in the browser for campus and off-campus drives.",
    sheets: [
      "A timed round of Python is how a company online assessment gets practiced here, for campus drives and off-campus applications in the same way. You work against the clock in the browser, and the editor stays on the page with the output.",
      "Packs group the questions one employer asks, so a sitting can stay with a single firm instead of a shuffled pile. Open the walkthrough when the pattern is new, close it, and write the solution yourself before the clock is done.",
      "Everything in the round stays in the tab. You write the Python, run it, and read the result without installing a desktop toolchain first. A second sitting on the next day is part of the practice, because that is when a pattern actually stays.",
      "Start with one company. Read enough of the walkthrough to see the shape of the problem, then sit the timed round the way the real drive will feel. Come back to that same pack until the cases feel familiar with the clock running.",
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
    blurb: "Choose a company pack, sit the timed Python round, and repeat it until the pattern stays.",
    sheets: [
      "Pick one employer and stay with that pack until the questions feel familiar. The useful work is not a tour of every firm in a single evening. Read the walkthrough until the idea is clear, then put it away before you start the clock.",
      "Sit the round the way the drive will feel, with the clock treated as part of the practice rather than a surprise at the end. Write the Python in the browser, run the cases, and leave the walkthrough closed while you are solving.",
      "When a case fails, return to the walkthrough for that single step instead of rereading a whole solution. The note is there to name the missing idea. The next run is where you show you can finish the case without the page open beside you.",
      "Run the same pack again the next day, before you open a second company. The second sitting is the honest one, because you can tell which patterns stayed and which ones only looked familiar while the walkthrough was still fresh.",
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
    blurb: "Pyodide runs CPython in the tab, inside a worker, and the script is never executed on a server.",
    sheets: [
      "Pyodide is CPython compiled to run in the page, so the interpreter behind a script is the real one rather than a small lookalike. The run happens in the tab, and the result is read in that same tab when it finishes.",
      "A worker holds the interpreter, which keeps the page responsive while Pyodide is starting and while a script is running. The editor stays usable. The tab does not have to freeze for the run to reach the end.",
      "A prompt from input() asks on the page, so a script that needs a line from you can still finish in the tab. Matplotlib figures come back inline with the printed output, on the same screen as the editor.",
      "Nothing you type is sent away to be executed on a server. The runtime stays in the tab, on your machine, from the moment the worker finishes starting Pyodide until you close the page and the interpreter goes with it.",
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
    blurb: "The PDF is Python Playground by Adarsh Singh, a short book of the basics that opens from this shelf.",
    sheets: [
      "Adarsh Singh wrote this short PDF for a reader who wants the basics in one pass, then a few harder problems, and projects once those early pages feel solid. The file behind this volume is that book, and it opens whole from the shelf.",
      "The only prerequisite is the curiosity to think a problem through. Go through the pages in order. The basics are already written down, and they are the part to stay with before a harder exercise is worth attempting.",
      "A programming language is a way to give a machine precise instructions. A wish will not make the sandwich, and a vague sentence will not sort a list. The PDF keeps returning to that idea with small examples you can retype yourself.",
      "A version is an update of the same language, with new levels set on top of the ones you already know. The PDF stays with the basics that do not move when a release number changes, so the early pages remain the ones to learn first.",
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
    blurb: "The same compiler stays usable on a phone, with tabs, input(), and the output laid out for a thumb.",
    sheets: [
      "The editor, the run control, and the output stay on one screen when the page is open on a phone. You are not hunting through a desktop layout that has been squeezed until a button sits past the edge of the glass.",
      "Tabs stay within reach of a thumb, and input() still asks on the page, so a prompt is not a dead end on a small screen. You answer it there and keep reading the output underneath the editor.",
      "The layout is built for a phone, rather than a wide window pressed down until the type becomes miserable to read. Open a script you already know, change a single line, and run it while you are away from the desk.",
      "Open the page on a phone when you want to reread a script or check one case before you are back at a larger screen. It is the same compiler you use at the desk. Only the room around the editor was rebuilt for a thumb.",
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
    blurb: "From a keystroke to an inline figure, a worker and Pyodide carry the script back onto the page.",
    sheets: [
      "A keystroke stays in the editor until you ask to run. That run posts the script to a worker that owns the interpreter, so the page you are looking at does not itself have to host the Python process.",
      "Pyodide boots once inside that worker and then stays warm. The next script does not pay the startup cost again, which is why a later run feels shorter than the first one after the tab has already been open.",
      "Matplotlib figures are copied back into the page and drawn with the output, not handed off to a new tab. You see the chart in the same place you saw the printout. That return path is the part this volume is about.",
      "The longer account of this path, from the key you pressed to the figure on the page, lives on the architecture page beside the compiler. This volume is the short walk. The full page names the steps in order.",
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
    blurb: "Write Python in the editor, run it on this machine, and read the output under the script.",
    sheets: [
      "You write the program in the editor and run it on this machine. Output and errors come back under the script, on the same page, so a failed line and a printed result are both in front of you before you change anything.",
      "When the script draws, the figure comes back inline instead of asking you to open a separate window. Matplotlib is the usual way that image is made. The editor stays put above whatever the run just produced.",
      "A link is there when the script is worth keeping. Sending it does not upload the run to a server for someone else to execute. The other person gets this same page, and their own tab is the one that runs the code.",
      "Open the tool from this volume when you are ready to type. There is no separate install between you and the first run. The editor is the page, and the worker is already the place the script will go once you ask.",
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
    blurb: "Matplotlib draws inline under the script, and Power gives a longer run more time when a figure needs it.",
    sheets: [
      "A chart shows up under the script, the way a notebook puts a figure beside the code that made it. You do not leave the page to see it. The image comes back with the text output from that same run.",
      "Load the scientific stack when the script needs NumPy, pandas, or an import heavier than the bare interpreter. Those libraries arrive in the tab with the plotting tools, so a figure that depends on an array can be drawn where you wrote it.",
      "Power gives a longer script more time. Reach for it when a plot, a fit, or a larger array is doing real work and the ordinary limit would stop the run before a figure exists. It is extra time on the same page, not a second tool.",
      "The plot template is the short way in. Open it, run the example, and then change the numbers until the figure is the one you wanted. If that second version takes longer than the sample, Power is the control that gives the run more time.",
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
    blurb: "EOFError, IndentationError, and NameError each have a short note on the cause and a small fix you can run.",
    sheets: [
      "Three stops come up often enough to keep close: EOFError, IndentationError, and NameError. Each note names the line the run halted on and says what that message is pointing at, in a few sentences rather than a chapter.",
      "The note is short on purpose. It says what broke, why it broke, and offers a small fix you can run without rewriting the whole script. When the repair is one indent or one missing name, the page should be about that and nothing more.",
      "Open one of these notes when the run stops and the message is the only clue in front of you. This is not a second course. It is the explanation for the moment of the failure, next to a correction you can try immediately.",
      "The full index sits next to the compiler, so you can move from a stopped run to the matching note without searching the shelf again. Come back to this volume when you want that short version gathered in one place first.",
    ],
  },
  {
    title: "Free Python compiler",
    kind: "Guide",
    href: "/blog/free-python-compiler",
    cloth: "#123a6b",
    width: 36,
    cover: "/library/covers/cover-compiler.jpg",
    detail: "Read in full",
    blurb: "It is free, it stays in the browser, and the script runs on your machine rather than on a server.",
    sheets: [
      "You write a script, press run, and the output comes back under the editor. There is no download standing between the page and that first result. The whole path stays in the tab, which is what free means here.",
      "The interpreter is Pyodide, running in a worker in the tab, which is how a free page can still be CPython. The page on your machine is where the script runs. Closing the tab is what ends that run.",
      "Errors name the line that stopped the script. The notes beside the page say what broke and show a small fix you can run, so you are not left with a traceback and no explanation next to the editor.",
      "When the script is worth passing on, a link opens the same page for the person you send it to. It is still free, still in their browser, and still running on their machine. This volume is the short account of that offer.",
    ],
  },
  {
    title: "NumPy in the tab",
    kind: "Guide",
    href: "/blog/online-python-compiler-with-numpy",
    cloth: "#8a4b12",
    width: 34,
    cover: "/library/covers/cover-plots.jpg",
    detail: "Read in full",
    blurb: "NumPy, pandas, and Matplotlib load in the browser, and the figures draw under the script.",
    sheets: [
      "The scientific stack loads in the browser. NumPy and pandas come in when the script asks for them, so an array or a table does not need a local install before the first import can succeed on the page.",
      "Matplotlib draws the figure under the editor, on the same page, so a plot is part of the run rather than a file you have to go and find. The image returns inline, next to whatever the script printed on that pass.",
      "Power gives a heavier script more time. Use it when a fit or a larger array is doing real work and the ordinary run would end before the numbers are finished. The libraries stay the same. Only the time allowed for them changes.",
      "The plot template is the short way in when you want a figure before you have written your own arrays. Open it, run the example, and then change the numbers. NumPy is the library that sample is already using.",
    ],
  },
  {
    title: "Share a script",
    kind: "Guide",
    href: "/blog/share-python-code-online",
    cloth: "#1e4d6b",
    width: 32,
    cover: "/library/covers/cover-architecture.jpg",
    detail: "Read in full",
    blurb: "A link carries the script, and the other person opens the same page and runs it on their machine.",
    sheets: [
      "Send a link when you want another pair of eyes on something you wrote. The code travels with the URL, so you do not have to paste a file into a chat or ask someone to rebuild the editor from a screenshot.",
      "They open the same page, on their machine, and run what you wrote. The worker in their tab is the one that executes it. You are not asking for the script to be run on a server and sent back as a picture of the output.",
      "Nothing in that handoff needs a remote interpreter. The runtime stays in the tab that opened the link, which is why two people can study the same script without sharing a computer. Each of them runs it locally.",
      "Use the link for a review, for a classmate, or for the next person picking up an example you already ran. They receive the script and the page it runs on. You keep working in the tab where you started.",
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
    blurb: "Every company pack is listed in one place, so you can open a problem, read the walkthrough, and then solve it.",
    sheets: [
      "The packs are gathered as a list, which is the map of the practice rather than the place the code gets written. Filter by firm, find the problem you came for, and open it without walking through every other employer first.",
      "Read the walkthrough first when the pattern is new. It shows the shape of a solution, and it is not a substitute for writing one. Once the idea is familiar, close the note and solve the problem yourself in the editor.",
      "The list is only the list. The editor is where the round actually happens, with the timer and the Python you type. The practice is the move between them: see the problem, attempt it, and look back only if a case fails.",
      "Open the list when you want every problem in view, not a single question someone else already chose. Pick the firm, pick the case, and leave with one sitting you mean to do, rather than a pile you only scrolled past.",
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
    blurb: "Hash and Hashmap plays on the facing page, and the channel is where the rest of the films live.",
    sheets: [
      "One film asks what a nested print in Python actually writes, and the answer plays on the facing page rather than in a block of type.",
      "Another film is the compiler running in the tab. CPython stays on your machine, and the walkthrough plays here instead of sending the script to a server.",
      "A third film follows a compiler built from scratch, from the source you can read to the program that runs. The picture is the lesson. This margin is only the note beside it.",
      "Later films cover voice agents, the Stone Game by the mathematics rather than the usual dynamic program, and a Meesho SDE 1 round on counting subarrays. Each one plays across the fold.",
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
    blurb: "Mentr by Paprly writes on LinkedIn about Loop, the browser compiler, and what has shipped.",
    sheets: [
      "Mentr by Paprly builds Loop, free timed Python practice for company online assessments, and a compiler that runs in the browser. The company is based in Bengaluru. These pages are the about. The profile itself opens on LinkedIn.",
      "Loop is the practice side: company packs, a timed round in the browser, and a walkthrough you can close before you solve the problem yourself. It is for campus drives and for off-campus applications, and it stays free to sit.",
      "The compiler runs CPython in the tab through Pyodide and a worker. Matplotlib figures come back inline under the script. Power gives a longer script more time when a plot or a heavier array needs the room. Nothing in that path runs on a server.",
      "What has shipped is that compiler, the company packs around the practice, inline plots, and the films on Hash and Hashmap. The posts on the company profile are the longer notes. Open LinkedIn for those, and stay here if the about was enough.",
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
  yaw: 0,
  /** 0–1 while a page is turning, so the right hand can sweep the sheet. */
  pageTurn: 0,
  wheel: 0,
  goto: null as WingTarget | null,
  /** The cinema iframe, mapped onto the wall screen. */
  screen: { on: false, transform: "none" },
  /** Cassette under the pointer, in screen pixels. */
  preview: { id: "", x: 0, y: 0, on: false },
};

export function volumeIsExternal(href: string) {
  return href.startsWith("http") || href.endsWith(".pdf");
}
