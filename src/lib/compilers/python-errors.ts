import { COMPILER_PATHS } from "./paths";

export type PythonErrorGuide = {
  slug: string;
  name: string;
  title: string;
  description: string;
  keyword: string;
  summary: string;
  causes: string[];
  fixes: string[];
  broken: { label: string; code: string; stdin?: string };
  fixed: { label: string; code: string; stdin?: string };
};

/** Beginner-facing Python error guides that deep-link into the online compiler. */
export const PYTHON_ERROR_GUIDES: PythonErrorGuide[] = [
  {
    slug: "eoferror",
    name: "EOFError",
    title: "Python EOFError: EOF when reading a line — fix guide",
    description:
      "Why online Python compilers raise EOFError on input(), how to fix it, and a runnable example in Mentr’s free browser IDE.",
    keyword: "python eoferror eof when reading a line",
    summary:
      "EOFError means input() asked for a line, but nothing was left to read. On an online compiler that usually means the Input box was empty, or you pressed Run without answering when the program paused.",
    causes: [
      "Your program calls input() but you left the Input tab empty (fallback mode).",
      "You closed the page or pressed Stop while input() was waiting.",
      "You pasted a program that expects more lines of input than you provided.",
    ],
    fixes: [
      "On Mentr, prefer interactive mode: when the program pauses, type in the Output pane and press Enter.",
      "If you see an Input box, write one answer per line, in the same order as each input() call.",
      "Count how many input() calls you have and match that many lines before Run.",
    ],
    broken: {
      label: "Broken — no input provided",
      code: 'name = input("Your name: ")\nprint("Hello,", name)\n',
    },
    fixed: {
      label: "Fixed — answers ready",
      code: 'name = input("Your name: ")\nprint("Hello,", name)\n',
      stdin: "Aarav\n",
    },
  },
  {
    slug: "indentationerror",
    name: "IndentationError",
    title: "Python IndentationError — how to fix it online",
    description:
      "Fix Python IndentationError and unexpected indent with a clear example you can run in Mentr’s free online Python compiler.",
    keyword: "python indentationerror fix",
    summary:
      "Python uses indentation (spaces) to mark blocks. An IndentationError means a line is indented too much, too little, or mixed with tabs in a way the interpreter rejects.",
    causes: [
      "Missing indent after if, for, while, def, or class.",
      "Mixing tabs and spaces in the same file.",
      "An extra space before a top-level statement.",
    ],
    fixes: [
      "Always indent the body of if / for / while / def with 4 spaces.",
      "Keep every line in the same block at the same indent level.",
      "In Mentr’s editor, use Tab to indent consistently (spaces under the hood).",
    ],
    broken: {
      label: "Broken — missing indent",
      code: 'age = 15\nif age >= 13:\nprint("Teenager")\n',
    },
    fixed: {
      label: "Fixed — indented block",
      code: 'age = 15\nif age >= 13:\n    print("Teenager")\n',
    },
  },
  {
    slug: "nameerror",
    name: "NameError",
    title: "Python NameError: name is not defined — fix guide",
    description:
      "What NameError means in Python, common beginner causes, and a fixed example you can run in the free online Python compiler.",
    keyword: "python nameerror name is not defined",
    summary:
      "NameError means you used a variable or function name that Python has not seen yet — a typo, a missing assignment, or using it before it is created.",
    causes: [
      "Typo in a variable name (total vs totol).",
      "Using a variable before assigning it.",
      "Forgetting to import a name from a module.",
    ],
    fixes: [
      "Assign the variable before you print or use it.",
      "Check spelling — names are case-sensitive (Score ≠ score).",
      "Import modules before using them: import math, then math.sqrt(...).",
    ],
    broken: {
      label: "Broken — used before assignment",
      code: 'print("Total:", total)\ntotal = 10 + 5\n',
    },
    fixed: {
      label: "Fixed — assign first",
      code: 'total = 10 + 5\nprint("Total:", total)\n',
    },
  },
  {
    slug: "syntaxerror",
    name: "SyntaxError",
    title: "Python SyntaxError — common fixes for beginners",
    description:
      "Fix common Python SyntaxError mistakes (missing colons, quotes, brackets) with runnable examples in Mentr’s browser IDE.",
    keyword: "python syntaxerror fix",
    summary:
      "A SyntaxError means the code is not valid Python grammar — often a missing colon, unmatched quote, or parenthesis — so the program never starts running.",
    causes: [
      "Forgot the colon after if, for, while, or def.",
      "Unclosed string quotes or parentheses.",
      "Using = where == is needed inside a condition (sometimes reported nearby).",
    ],
    fixes: [
      "End if / for / while / def lines with :",
      "Match every (, [, { and every opening quote.",
      "Read the caret (^) in the error — it usually points near the problem.",
    ],
    broken: {
      label: "Broken — missing colon",
      code: 'n = 3\nif n > 0\n    print("positive")\n',
    },
    fixed: {
      label: "Fixed — colon added",
      code: 'n = 3\nif n > 0:\n    print("positive")\n',
    },
  },
  {
    slug: "typeerror",
    name: "TypeError",
    title: "Python TypeError — fix string vs number mistakes",
    description:
      "Why Python raises TypeError when you mix types, how to convert with int()/str(), and examples in the online compiler.",
    keyword: "python typeerror fix",
    summary:
      "TypeError means an operation got the wrong kind of value — for example adding a string to a number, or calling something that is not a function.",
    causes: [
      "input() always returns a string — adding it to a number without int().",
      "Calling a non-function: marks() when marks is a list.",
      "Passing the wrong number of arguments to a function.",
    ],
    fixes: [
      "Convert with int() or float() before doing maths on input().",
      "Use str() if you need to join text with a number.",
      "Check the type with print(type(value)) while debugging.",
    ],
    broken: {
      label: "Broken — string + number",
      code: 'age = input("Age: ")\nprint("Next year:", age + 1)\n',
      stdin: "14\n",
    },
    fixed: {
      label: "Fixed — convert with int()",
      code: 'age = int(input("Age: "))\nprint("Next year:", age + 1)\n',
      stdin: "14\n",
    },
  },
  {
    slug: "zerodivisionerror",
    name: "ZeroDivisionError",
    title: "Python ZeroDivisionError — how to avoid dividing by zero",
    description:
      "Fix ZeroDivisionError in Python with a guard clause and a runnable example in Mentr’s free online Python compiler.",
    keyword: "python zerodivisionerror fix",
    summary:
      "ZeroDivisionError means you divided by zero. Guard the divisor, or handle empty lists before computing an average.",
    causes: [
      "Literal / 0 in the code.",
      "A variable that became 0 at runtime (count, length, denominator).",
      "sum([]) / len([]) when the list is empty.",
    ],
    fixes: [
      "Check the divisor before dividing: if denom != 0.",
      "For averages, ensure the list is non-empty first.",
      "Use a default message when there is nothing to divide.",
    ],
    broken: {
      label: "Broken — divide by zero",
      code: 'scores = []\naverage = sum(scores) / len(scores)\nprint(average)\n',
    },
    fixed: {
      label: "Fixed — guard empty list",
      code: 'scores = []\nif scores:\n    average = sum(scores) / len(scores)\n    print(average)\nelse:\n    print("No scores yet")\n',
    },
  },
];

export function getPythonErrorGuide(slug: string): PythonErrorGuide | undefined {
  return PYTHON_ERROR_GUIDES.find((g) => g.slug === slug);
}

export function pythonErrorPath(slug: string): string {
  return `${COMPILER_PATHS.python}/errors/${slug}`;
}

export function compilerDeepLink(opts: {
  template?: string;
  error?: string;
  fix?: "broken" | "fixed";
}): string {
  const q = new URLSearchParams();
  if (opts.template) q.set("template", opts.template);
  if (opts.error) q.set("error", opts.error);
  if (opts.fix) q.set("fix", opts.fix);
  const qs = q.toString();
  return qs ? `${COMPILER_PATHS.python}?${qs}` : COMPILER_PATHS.python;
}
