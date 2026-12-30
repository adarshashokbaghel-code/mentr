import type { ArticleContent } from "./types";

const COMPILER = "/openpythoncompiler";
const HOW = "/openpythoncompiler/how-it-works";
const COURSE = "/learnpython";

function related(extra: { label: string; href: string }[] = []) {
  return [
    { label: "Online Python compiler (free IDE)", href: COMPILER },
    { label: "How the browser Python IDE works", href: HOW },
    { label: "Learn Python free", href: COURSE },
    ...extra,
  ];
}

const AUTHOR = "Mentr Engineering";
const PUBLISHED = "2026-11-25";

export const COMPILER_SEO_NOV2026: Record<string, ArticleContent> = {
  "free-python-compiler": {
    slug: "free-python-compiler",
    publishedAt: "2026-12-02",
    updatedAt: "2026-12-02",
    readTimeMinutes: 12,
    author: AUTHOR,
    intro:
      "If you google “free python compiler” you get a mix of server playgrounds, tutorial sites, and full browser IDEs. Most pages rank because the URL says online-compiler/python and the title repeats free ten times — not because the tool is better. This guide is written for students and parents in India who just want to run real homework without installing Python: what to check, what to avoid, and why Mentr built a browser-based compiler instead of another server sandbox.",
    sections: [
      {
        heading: "What people mean by “free Python compiler”",
        blocks: [
          {
            type: "paragraph",
            text: "Strictly speaking CPython compiles your .py file to bytecode, then interprets it. Nobody searches for bytecode — they search for a place to paste three lines and press Run. A free Python compiler, in practice, is any web page that lets you execute Python without paying and without installing Anaconda on a school laptop.",
          },
          {
            type: "paragraph",
            text: "The confusing part is architecture. Some sites run your code on their servers (you upload, they execute, you read stdout). Others download Python into your tab once and run locally with WebAssembly. Both show up for the same keyword. The UX feels similar for print(\"hello\"), but diverges fast when you use input(), multiple files, or numpy.",
          },
          {
            type: "image",
            src: "/blog/blog-online-python-ide.jpg",
            alt: "Free Python compiler with editor, folders, and Run output in the browser",
            caption: "A serious free Python compiler looks like an IDE — not only a single textarea and a Run button.",
          },
        ],
      },
      {
        heading: "Server compiler vs browser compiler",
        blocks: [
          {
            type: "table",
            caption: "Two common designs for a free online Python compiler",
            headers: ["Question", "Server playground", "Browser compiler (Mentr)"],
            rows: [
              ["Where does code run?", "Their VM", "Your phone / laptop tab"],
              ["Privacy", "Code leaves your device", "Stays local unless you Share"],
              ["input()", "Often broken or fake", "Pauses like a terminal"],
              ["Multi-file imports", "Sometimes", "Folders + from pkg.mod import …"],
              ["Cold start", "Queue / API latency", "One ~6 MB download, then fast"],
              ["Works offline after load", "No", "Often yes (cached runtime)"],
            ],
          },
          {
            type: "paragraph",
            text: "Tutorial platforms with URLs like /online-compiler/python-programming usually wrap a server runner so lessons can grade answers centrally. That is a good fit for their course funnel. It is a weaker fit if you are practising CBSE-style programs with input() or building a tiny package for a holiday project.",
          },
          {
            type: "callout",
            title: "Honest trade-off",
            text: "Server compilers can offer pip and long runtimes because they control the machine. Browser compilers trade that for privacy and instant reruns after the first load. Pick based on what you are doing today, not brand loyalty.",
          },
        ],
      },
      {
        heading: "A checklist before you trust a free compiler",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Run a three-line program with input() — does it wait for your answer in the output?",
              "Trigger a SyntaxError on purpose — does the message name the line number you actually edited?",
              "Open the page on your phone — can you reach Run without zooming?",
              "Import numpy or another package you need for school — does it load or fail silently?",
              "Read the privacy line — does it say code is executed on a server? If yes, treat it like uploading homework.",
              "Check whether core features sit behind a paywall — many “free” tools are freemium.",
            ],
          },
          {
            type: "paragraph",
            text: "If a site passes only the first bullet with a fake input box that pre-collects answers, it is still a playground, not an exam-style environment.",
          },
        ],
      },
      {
        heading: "What Mentr’s free Python compiler is optimized for",
        blocks: [
          {
            type: "paragraph",
            text: "We built mentr.in/openpythoncompiler for daily practice and light data work: Monaco editor, folders, CSV upload under data/, share links, zip import/export, Visualize for debugging loops, Colab-style matplotlib figures in Output, and real CPython 3.14 via Pyodide. Packages such as numpy, pandas, and sklearn load when you import them. Default runs stop at 15 seconds; Power mode allows up to 2 minutes. Waiting on input() does not eat that budget.",
          },
          {
            type: "code",
            code: "name = input(\"Your name? \")\nprint(f\"Hello, {name}!\")",
          },
          {
            type: "paragraph",
            text: "Friendly URLs redirect to the same IDE: /free-python-compiler, /python-compiler, /online-python-compiler, and /online-compiler/python-programming. We added them so search snippets and classroom slides can use plain English paths without splitting SEO equity.",
          },
          {
            type: "cta",
            title: "Run Python now — free, in your browser",
            text: "Opens the browser IDE. First visit downloads Python once; later visits reuse cache.",
            label: "Open the free Python compiler",
            href: COMPILER,
          },
        ],
      },
      {
        heading: "When you should install Python instead",
        blocks: [
          {
            type: "list",
            ordered: false,
            items: [
              "You need pip install for a package outside the Pyodide set.",
              "Your assignment uses tkinter, turtle, or desktop-only libraries.",
              "You are processing large CSV files or training models for hours.",
            ],
          },
          {
            type: "paragraph",
            text: "For Class 6–12 drills, coding club homework, and foundation-year labs, the browser compiler is usually enough. Graduate to a local install when the syllabus explicitly requires it.",
          },
          {
            type: "cta",
            title: "Want structure, not just a blank file?",
            text: "Mentr Learn’s free Python path uses the same runtime under the lessons.",
            label: "Start Learn Python",
            href: COURSE,
          },
        ],
      },
      {
        heading: "How to help this page rank (for teachers sharing links)",
        blocks: [
          {
            type: "paragraph",
            text: "Search engines reward clear intent match: use anchor text like “free Python compiler” instead of “click here”. Link to https://mentr.in/openpythoncompiler or the /free-python-compiler shortcut. If you maintain a school resource page, one paragraph on browser vs server compilers plus the checklist above is enough — copy-paste is fine with attribution.",
          },
          {
            type: "paragraph",
            text: "We keep the long-form guide here on the blog and the tool on /openpythoncompiler so Google sees both a product page and supporting articles — the pattern tutorial sites use, but with an IDE that actually runs on the student’s device.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is there a completely free Python compiler?",
        answer:
          "Yes. Mentr’s Python compiler is free. Open the page, write code, press Run, and log in with a free account to keep going. Optional share links publish a snapshot you choose — they are not automatic.",
      },
      {
        question: "What is the difference between a Python compiler and an online Python IDE?",
        answer:
          "People use both phrases for the same need. An IDE adds folders, editor features, and project export. Mentr’s page is both: compiler execution plus IDE layout.",
      },
      {
        question: "Why do some Python compiler URLs say online-compiler/python-programming?",
        answer:
          "It is a common SEO slug on course platforms. Mentr redirects that path to the same browser IDE so bookmarks and old links still work.",
      },
      {
        question: "Does the Mentr compiler work for CBSE Computer Science practice?",
        answer:
          "It runs standard CPython behaviour for console programs, input(), and many imports. Exam day may require the school’s offline setup — use this for practice and understanding errors.",
      },
    ],
    relatedLinks: related([
      { label: "Best free online Python compiler for beginners (checklist)", href: "/blog/best-free-online-python-compiler-for-beginners" },
      { label: "Online Python compiler with input()", href: "/blog/online-python-compiler-with-input" },
      { label: "How the browser Python IDE works", href: HOW },
    ]),
  },

  "online-python-ide": {
    slug: "online-python-ide",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 8,
    author: AUTHOR,
    intro:
      "An online Python IDE is more than a Run button. Students searching for an online Python IDE want an editor that feels serious, folders for real imports, a way to share work, and code that runs without installing Python. This guide explains what that stack looks like in 2026, and how Mentr’s free browser IDE covers it.",
    sections: [
      {
        heading: "Compiler vs IDE — what people actually mean",
        blocks: [
          {
            type: "image",
            src: "/blog/blog-online-python-ide.jpg",
            alt: "Online Python IDE with folder tree, code editor, and output panel",
            caption: "A browser Python IDE: explorer + Monaco editor + Run/output — not just a single textarea.",
          },
          {
            type: "paragraph",
            text: "Search engines still rank “online Python compiler” highest, but the intent behind “online Python IDE” is clearer: multi-file projects, find/replace, share, download. A playground that only has one box labelled main.py is a compiler UI. An IDE adds structure.",
          },
          {
            type: "table",
            caption: "Compiler UI vs online Python IDE",
            headers: ["Need", "Basic compiler", "Online IDE"],
            rows: [
              ["Editor", "Textarea", "Monaco / VS Code–class editing"],
              ["Files", "One buffer", "Folders, rename, move"],
              ["Imports", "Single file", "from package.module import …"],
              ["Share", "Copy-paste", "Permalink /c/…"],
              ["Portable project", "Download one .py", "Zip import/export"],
            ],
          },
        ],
      },
      {
        heading: "What to look for in a free online Python IDE",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Real CPython in the browser (not a toy subset) so errors match school/college exams.",
              "Interactive input() that pauses like a terminal.",
              "Folders and package-style imports for Class 11–12 and early college work.",
              "Share link so a teacher can open the exact snapshot.",
              "Works on phone tabs as well as laptop split panes.",
              "No forced sign-up for the first Run.",
            ],
          },
          {
            type: "callout",
            title: "Privacy note",
            text: "In a browser-based IDE, Run executes on the student’s device. Share links store a snapshot you choose to publish — they are not a live sync of every keystroke.",
          },
        ],
      },
      {
        heading: "How Mentr’s online Python IDE is put together",
        blocks: [
          {
            type: "paragraph",
            text: "Mentr runs CPython 3.14 via Pyodide (WebAssembly) inside a Web Worker. The UI is Monaco plus a file explorer. Pressing Run mounts the workspace into an in-memory filesystem so imports resolve. Examples, zip IO, and Share sit on top of that engine.",
          },
          {
            type: "cta",
            title: "Try the IDE in one click",
            text: "Open the free online Python IDE — Examples → Folders + imports is the fastest demo.",
            label: "Open online Python IDE",
            href: COMPILER,
          },
        ],
      },
      {
        heading: "Five-minute classroom walkthrough",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Open the IDE and pick Examples → Folders + imports.",
              "Run. Show greetings/ and maths/ in the explorer.",
              "Rename a module and fix the import if needed.",
              "Share the link; open it in an incognito window (read-only).",
              "Fork, then Export zip for the student’s pen drive.",
            ],
          },
          {
            type: "paragraph",
            text: "For the engineering deep dive — Workers, SharedArrayBuffer, share API — use the how-it-works article linked below. It has a simple session brief and a full technical path.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is an online Python IDE the same as an online Python compiler?",
        answer:
          "People use both phrases. Technically a compiler/interpreter runs code; an IDE adds editor quality, files, and project tools. Mentr’s product is an online Python IDE built on a browser CPython runtime.",
      },
      {
        question: "Do I need to install Python?",
        answer: "No. The first visit downloads the WebAssembly runtime once; later visits use the browser cache.",
      },
      {
        question: "Can I use folders and imports?",
        answer: "Yes. Create folders and files, then import across packages. Zip import/export is supported for whole projects.",
      },
    ],
    relatedLinks: related([
      { label: "Share Python code online", href: "/blog/share-python-code-online" },
      { label: "Python in the browser (WebAssembly)", href: "/blog/python-in-browser-webassembly" },
    ]),
  },

  "share-python-code-online": {
    slug: "share-python-code-online",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 7,
    author: AUTHOR,
    intro:
      "Emailing main.py fails in class. WhatsApp strips formatting. Screenshots hide bugs. The search “share Python code online” is students and teachers looking for a link that opens the same program, runnable, without GitHub. Here is a clean pattern that works on school Wi‑Fi.",
    sections: [
      {
        heading: "Why copy-paste breaks homework review",
        blocks: [
          {
            type: "image",
            src: "/blog/blog-share-python-code.jpg",
            alt: "Share Python code online with a short browser link between two devices",
            caption: "A share link carries the snapshot — editor, folders, and stdin — to another browser.",
          },
          {
            type: "list",
            items: [
              "Indentation dies in chat apps.",
              "Teachers cannot Run the student’s exact version.",
              "Multi-file projects do not fit in one message.",
              "Drive links still require the reviewer to install or re-upload.",
            ],
          },
        ],
      },
      {
        heading: "What a good share link must include",
        blocks: [
          {
            type: "table",
            caption: "Minimum payload for sharing Python online",
            headers: ["Piece", "Why"],
            rows: [
              ["Active file content", "What they were editing"],
              ["Full workspace (optional)", "Packages and imports"],
              ["stdin sample", "So input() demos replay"],
              ["Short URL", "Easy to read aloud in class"],
              ["Read-only + fork", "Prevent accidental edits; allow practice"],
            ],
          },
          {
            type: "paragraph",
            text: "Mentr’s Share button posts a snapshot to /api/python-compiler/share and returns /c/<id>. Opening the link loads the online Python IDE in read-only mode. Fork unlocks editing on the viewer’s device.",
          },
        ],
      },
      {
        heading: "How to share from Mentr in 20 seconds",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Open the online Python compiler and finish your program (folders included).",
              "Click Share — the link is copied.",
              "Paste into Classroom, WhatsApp, or email.",
              "Recipient opens /c/…, presses Run, then Fork if they need to change it.",
            ],
          },
          {
            type: "cta",
            title: "Create a share link now",
            text: "Write a tiny program, hit Share, and open the link in another tab to see read-only + Fork.",
            label: "Open compiler and Share",
            href: COMPILER,
          },
        ],
      },
      {
        heading: "Share vs GitHub vs Colab for school",
        blocks: [
          {
            type: "paragraph",
            text: "GitHub is right for portfolios. Colab is right for notebooks and GPUs. For Class 8–12 homework and lab viva prep, a one-click share into a browser IDE wins on friction: the viewer can Run it straight away.",
          },
          {
            type: "callout",
            title: "Safety",
            text: "Only share what you intend to publish. Treat the link like a document you emailed — anyone with it can open the snapshot.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How do I share Python code online without GitHub?",
        answer:
          "Use a browser IDE that creates a snapshot link. In Mentr, click Share to copy a /c/… URL that opens the same code (and folders) in another browser.",
      },
      {
        question: "Can the other person edit my code?",
        answer: "Shared links open read-only. They can Fork to edit a copy on their device without changing your snapshot.",
      },
      {
        question: "Does sharing upload my code to run on a server?",
        answer:
          "The snapshot is stored so the link can reload. Running still happens in the viewer’s browser via WebAssembly, not as remote code execution on a shared container farm.",
      },
    ],
    relatedLinks: related([
      { label: "Online Python IDE guide", href: "/blog/online-python-ide" },
      { label: "Online Python compiler with input()", href: "/blog/online-python-compiler-with-input" },
    ]),
  },

  "python-in-browser-webassembly": {
    slug: "python-in-browser-webassembly",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 9,
    author: AUTHOR,
    intro:
      "“Python in the browser” sounds like marketing until you see WebAssembly. This article is the GEO-friendly technical explainer for builders and advanced students: how CPython becomes a .wasm binary, why a Web Worker matters, and how an online Python compiler stays free at classroom scale.",
    sections: [
      {
        heading: "The short architecture",
        blocks: [
          {
            type: "image",
            src: "/blog/blog-python-in-browser.jpg",
            alt: "Diagram of Python running in the browser with WebAssembly and a Web Worker",
            caption: "Ship CPython once as WebAssembly, run it in a Worker, keep the UI thread free.",
          },
          {
            type: "list",
            ordered: true,
            items: [
              "Compile CPython to WebAssembly (Pyodide).",
              "Load it in a Web Worker so infinite loops don’t freeze the tab.",
              "Bridge stdout/stderr/stdin to the page.",
              "Optionally mount a virtual filesystem for multi-file imports.",
            ],
          },
          {
            type: "paragraph",
            text: "Mentr self-hosts Pyodide 314.0.7 (CPython 3.14.2) under /pyodide/v314.0.7/ with immutable caching, and falls back to jsDelivr if needed.",
          },
        ],
      },
      {
        heading: "Why this beats a container per Run click",
        blocks: [
          {
            type: "table",
            caption: "Server sandbox vs browser WASM",
            headers: ["", "Server containers", "Browser Pyodide"],
            rows: [
              ["Who pays for CPU", "You, per click", "Student’s device"],
              ["Latency", "Network RTT", "In-process after first load"],
              ["input()", "Request/response chat", "SharedArrayBuffer pause"],
              ["Abuse surface", "RCE sandboxing job", "WASM sandbox in the browser"],
            ],
          },
          {
            type: "callout",
            title: "Session line",
            text: "“We don’t run strangers’ homework on our servers. We ship the interpreter once.”",
          },
        ],
      },
      {
        heading: "input() and SharedArrayBuffer",
        blocks: [
          {
            type: "paragraph",
            text: "Python expects blocking stdin. Browsers are async. The worker blocks on Atomics.wait against a SharedArrayBuffer while the page writes the typed line and notifies. That requires cross-origin isolation headers on the compiler routes.",
          },
          {
            type: "cta",
            title: "Read the full build notes",
            text: "Simple demo script + technical deep dive, including Monaco, folders, and share API.",
            label: "Open how it works",
            href: HOW,
          },
        ],
      },
      {
        heading: "Limits you should mention on stage",
        blocks: [
          {
            type: "list",
            items: [
              "First visit downloads ~6.3 MB gzipped.",
              "No tkinter/turtle windows.",
              "Only packages built for Pyodide/WASM.",
              "15 s run cap in the public compiler.",
            ],
          },
          {
            type: "cta",
            title: "See it running",
            text: "Open the free compiler and press Run on the Folders + imports example.",
            label: "Open Python compiler",
            href: COMPILER,
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is Pyodide?",
        answer: "An open-source port of CPython to WebAssembly, so real Python runs inside a browser tab.",
      },
      {
        question: "Is browser Python slower than installed Python?",
        answer: "Startup has a one-time download. Short student programs feel instant afterward. Heavy numeric jobs still belong on a laptop install or Colab.",
      },
      {
        question: "Can I build my own online Python compiler this way?",
        answer:
          "Yes: Worker + Pyodide + UI is the core. Mentr’s how-it-works page documents the production details we use in class demos.",
      },
    ],
    relatedLinks: related([
      { label: "Online Python IDE", href: "/blog/online-python-ide" },
      { label: "Is Python compiled or interpreted?", href: "/blog/is-python-compiled-or-interpreted" },
    ]),
  },

  "online-python-compiler-for-students-india": {
    slug: "online-python-compiler-for-students-india",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 8,
    author: AUTHOR,
    intro:
      "Parents and students in India search for an online Python compiler that works on a phone, survives patchy Wi‑Fi after the first load, needs no credit card, and matches what CBSE / state-board labs expect from CPython. This GEO guide is written for that intent — Bengaluru, Delhi NCR, Mumbai, Hyderabad, and every Tier-2 school lab with Chromebooks.",
    sections: [
      {
        heading: "What Indian school searches usually want",
        blocks: [
          {
            type: "image",
            src: "/blog/blog-python-compiler-students-india.jpg",
            alt: "Students in India using an online Python compiler on phone and laptop",
            caption: "Same compiler on phone tabs and laptop split view — common in Indian school and coaching setups.",
          },
          {
            type: "list",
            items: [
              "No install on shared school PCs.",
              "Works on Android Chrome for tuitions at home.",
              "input() for the Class 11–12 practical-style programs.",
              "Clear errors before the viva.",
              "A link to show the teacher (share) instead of a pendrive.",
            ],
          },
        ],
      },
      {
        heading: "Checklist for an online Python compiler for students",
        blocks: [
          {
            type: "table",
            caption: "Student checklist (India)",
            headers: ["Check", "Why it matters"],
            rows: [
              ["Free, quick to start", "Labs and borrowed phones"],
              ["CPython version shown", "Matches textbook examples"],
              ["Mobile tabs", "Homework on the commute"],
              ["Folders + imports", "Projects beyond one file"],
              ["Share link", "Submit without WhatsApp indent bugs"],
              ["Offline-ish after cache", "Second open works on weak Wi‑Fi"],
            ],
          },
          {
            type: "paragraph",
            text: "Mentr’s compiler ticks those boxes and pairs with a free Learn Python path if the student needs lessons, not only a Run button.",
          },
        ],
      },
      {
        heading: "Suggested practice flow for board practicals",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Type the program in the online compiler (or Import a .py from the lab).",
              "Run with sample input() answers.",
              "Use Visualize if a loop is confusing.",
              "Share the link with the teacher or Export zip for the record file.",
            ],
          },
          {
            type: "cta",
            title: "Open the free student compiler",
            text: "No app store. No card. Works in Chrome on Android and on lab desktops.",
            label: "Start coding Python online",
            href: COMPILER,
          },
        ],
      },
      {
        heading: "When to install Python anyway",
        blocks: [
          {
            type: "paragraph",
            text: "Install desktop Python for tkinter GUIs, long data jobs, or pip packages outside the Pyodide set. For everyday Class 9–12 practice and coaching homework, the browser IDE is enough.",
          },
          {
            type: "cta",
            title: "Prefer guided lessons?",
            text: "Short free Python course with the same browser runtime underneath.",
            label: "Learn Python free",
            href: COURSE,
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the best free online Python compiler for students in India?",
        answer:
          "One that runs real CPython in the browser, supports input(), works on phones, and needs no paid account. Mentr’s online Python compiler is built for that school and coaching use case.",
      },
      {
        question: "Can I use it offline?",
        answer:
          "After the first visit caches the runtime, many reloads work with weak connectivity. Fully offline first installs still need a download.",
      },
      {
        question: "Is this allowed for CBSE practical practice?",
        answer:
          "It is a practice environment using standard CPython behaviour. Always follow your school’s exam rules for the official practical exam day.",
      },
    ],
    relatedLinks: related([
      { label: "Python compiler for mobile", href: "/blog/python-compiler-for-mobile" },
      { label: "Best free online Python compiler for beginners", href: "/blog/best-free-online-python-compiler-for-beginners" },
    ]),
  },

  "online-python-compiler-with-numpy": {
    slug: "online-python-compiler-with-numpy",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 6,
    author: AUTHOR,
    intro:
      "Many “free online Python compilers” fail the moment you type import numpy. Students searching online Python compiler with numpy want arrays without Anaconda. Here is how browser compilers load scientific packages, and how to try it safely.",
    sections: [
      {
        heading: "Why numpy is the deal-breaker keyword",
        blocks: [
          {
            type: "paragraph",
            text: "School projects, polytechnic labs, and first-year engineering all hit numpy early. If the compiler only has the standard library, students bounce to Colab — even when they only needed five lines.",
          },
          {
            type: "code",
            code: "import numpy as np\n\na = np.array([1, 2, 3, 4])\nprint(a.mean(), a.std())",
          },
        ],
      },
      {
        heading: "How browser compilers install numpy",
        blocks: [
          {
            type: "paragraph",
            text: "Pyodide-based compilers detect imports and fetch WASM-built wheels (often from a CDN) on first use, then cache them. That is not the same as pip on your laptop — only packages built for the Pyodide distribution work.",
          },
          {
            type: "callout",
            title: "Mentr behaviour",
            text: "On Run, the worker calls loadPackagesFromImports. Status shows package prep. Hundreds of packages including numpy, pandas, scipy, and sympy are available.",
          },
          {
            type: "cta",
            title: "Run numpy in your browser",
            text: "Paste the snippet above into the free compiler and press Run. First numpy fetch is cached afterward.",
            label: "Open Python compiler",
            href: COMPILER,
          },
        ],
      },
      {
        heading: "When Colab is still better",
        blocks: [
          {
            type: "list",
            items: [
              "GPU / long training loops",
              "Huge CSVs that should not live in a browser tab",
              "Packages not built for Pyodide",
            ],
          },
          {
            type: "paragraph",
            text: "For homework-sized numpy, a browser IDE is faster to open and easier to Share with a teacher.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Does the online Python compiler support numpy?",
        answer: "Mentr’s does. Import numpy and Run — the package downloads once into the browser cache.",
      },
      {
        question: "Can I pip install anything?",
        answer: "No. Only packages available in the Pyodide build. Unsupported imports raise ModuleNotFoundError with an explanation.",
      },
    ],
    relatedLinks: related([
      { label: "Online Python IDE", href: "/blog/online-python-ide" },
      { label: "How Python runs in the browser", href: "/blog/python-in-browser-webassembly" },
    ]),
  },

  "multi-file-python-online": {
    slug: "multi-file-python-online",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 7,
    author: AUTHOR,
    intro:
      "Single-file demos teach syntax. Multi-file Python online teaches packages — the skill viva and internships actually need. If you searched for folders, modules, or “import from another file online”, this walkthrough is for you.",
    sections: [
      {
        heading: "The first multi-file program",
        blocks: [
          {
            type: "paragraph",
            text: "Create a greetings folder with hello.py, a maths folder with score.py, and a main.py that imports both. In Mentr, Examples → Folders + imports builds that layout for you.",
          },
          {
            type: "code",
            code: "from greetings.hello import hello\nfrom maths.score import average\n\nprint(hello(\"Aarav\"))\nprint(\"Average\", average([18, 20, 16]))",
          },
          {
            type: "cta",
            title: "Load the folders example",
            text: "One click seeds the workspace. Press Run, then rename or move a file to see the explorer tools.",
            label: "Open compiler",
            href: COMPILER,
          },
        ],
      },
      {
        heading: "Zip import/export for labs",
        blocks: [
          {
            type: "paragraph",
            text: "Export zip downloads the workspace. Import zip rebuilds folders in the browser. That is the pendrive workflow without USB drivers on locked school images.",
          },
          {
            type: "list",
            items: [
              "Rename and Move keep imports honest — update paths when you relocate modules.",
              "Share sends the whole snapshot, not just main.py.",
              "__init__.py files mark packages the way CPython expects.",
            ],
          },
        ],
      },
      {
        heading: "Teaching tip",
        blocks: [
          {
            type: "callout",
            title: "Session line",
            text: "“A compiler becomes an IDE when files, share, and editor quality exist.”",
          },
          {
            type: "cta",
            title: "Architecture for your talk",
            text: "Simple demo script + technical Worker/FS notes on one page.",
            label: "How it works",
            href: HOW,
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Can I import from another file in an online Python compiler?",
        answer:
          "Yes if the IDE mounts multiple files into the runtime. Mentr’s explorer + Run path supports package-style imports across folders.",
      },
      {
        question: "Do I need __init__.py?",
        answer: "For regular packages in this workspace model, empty __init__.py files are included in the demo layout so imports behave like desktop CPython.",
      },
    ],
    relatedLinks: related([
      { label: "Online Python IDE", href: "/blog/online-python-ide" },
      { label: "Share Python code online", href: "/blog/share-python-code-online" },
    ]),
  },
};
