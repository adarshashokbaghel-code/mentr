/**
 * Original Loop aptitude bank. Patterns follow public campus OA syllabi
 * (TCS NQT, Infosys, Accenture, AMCAT-style quant / logical / verbal).
 * Not copied from leaked papers or copyrighted question pages.
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { APTITUDE_COMPANY_PACKS } from "../src/lib/developer-pro/aptitude-packs";

type Difficulty = "Easy" | "Medium" | "Hard";
type Kind = "mcq" | "input";

type Q = {
  id: string;
  number: number;
  title: string;
  slug: string;
  categoryId: "math" | "logical" | "verbal";
  tags: string[];
  difficulty: Difficulty;
  kind: Kind;
  blurb: string;
  stem: string;
  options?: string[];
  answerIndex?: number;
  explanation: string;
  companyId: string;
  company: string;
  section?: string;
  marks: number;
};

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261225);
const ri = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
}

function mcq(correct: string, distractors: string[]) {
  const uniq: string[] = [correct];
  for (const d of distractors) {
    if (d && d !== correct && !uniq.includes(d)) uniq.push(d);
    if (uniq.length === 4) break;
  }
  let n = 1;
  while (uniq.length < 4) {
    const filler = `${correct} (${n})`;
    if (!uniq.includes(filler)) uniq.push(filler);
    n += 1;
  }
  const options = shuffle(uniq);
  return { options, answerIndex: options.indexOf(correct) };
}

const COMPANIES = [...APTITUDE_COMPANY_PACKS];
const out: Q[] = [];
const used = new Set<string>();

function add(partial: Omit<Q, "id" | "number" | "slug" | "companyId" | "company" | "marks">) {
  const company = COMPANIES[out.length % COMPANIES.length];
  let slug = slugify(`${company.id}-${partial.categoryId}-${partial.title}-${out.length + 1}`);
  if (used.has(slug)) slug = `${slug}-${out.length + 1}`;
  used.add(slug);
  out.push({
    ...partial,
    id: `apt-${slug}`,
    number: out.length + 1,
    slug,
    companyId: company.id,
    company: company.name,
    marks: 1,
    tags: [...partial.tags, company.name, `${company.name} aptitude`],
    title: `${company.name} Aptitude · ${partial.title}`,
    section: `${partial.categoryId === "math" ? "Quantitative" : partial.categoryId === "logical" ? "Logical Reasoning" : "Verbal Ability"} · ${partial.tags[0]}`,
  });
}

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.00$/, "");
}

// ——— Quantitative (900) ———
for (let i = 0; i < 90; i++) {
  const p = pick([10, 12, 15, 20, 25, 30, 40]);
  const n = ri(80, 480);
  const ans = (p / 100) * n;
  const { options, answerIndex } = mcq(fmt(ans), [fmt(ans + 5), fmt(ans - 4), fmt(n - p)]);
  add({
    categoryId: "math",
    title: `Percent of ${n}`,
    tags: ["Percentages"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Find a percentage of a quantity — NQT / AMCAT staple.",
    stem: `What is ${p}% of ${n}?`,
    options,
    answerIndex,
    explanation: `${p}% of ${n} = (${p}/100)×${n} = ${fmt(ans)}.`,
  });
}

for (let i = 0; i < 70; i++) {
  const a = pick([10, 20, 25]);
  const b = pick([10, 20, 25]);
  const net = a + b + (a * b) / 100;
  const { options, answerIndex } = mcq(`${fmt(net)}%`, [`${a + b}%`, `${fmt(net - 5)}%`, `${fmt(Math.abs(a - b))}%`]);
  add({
    categoryId: "math",
    title: `Successive rise ${a}% then ${b}%`,
    tags: ["Percentages"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Two successive percentage increases.",
    stem: `A value rises by ${a}% and then by ${b}%. The net percentage increase is:`,
    options,
    answerIndex,
    explanation: `Net = a + b + ab/100 = ${a}+${b}+${(a * b) / 100} = ${fmt(net)}%.`,
  });
}

for (let i = 0; i < 70; i++) {
  const cp = ri(200, 900);
  const profit = pick([10, 12, 15, 20, 25]);
  const sp = cp * (1 + profit / 100);
  const { options, answerIndex } = mcq(`₹${fmt(sp)}`, [`₹${fmt(cp)}`, `₹${fmt(sp + 20)}`, `₹${fmt(cp + profit)}`]);
  add({
    categoryId: "math",
    title: `Selling price at ${profit}% profit`,
    tags: ["Profit & Loss"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Cost price and profit percent → selling price.",
    stem: `An article costing ₹${cp} is sold at ${profit}% profit. The selling price is:`,
    options,
    answerIndex,
    explanation: `SP = CP × (1 + p/100) = ${cp} × ${1 + profit / 100} = ₹${fmt(sp)}.`,
  });
}

for (let i = 0; i < 60; i++) {
  const p = ri(2, 12) * 500;
  const r = pick([5, 8, 10, 12]);
  const t = pick([2, 3, 4, 5]);
  const si = (p * r * t) / 100;
  const { options, answerIndex } = mcq(`₹${fmt(si)}`, [`₹${fmt(si + 50)}`, `₹${fmt((p * r) / 100)}`, `₹${fmt(si / 2)}`]);
  add({
    categoryId: "math",
    title: `Simple interest ${r}% for ${t} years`,
    tags: ["Simple Interest"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "SI = PRT/100.",
    stem: `Find the simple interest on ₹${p} at ${r}% per annum for ${t} years.`,
    options,
    answerIndex,
    explanation: `SI = (${p}×${r}×${t})/100 = ₹${fmt(si)}.`,
  });
}

for (let i = 0; i < 50; i++) {
  const p = ri(4, 16) * 1000;
  const r = pick([10, 20]);
  const amt = p * (1 + r / 100) ** 2;
  const ci = amt - p;
  const { options, answerIndex } = mcq(`₹${fmt(ci)}`, [`₹${fmt((p * r * 2) / 100)}`, `₹${fmt(ci + 100)}`, `₹${fmt(amt)}`]);
  add({
    categoryId: "math",
    title: `Compound interest 2 years at ${r}%`,
    tags: ["Compound Interest"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "CI for two years, annual compounding.",
    stem: `₹${p} is invested at ${r}% compound interest, compounded yearly, for 2 years. The compound interest is:`,
    options,
    answerIndex,
    explanation: `Amount = ${p}×(1.${r === 10 ? "1" : "2"})² = ₹${fmt(amt)}; CI = ₹${fmt(ci)}.`,
  });
}

for (let i = 0; i < 50; i++) {
  const a = ri(2, 7);
  const b = ri(3, 9);
  const total = (a + b) * ri(8, 20);
  const share = (total * a) / (a + b);
  const { options, answerIndex } = mcq(fmt(share), [fmt(share + a), fmt((total * b) / (a + b)), fmt(total / 2)]);
  add({
    categoryId: "math",
    title: `Ratio split ${a}:${b}`,
    tags: ["Ratio & Proportion"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Divide a total in a given ratio.",
    stem: `₹${total} is divided between A and B in the ratio ${a}:${b}. A’s share is:`,
    options,
    answerIndex,
    explanation: `A = ${total} × ${a}/${a + b} = ${fmt(share)}.`,
  });
}

for (let i = 0; i < 50; i++) {
  const nums = [ri(10, 40), ri(10, 40), ri(10, 40), ri(10, 40)];
  const avg = nums.reduce((s, x) => s + x, 0) / 4;
  const { options, answerIndex } = mcq(fmt(avg), [fmt(avg + 2), fmt(avg - 3), fmt(nums[0])]);
  add({
    categoryId: "math",
    title: `Average of four scores`,
    tags: ["Averages"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Arithmetic mean of a short list.",
    stem: `The average of ${nums.join(", ")} is:`,
    options,
    answerIndex,
    explanation: `Sum = ${nums.reduce((s, x) => s + x, 0)}; average = ${fmt(avg)}.`,
  });
}

for (let i = 0; i < 60; i++) {
  const a = pick([6, 8, 10, 12, 15]);
  const b = pick([10, 12, 15, 18, 20, 24]);
  const days = 1 / (1 / a + 1 / b);
  const { options, answerIndex } = mcq(`${fmt(days)} days`, [`${fmt(a + b)} days`, `${fmt(Math.abs(a - b))} days`, `${fmt(days + 1)} days`]);
  add({
    categoryId: "math",
    title: `A and B work together`,
    tags: ["Time & Work"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Combined work rate.",
    stem: `A can finish a job in ${a} days and B in ${b} days. Working together, they finish in:`,
    options,
    answerIndex,
    explanation: `Together rate = 1/${a}+1/${b}; time = ${fmt(days)} days.`,
  });
}

for (let i = 0; i < 50; i++) {
  const speed = pick([36, 45, 54, 60, 72, 90]);
  const ms = (speed * 5) / 18;
  const { options, answerIndex } = mcq(`${fmt(ms)} m/s`, [`${speed} m/s`, `${fmt(ms + 5)} m/s`, `${fmt(speed / 2)} m/s`]);
  add({
    categoryId: "math",
    title: `Convert ${speed} km/h to m/s`,
    tags: ["Time Speed Distance"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "km/h to m/s conversion.",
    stem: `A vehicle runs at ${speed} km/h. Its speed in m/s is:`,
    options,
    answerIndex,
    explanation: `${speed} × 5/18 = ${fmt(ms)} m/s.`,
  });
}

for (let i = 0; i < 40; i++) {
  const len = pick([120, 150, 180, 200, 240]);
  const speed = pick([36, 54, 72]);
  const ms = (speed * 5) / 18;
  const t = len / ms;
  const { options, answerIndex } = mcq(`${fmt(t)} s`, [`${fmt(t + 2)} s`, `${fmt(len / speed)} s`, `${fmt(t * 2)} s`]);
  add({
    categoryId: "math",
    title: `Train crosses a pole`,
    tags: ["Trains"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Train length / speed.",
    stem: `A ${len} m train runs at ${speed} km/h. Time to cross a pole is:`,
    options,
    answerIndex,
    explanation: `Speed = ${fmt(ms)} m/s; time = ${len}/${fmt(ms)} = ${fmt(t)} s.`,
  });
}

for (let i = 0; i < 40; i++) {
  const boat = pick([8, 10, 12, 15]);
  const stream = pick([2, 3, 4]);
  const down = boat + stream;
  const { options, answerIndex } = mcq(`${down} km/h`, [`${boat - stream} km/h`, `${boat} km/h`, `${boat + 2 * stream} km/h`]);
  add({
    categoryId: "math",
    title: `Boat downstream speed`,
    tags: ["Boats & Streams"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Downstream = boat + stream.",
    stem: `A boat’s still-water speed is ${boat} km/h and the stream is ${stream} km/h. Downstream speed is:`,
    options,
    answerIndex,
    explanation: `Downstream = ${boat}+${stream} = ${down} km/h.`,
  });
}

for (let i = 0; i < 40; i++) {
  const a = pick([20, 25, 30]);
  const b = pick([40, 50, 60]);
  const mix = (a + b) / 2;
  const { options, answerIndex } = mcq(`${fmt(mix)}%`, [`${a}%`, `${b}%`, `${fmt(mix + 5)}%`]);
  add({
    categoryId: "math",
    title: `Equal mixture ${a}% and ${b}%`,
    tags: ["Mixtures"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Equal volumes → average concentration.",
    stem: `Equal quantities of ${a}% and ${b}% solutions are mixed. Concentration of the mixture is:`,
    options,
    answerIndex,
    explanation: `Equal volumes → (${a}+${b})/2 = ${fmt(mix)}%.`,
  });
}

for (let i = 0; i < 40; i++) {
  const h = pick([6, 8, 12, 15]);
  const k = pick([2, 3, 4, 5]);
  const a = h * k;
  const b = h * (k + 1);
  const lcm = (a * b) / h;
  const { options, answerIndex } = mcq(String(lcm), [String(a * b), String(h), String(lcm + h)]);
  add({
    categoryId: "math",
    title: `LCM from HCF product`,
    tags: ["HCF & LCM"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Product of two numbers = HCF × LCM.",
    stem: `Two numbers are ${a} and ${b}. Their HCF is ${h}. Their LCM is:`,
    options,
    answerIndex,
    explanation: `LCM = (${a}×${b})/HCF = ${lcm}.`,
  });
}

for (let i = 0; i < 40; i++) {
  const son = ri(8, 18);
  const father = son + ri(22, 32);
  const { options, answerIndex } = mcq(String(father), [String(son), String(father + 5), String(father - son)]);
  add({
    categoryId: "math",
    title: `Father-son age`,
    tags: ["Ages"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Present ages from a stated gap.",
    stem: `A son is ${son} years old. His father is ${father - son} years older. The father’s age is:`,
    options,
    answerIndex,
    explanation: `${son}+${father - son} = ${father}.`,
  });
}

for (let i = 0; i < 40; i++) {
  const n = pick([2, 3, 4, 5, 6]);
  const label = n === 3 ? "1/2" : n === 6 ? "1" : `${n}/6`;
  const { options, answerIndex } = mcq(label, ["1/6", "1/3", "2/3"].filter((x) => x !== label));
  add({
    categoryId: "math",
    title: `Die shows at most ${n}`,
    tags: ["Probability"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Simple equally likely outcomes.",
    stem: `A fair die is rolled once. Probability that the face is at most ${n} is:`,
    options,
    answerIndex,
    explanation: `Favourable faces: ${n}. Total 6. Probability = ${label}.`,
  });
}

for (let i = 0; i < 40; i++) {
  const n = pick([4, 5, 6]);
  let fact = 1;
  for (let k = 2; k <= n; k++) fact *= k;
  const { options, answerIndex } = mcq(String(fact), [String(n * n), String(fact / n), String(fact + n)]);
  add({
    categoryId: "math",
    title: `Arrange ${n} distinct books`,
    tags: ["Permutations"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "n distinct objects in a line.",
    stem: `In how many ways can ${n} distinct books be arranged on a shelf?`,
    options,
    answerIndex,
    explanation: `${n}! = ${fact}.`,
  });
}

for (let i = 0; i < 40; i++) {
  const a = ri(3, 8) * 1000;
  const b = ri(3, 8) * 1000;
  const profit = (a + b) * pick([2, 3]);
  const ashare = (profit * a) / (a + b);
  const { options, answerIndex } = mcq(`₹${fmt(ashare)}`, [`₹${fmt(profit / 2)}`, `₹${fmt(ashare + 500)}`, `₹${a}`]);
  add({
    categoryId: "math",
    title: `Partnership profit share`,
    tags: ["Partnership"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Profit shared in capital ratio.",
    stem: `A invests ₹${a} and B invests ₹${b}. Annual profit is ₹${profit}. A’s share is:`,
    options,
    answerIndex,
    explanation: `A : B = ${a}:${b}; A gets ${fmt(ashare)}.`,
  });
}

for (let i = 0; i < 40; i++) {
  const sales = [ri(20, 40), ri(20, 50), ri(25, 55), ri(30, 60)];
  const max = Math.max(...sales);
  const year = 2021 + sales.indexOf(max);
  const { options, answerIndex } = mcq(String(year), ["2021", "2022", "2023"].filter((y) => y !== String(year)).concat(["2020"]));
  add({
    categoryId: "math",
    title: `DI table peak year`,
    tags: ["Data Interpretation"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Read a 4-year sales table.",
    stem: `Units sold: 2021=${sales[0]}, 2022=${sales[1]}, 2023=${sales[2]}, 2024=${sales[3]}. The peak year is:`,
    options,
    answerIndex,
    explanation: `Maximum value is ${max}, in ${year}.`,
  });
}

// ——— Logical (700) ———
for (let i = 0; i < 90; i++) {
  const start = ri(2, 9);
  const step = ri(2, 6);
  const seq = [start, start + step, start + 2 * step, start + 3 * step];
  const next = start + 4 * step;
  const { options, answerIndex } = mcq(String(next), [String(next + step), String(next - 1), String(seq[3] + 1)]);
  add({
    categoryId: "logical",
    title: `Number series +${step}`,
    tags: ["Number Series"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Arithmetic series next term.",
    stem: `Find the next term: ${seq.join(", ")}, ?`,
    options,
    answerIndex,
    explanation: `Common difference ${step}; next = ${next}.`,
  });
}

for (let i = 0; i < 70; i++) {
  const start = ri(2, 6);
  const seq = [start, start * 2, start * 4, start * 8];
  const next = start * 16;
  const { options, answerIndex } = mcq(String(next), [String(next / 2), String(next + start), String(start * 12)]);
  add({
    categoryId: "logical",
    title: `Doubling series from ${start}`,
    tags: ["Number Series"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Each term doubles.",
    stem: `Find the next term: ${seq.join(", ")}, ?`,
    options,
    answerIndex,
    explanation: `Each term ×2; next = ${next}.`,
  });
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
for (let i = 0; i < 70; i++) {
  const shift = ri(1, 3);
  const start = ri(0, 10);
  const seq = [0, 1, 2, 3].map((k) => LETTERS[start + k * shift]);
  const next = LETTERS[start + 4 * shift];
  const { options, answerIndex } = mcq(next, [LETTERS[start + 4 * shift + 1], LETTERS[start + 3 * shift], LETTERS[start]]);
  add({
    categoryId: "logical",
    title: `Letter series shift ${shift}`,
    tags: ["Letter Series"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Alphabet series with fixed skip.",
    stem: `Find the next letter: ${seq.join(", ")}, ?`,
    options,
    answerIndex,
    explanation: `Each step +${shift} letters; next = ${next}.`,
  });
}

for (let i = 0; i < 70; i++) {
  const shift = ri(1, 3);
  const word = pick(["LOOP", "CODE", "MIND", "PACK", "TASK", "FIRM"]);
  const coded = [...word].map((ch) => LETTERS[(LETTERS.indexOf(ch) + shift) % 26]).join("");
  const probe = pick(["BANK", "DESK", "GOLD", "HIRE"]);
  const ans = [...probe].map((ch) => LETTERS[(LETTERS.indexOf(ch) + shift) % 26]).join("");
  const { options, answerIndex } = mcq(ans, [probe, coded, [...probe].reverse().join("")]);
  add({
    categoryId: "logical",
    title: `Coding-decoding +${shift}`,
    tags: ["Coding-Decoding"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Letter shift cipher.",
    stem: `If ${word} is coded as ${coded}, how is ${probe} coded in the same way?`,
    options,
    answerIndex,
    explanation: `Each letter moves +${shift}; ${probe} → ${ans}.`,
  });
}

const REL = [
  {
    stem: "Pointing to a man, Rita said, “He is the son of my mother’s only son.” How is the man related to Rita?",
    ans: "Nephew",
    why: "Mother’s only son is Rita’s brother; his son is Rita’s nephew.",
    wrong: ["Brother", "Son", "Cousin"],
  },
  {
    stem: "A is B’s sister. C is B’s mother. D is C’s father. How is A related to D?",
    ans: "Granddaughter",
    why: "D is maternal grandfather of A and B.",
    wrong: ["Daughter", "Niece", "Sister"],
  },
  {
    stem: "P is the brother of Q. Q is the sister of R. R is the son of S. How is P related to S?",
    ans: "Son",
    why: "P, Q, R are children of S; P is S’s son.",
    wrong: ["Brother", "Uncle", "Father"],
  },
];
for (let i = 0; i < 60; i++) {
  const item = REL[i % REL.length];
  const { options, answerIndex } = mcq(item.ans, item.wrong);
  add({
    categoryId: "logical",
    title: `Blood relation set ${i + 1}`,
    tags: ["Blood Relations"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Family-tree deduction.",
    stem: item.stem,
    options,
    answerIndex,
    explanation: item.why,
  });
}

for (let i = 0; i < 60; i++) {
  const a = ri(3, 9);
  const b = ri(3, 9);
  const dist = Math.hypot(a, b);
  const rounded = Math.round(dist * 10) / 10;
  const { options, answerIndex } = mcq(`${rounded} km`, [`${a + b} km`, `${Math.abs(a - b)} km`, `${rounded + 2} km`]);
  add({
    categoryId: "logical",
    title: `Direction walk ${a} km then ${b} km`,
    tags: ["Direction Sense"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Right-angle path displacement.",
    stem: `A person walks ${a} km north, then ${b} km east. Distance from the start is:`,
    options,
    answerIndex,
    explanation: `Right triangle: √(${a}²+${b}²) ≈ ${rounded} km.`,
  });
}

for (let i = 0; i < 50; i++) {
  const odd = pick([16, 25, 36, 49]);
  const { options, answerIndex } = mcq(String(odd), ["12", "18", "24"]);
  add({
    categoryId: "logical",
    title: `Odd one out squares`,
    tags: ["Odd One Out"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Three multiples, one square.",
    stem: `Find the odd one out: 12, 18, ${odd}, 24.`,
    options,
    answerIndex,
    explanation: `${odd} is a perfect square; the others are multiples of 6.`,
  });
}

for (let i = 0; i < 50; i++) {
  const total = ri(20, 40);
  const left = ri(4, 10);
  const right = total - left + 1;
  const { options, answerIndex } = mcq(String(right), [String(left), String(total - left), String(right + 1)]);
  add({
    categoryId: "logical",
    title: `Rank from both ends`,
    tags: ["Ranking"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Position from left and right.",
    stem: `In a class of ${total}, Riya is ${left}th from the left. Her rank from the right is:`,
    options,
    answerIndex,
    explanation: `Right rank = ${total} − ${left} + 1 = ${right}.`,
  });
}

for (let i = 0; i < 50; i++) {
  const { options, answerIndex } = mcq("Only I follows", ["Only II follows", "Both follow", "Neither follows"]);
  add({
    categoryId: "logical",
    title: `Syllogism all-some ${i + 1}`,
    tags: ["Syllogisms"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Classic all / some deduction.",
    stem: "Statements: All pens are books. Some books are desks.\nConclusions:\nI. Some books are pens.\nII. Some desks are pens.\nWhich follows?",
    options,
    answerIndex,
    explanation: "All pens are books ⇒ some books are pens. Desks need not intersect pens.",
  });
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
for (let i = 0; i < 40; i++) {
  const start = ri(0, 6);
  const addDays = ri(10, 40);
  const ans = DAYS[(start + addDays) % 7];
  const { options, answerIndex } = mcq(ans, DAYS.filter((d) => d !== ans).slice(0, 3));
  add({
    categoryId: "logical",
    title: `Calendar after ${addDays} days`,
    tags: ["Calendar"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Day of week after n days.",
    stem: `If today is ${DAYS[start]}, what day will it be after ${addDays} days?`,
    options,
    answerIndex,
    explanation: `${addDays} mod 7 = ${addDays % 7}; day = ${ans}.`,
  });
}

for (let i = 0; i < 40; i++) {
  const h = ri(1, 11);
  const m = pick([0, 15, 30]);
  const angle = Math.abs(30 * h - 5.5 * m);
  const best = Math.min(angle, 360 - angle);
  const { options, answerIndex } = mcq(`${fmt(best)}°`, [`${fmt(best + 15)}°`, `${30 * h}°`, `${fmt(Math.abs(30 * h - 6 * m))}°`]);
  add({
    categoryId: "logical",
    title: `Clock angle ${h}:${String(m).padStart(2, "0")}`,
    tags: ["Clocks"],
    difficulty: "Hard",
    kind: "mcq",
    blurb: "Angle between hour and minute hands.",
    stem: `The smaller angle between the hands of a clock at ${h}:${String(m).padStart(2, "0")} is:`,
    options,
    answerIndex,
    explanation: `|30H − 5.5M| = ${fmt(angle)}°; smaller angle = ${fmt(best)}°.`,
  });
}

for (let i = 0; i < 50; i++) {
  const n = ri(3, 8);
  const sum = (n * (n + 1)) / 2;
  add({
    categoryId: "logical",
    title: `Sum 1 to ${n}`,
    tags: ["Number Logic"],
    difficulty: "Easy",
    kind: "input",
    blurb: "Closed form for the first n positives.",
    stem: `Write the sum of integers from 1 to ${n} as a number.`,
    explanation: `n(n+1)/2 = ${sum}.`,
  });
}

// ——— Verbal (500) ———
const SYN: [string, string, string[]][] = [
  ["candid", "frank", ["secretive", "vague", "hostile"]],
  ["brief", "short", ["lengthy", "ornate", "silent"]],
  ["scarce", "rare", ["common", "cheap", "heavy"]],
  ["rapid", "swift", ["slow", "late", "weak"]],
  ["assist", "help", ["hinder", "ignore", "delay"]],
  ["vivid", "bright", ["dull", "faint", "plain"]],
  ["honest", "truthful", ["false", "sly", "proud"]],
  ["calm", "peaceful", ["angry", "noisy", "harsh"]],
  ["ancient", "old", ["modern", "fresh", "brief"]],
  ["huge", "enormous", ["tiny", "narrow", "short"]],
];
for (let i = 0; i < 80; i++) {
  const [w, ans, wrong] = SYN[i % SYN.length];
  const { options, answerIndex } = mcq(ans, wrong);
  add({
    categoryId: "verbal",
    title: `Synonym of ${w}`,
    tags: ["Synonyms"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Pick the closest synonym.",
    stem: `Choose the word closest in meaning to “${w}”.`,
    options,
    answerIndex,
    explanation: `“${w}” means ${ans}.`,
  });
}

const ANT: [string, string, string[]][] = [
  ["expand", "shrink", ["grow", "widen", "stretch"]],
  ["accept", "reject", ["admit", "take", "allow"]],
  ["victory", "defeat", ["win", "success", "prize"]],
  ["generous", "stingy", ["kind", "open", "rich"]],
  ["arrive", "depart", ["reach", "enter", "come"]],
  ["include", "exclude", ["add", "cover", "contain"]],
  ["optimist", "pessimist", ["dreamer", "realist", "leader"]],
  ["reveal", "conceal", ["show", "tell", "open"]],
];
for (let i = 0; i < 70; i++) {
  const [w, ans, wrong] = ANT[i % ANT.length];
  const { options, answerIndex } = mcq(ans, wrong);
  add({
    categoryId: "verbal",
    title: `Antonym of ${w}`,
    tags: ["Antonyms"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Pick the opposite.",
    stem: `Choose the word opposite in meaning to “${w}”.`,
    options,
    answerIndex,
    explanation: `The opposite of “${w}” is “${ans}”.`,
  });
}

const FILL: [string, string, string[]][] = [
  ["She insisted ___ paying the bill herself.", "on", ["in", "at", "for"]],
  ["The manager is fond ___ classical music.", "of", ["for", "with", "to"]],
  ["He has been living here ___ 2019.", "since", ["for", "from", "by"]],
  ["Please refrain ___ smoking in this area.", "from", ["to", "of", "at"]],
  ["The committee agreed ___ the proposal.", "to", ["on", "with", "at"]],
  ["She is capable ___ solving this puzzle.", "of", ["to", "for", "in"]],
];
for (let i = 0; i < 70; i++) {
  const [stem, ans, wrong] = FILL[i % FILL.length];
  const { options, answerIndex } = mcq(ans, wrong);
  add({
    categoryId: "verbal",
    title: `Fill in the blank ${i + 1}`,
    tags: ["Fill in the Blanks"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Preposition / usage blank.",
    stem,
    options,
    answerIndex,
    explanation: `Standard usage takes “${ans}”.`,
  });
}

const CORR: [string, string, string[]][] = [
  [
    "Each of the players have a jersey.",
    "Each of the players has a jersey.",
    ["Each of the players have a jersey.", "Each of the player have a jersey.", "Each of the players having a jersey."],
  ],
  [
    "He don’t like late meetings.",
    "He doesn’t like late meetings.",
    ["He don’t like late meetings.", "He not like late meetings.", "He doesn’t likes late meetings."],
  ],
  [
    "One of my friend is a pilot.",
    "One of my friends is a pilot.",
    ["One of my friend is a pilot.", "One of my friends are a pilot.", "One of my friend are a pilot."],
  ],
  [
    "She is senior than me.",
    "She is senior to me.",
    ["She is senior than me.", "She is more senior than me.", "She is senior from me."],
  ],
];
for (let i = 0; i < 70; i++) {
  const [bad, ans, wrong] = CORR[i % CORR.length];
  const { options, answerIndex } = mcq(ans, wrong);
  add({
    categoryId: "verbal",
    title: `Sentence correction ${i + 1}`,
    tags: ["Sentence Correction"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Pick the grammatically correct sentence.",
    stem: `Choose the correct sentence. (Original: ${bad})`,
    options,
    answerIndex,
    explanation: `Correct form: ${ans}`,
  });
}

const RC = [
  {
    p: "The library stayed open later during exam week. Attendance rose, but only after the extra hours were announced on the notice board.",
    q: "When did attendance rise?",
    ans: "After the extra hours were announced",
    wrong: ["Before exam week", "Only on weekends", "When the library closed early"],
  },
  {
    p: "The intern documented every failed test. The mentor praised the notes because they made the next debug pass shorter.",
    q: "Why did the mentor praise the notes?",
    ans: "They shortened the next debug pass",
    wrong: ["They hid the failures", "They replaced the tests", "They delayed the review"],
  },
  {
    p: "Rain delayed the outdoor drive, so the aptitude slot moved indoors. Candidates still received the same timed paper.",
    q: "What stayed the same?",
    ans: "The timed paper",
    wrong: ["The venue", "The weather", "The outdoor schedule"],
  },
  {
    p: "The report is hopeful about hiring, yet it warns that two teams still need training before the next cycle.",
    q: "The tone is closest to:",
    ans: "Cautiously optimistic",
    wrong: ["Sarcastic", "Angry", "Indifferent"],
  },
];
for (let i = 0; i < 80; i++) {
  const item = RC[i % RC.length];
  const { options, answerIndex } = mcq(item.ans, item.wrong);
  add({
    categoryId: "verbal",
    title: `Short RC ${i + 1}`,
    tags: ["Reading Comprehension"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Short original passage with one factual or tone question.",
    stem: `${item.p}\n\n${item.q}`,
    options,
    answerIndex,
    explanation: `The passage supports: ${item.ans}.`,
  });
}

const IDIOM: [string, string, string[]][] = [
  ["once in a blue moon", "very rarely", ["every day", "at noon", "in winter"]],
  ["a piece of cake", "very easy", ["a dessert", "very costly", "very late"]],
  ["hit the nail on the head", "be exactly right", ["start a fight", "miss the point", "work slowly"]],
  ["break the ice", "start a conversation", ["freeze water", "end a talk", "cancel a plan"]],
];
for (let i = 0; i < 60; i++) {
  const [idiom, ans, wrong] = IDIOM[i % IDIOM.length];
  const { options, answerIndex } = mcq(ans, wrong);
  add({
    categoryId: "verbal",
    title: `Idiom: ${idiom}`,
    tags: ["Idioms"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Meaning of a common idiom.",
    stem: `“${idiom}” means:`,
    options,
    answerIndex,
    explanation: `The idiom means ${ans}.`,
  });
}

const OWS: [string, string, string[]][] = [
  ["A person who can use both hands equally well", "ambidextrous", ["ambiguous", "ambitious", "amateur"]],
  ["A place where coins are made", "mint", ["mine", "mill", "mart"]],
  ["Murder of a king", "regicide", ["homicide", "suicide", "genocide"]],
  ["One who looks at the bright side", "optimist", ["pessimist", "atheist", "altruist"]],
];
for (let i = 0; i < 70; i++) {
  const [def, ans, wrong] = OWS[i % OWS.length];
  const { options, answerIndex } = mcq(ans, wrong);
  add({
    categoryId: "verbal",
    title: `One word: ${ans}`,
    tags: ["One Word Substitution"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "One-word substitution.",
    stem: `${def}:`,
    options,
    answerIndex,
    explanation: `The one-word substitute is “${ans}”.`,
  });
}

if (out.length < 2000) {
  throw new Error(`Generated only ${out.length} questions`);
}

const dest = resolve(process.cwd(), "src/lib/developer-pro/aptitude-generated.json");
writeFileSync(dest, JSON.stringify(out));
  const companies = new Set(out.map((q) => q.companyId));
  const counts = {
    math: out.filter((q) => q.categoryId === "math").length,
    logical: out.filter((q) => q.categoryId === "logical").length,
    verbal: out.filter((q) => q.categoryId === "verbal").length,
    companies,
  };
console.log({
  total: out.length,
  math: counts.math,
  logical: counts.logical,
  verbal: counts.verbal,
  companies: counts.companies.size,
  dest,
});
