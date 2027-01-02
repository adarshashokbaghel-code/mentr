import { LEARN_PYTHON_PATH } from "@/lib/learn-python";
import { COMPILER_PATHS, howItWorksPath } from "./paths";
import type { CompilerDef } from "./types";

export const PYTHON_COMPILER: CompilerDef = {
  id: "python",
  language: "Python",
  path: COMPILER_PATHS.python,
  howItWorksPath: howItWorksPath("python"),
  name: "Free Python compiler",
  runtime: { version: "3.14.2", engine: "Pyodide 314.0.7 (CPython compiled to WebAssembly)", download: "≈ 6.3 MB" },

  seo: {
    title: "Free Python Compiler Online — Run Python 3.14 in Browser | Mentr",
    description:
      "Free Python compiler online: write and run real Python 3.14 in your browser. input(), folders & imports, share links, numpy — no install, works on phone and laptop.",
    primaryKeyword: "free python compiler",
    secondaryKeywords: [
      "python compiler",
      "python online compiler",
      "python compiler online",
      "run python online",
      "python interpreter online",
      "online python ide",
      "python editor online",
      "python 3 online compiler",
      "free python compiler",
      "mentr python compiler",
      "share python code online",
      "multi file python online",
    ],
    longTailKeywords: [
      "online python compiler with input",
      "python compiler for mobile",
      "python compiler for android",
      "run python code in browser",
      "online python compiler for students",
      "online python compiler for students india",
      "python playground online",
      "python compiler with numpy",
      "online python ide with folders",
      "pyodide online python",
    ],
    howItWorksTitle: "How We Built a Full Browser Python IDE (Simple + Technical)",
    howItWorksDescription:
      "Architecture of Mentr's online Python IDE: Pyodide, Workers, Monaco, folders + CSV data, Colab-style matplotlib figures, Power mode for ML, share links, Visualize, and interactive input().",
    howItWorksKeywords: [
      "how online python compiler works",
      "browser based python compiler",
      "online python ide architecture",
      "pyodide architecture",
      "python webassembly",
      "matplotlib in browser pyodide",
      "browser python power mode",
      "pyodide input sharedarraybuffer",
      "web worker python",
      "build an online compiler",
      "monaco python browser",
    ],
    howItWorksPublished: "2026-10-07",
    howItWorksUpdated: "2026-12-11",
  },

  landing: {
    heading: "Free Python compiler online — runs on your phone or laptop, not our servers",
    intro: [
      "Mentr's online Python compiler runs real Python 3.14 inside your browser. Your code never goes to a server: Python is downloaded once, then every program runs on your phone or laptop. That makes it fast, private, and free for everyone.",
      "It is built for students and beginners. input() works like a real terminal, errors point to the exact line in plain English, and the layout switches to tabs on a phone so you can practise anywhere.",
    ],
    facts: [
      ["Python 3.14.2", "real CPython, not a lookalike"],
      ["0 servers", "run your code; it stays on your device"],
      ["≈ 6.3 MB", "one-time download, then cached"],
      ["₹0", "free, nothing to install"],
    ],
    features: [
      { title: "Monaco editor", text: "Find, multi-cursor, brackets and Python highlighting — Ctrl/⌘ + Enter to run. Feels like a real IDE, not a textarea." },
      { title: "Folders + real imports", text: "Create folders and files, rename and move them, then use from package.module import name like a real project." },
      { title: "Share link", text: "One click copies a /c/… link. Classmates open it read-only and can Fork to edit on their device." },
      { title: "Open, download, zip", text: "Open a .py, download the active file, or import/export a whole workspace as a zip — all in the browser." },
      { title: "Real input()", text: "When your program asks a question, type the answer right in the output and press Enter, just like a terminal." },
      { title: "Visualize", text: "Step through your program line by line to see how loops and variables change." },
      { title: "numpy, pandas, plots & ML", text: "Import numpy, pandas, matplotlib, scipy or sklearn — packages load automatically. Figures show in Output. Upload CSV to data/. Power mode allows longer runs." },
      { title: "Safe by default", text: "A Stop button, a 15-second limit (or 2 minutes in Power mode) and an output cap mean an infinite loop can't freeze the page." },
    ],
    howTo: [
      { name: "Open the IDE", text: "Open the free Python compiler and start in main.py — or create a new file from the File menu." },
      { name: "Try an Example", text: "Examples menu → pick Matplotlib plot, Pandas + bar chart, or sklearn. Code loads; press Run." },
      { name: "See graphs like Colab", text: "Use matplotlib (plt.show()). Charts render as images in the Output pane under your text." },
      { name: "Upload data", text: "File → Upload data (CSV…) saves under data/. Read with pandas.read_csv(\"data/your.csv\")." },
      { name: "Power mode for ML", text: "Turn on Power in the toolbar for 2-minute runs. File → Load scientific stack prefetches numpy, pandas, matplotlib, scipy, sklearn." },
      { name: "Share or download", text: "Share a link for class, or Export zip / Download .py to keep a local copy." },
    ],
    sections: [
      {
        id: "mobile",
        kicker: "Phone & tablet",
        heading: "A Python compiler for mobile that actually fits the screen",
        paragraphs: [
          "Most online compilers squeeze a desktop layout onto a phone. Here the same compiler switches to tabs: Code, Output, and Files. Pressing Run jumps to the output, and tapping an error line takes you back to the code. Older browsers that need a prefilled Input box also show an Input tab.",
          "It runs in Chrome on Android and Safari on iPhone and iPad, with nothing to install. Text is 16 px on phones so the browser doesn't zoom in when you type.",
        ],
      },
      {
        id: "input",
        kicker: "input()",
        heading: "An online Python compiler with input() that feels like a terminal",
        paragraphs: [
          "Many browser compilers make you type every answer into a box before you press Run. On modern browsers this compiler pauses your program at input() and waits for you to type, so quizzes, games and calculators work the way they do on a laptop.",
          "On older browsers that can't pause, an Input box appears instead: write one answer per line, in order, and they are fed to input() as your program runs.",
        ],
      },
      {
        id: "compiler-or-interpreter",
        kicker: "Good to know",
        heading: "Is it a Python compiler or an interpreter?",
        paragraphs: [
          "Both, in a way. CPython first compiles your code into bytecode, then its interpreter runs that bytecode. \"Online Python compiler\" is simply the name most people search for. What runs here is the standard CPython 3.14 interpreter, compiled to WebAssembly so the browser can run it.",
        ],
      },
      {
        id: "vs-others",
        kicker: "Pick the right tool",
        heading: "Free Python compiler: browser IDE vs server playground",
        paragraphs: [
          "Most free Python compilers fall into two buckets. Server playgrounds send your code to a remote machine, run it, and paste the output back. That is fine for tiny snippets, but queues, limits, and privacy policies vary by site.",
          "Mentr is a browser compiler: Python downloads once (~6 MB), then Run happens on your device. Your homework does not sit in a random server log unless you choose Share. You still get a real editor, folders, and input() that pauses like a terminal.",
        ],
        bullets: [
          "Choose a server compiler when you need only three lines and do not care about input() or files.",
          "Choose a browser IDE when you practise daily, use input(), or build small multi-file projects.",
          "Choose desktop Python when you need pip, tkinter, or huge datasets.",
        ],
      },
    ],
    examples: [],
    limits: [
      "Windows and graphics libraries such as tkinter and turtle don't work in a browser.",
      "matplotlib / seaborn figures render as images in Output (like Colab). Interactive Plotly widgets are not supported yet.",
      "Only packages built for Pyodide can be imported; pip install isn't available. No CUDA / large neural-net training in the browser.",
      "Default runs stop after 15 seconds; Power mode allows up to 2 minutes for data and ML scripts.",
      "Once you log in, code and uploaded data are saved to your Mentr account.",
    ],
    learnCta: {
      title: "New to Python? Learn it free, then practise here",
      text: "Mentr's free Python course has short lessons, runnable examples, practice questions, five projects and a certificate.",
      label: "Start the free Python course",
      href: LEARN_PYTHON_PATH,
    },
  },

  faqs: [
    {
      question: "Where can I find a free Python compiler online?",
      answer:
        "Mentr’s free Python compiler at mentr.in/openpythoncompiler runs real Python 3.14 in your browser with nothing to install. You can also use friendly URLs such as mentr.in/free-python-compiler or mentr.in/online-compiler/python-programming — they all open the same IDE.",
    },
    {
      question: "Is this online Python compiler free?",
      answer: "Yes. It is free, with nothing to install. You can try it straight away, then log in with a free Mentr account to keep running code. Because your code runs on your own device, there is no server cost per run.",
    },
    {
      question: "Which Python version does it use?",
      answer: "Python 3.14.2. It is the real CPython interpreter, compiled to WebAssembly by the Pyodide project (version 314.0.7), so the language and standard library behave like Python on a laptop.",
    },
    {
      question: "Does it support input()?",
      answer: "Yes. On modern browsers your program pauses at input() and you type the answer straight into the output, then press Enter. On older browsers an Input box appears where you write one answer per line before running.",
    },
    {
      question: "Is my code sent to a server?",
      answer: "Your code never runs on a server. The page downloads the Python runtime once and your program runs entirely inside your browser. When you are logged in, your files are saved to your Mentr account so you can open them later. Packages such as numpy are downloaded from a CDN the first time you import them; the download doesn't include your code.",
    },
    {
      question: "Can I use it on my phone?",
      answer: "Yes. It works in Chrome on Android and Safari on iPhone and iPad. On small screens it switches to Code, Output and Files tabs with a Run button near your thumb. Older browsers also show an Input tab. The first visit downloads about 6.3 MB; after that it loads from cache.",
    },
    {
      question: "Can I use numpy, pandas or other libraries?",
      answer:
        "Yes, for packages built for Pyodide. 357 are available, including numpy, pandas, matplotlib, scipy, scikit-learn and sympy. They load automatically when you import them. File → Load scientific stack prefetches the common ML set. pip install, tkinter and turtle are not available.",
    },
    {
      question: "Do matplotlib plots show in the compiler?",
      answer:
        "Yes. After Run, figures are captured as PNGs and shown inline in Output (Colab-style). Try Examples → Matplotlib plot. Interactive Plotly widgets are not supported yet.",
    },
    {
      question: "Why did my program stop after 15 seconds?",
      answer:
        "Default runs stop at 15 seconds so an infinite loop can't freeze your browser. Turn on Power in the toolbar for up to 2 minutes (data & ML). Time spent waiting for input() does not count. You can press Stop at any time.",
    },
    {
      question: "Will my code be saved?",
      answer: "Yes. It autosaves as you type, and once you log in your files are saved to your account. To keep a copy or move it to another device, use Download to save main.py.",
    },
    {
      question: "How does a Python compiler run inside a browser?",
      answer: "Python itself is compiled to WebAssembly, a fast format every modern browser can run. Your program runs in a background Web Worker so the page stays smooth. We explain the full architecture, step by step, in our engineering write-up.",
    },
    {
      question: "How do I fix Python errors like EOFError or IndentationError?",
      answer:
        "Open the error guides under the compiler (EOFError, IndentationError, NameError, SyntaxError, TypeError, ZeroDivisionError). Each page shows a broken and fixed example you can load into this IDE with one click.",
    },
  ],

  blogSlugs: [
    "free-python-compiler",
    "how-to-run-python-code-online",
    "best-free-online-python-compiler-for-beginners",
    "online-python-compiler-with-input",
    "python-compiler-for-mobile",
    "online-python-compiler-for-students-india",
    "online-python-ide",
    "online-python-compiler-with-numpy",
    "multi-file-python-online",
    "is-python-compiled-or-interpreted",
  ],
};
