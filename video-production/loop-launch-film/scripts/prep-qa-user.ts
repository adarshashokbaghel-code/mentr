import { config } from "dotenv";
import { MongoClient } from "mongodb";
import { spawnSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const filmRoot = join(here, "..");
const repoRoot = join(filmRoot, "..", "..");
config({ path: join(repoRoot, ".env") });
config({ path: join(repoRoot, ".env.local") });

const EMAIL = "loop-film-qa@mentr.local";
const NAME = "Maya Chen";
const API = process.env.LOOP_FILM_API || "http://localhost:5000";

const DSA = [
  "existence-of-a-path",
  "maximum-xor-value",
  "string-swapping",
  "gcd-1-partition",
  "binary-tree-root-from-graph",
];
const APT = [
  "ratio-mixture-final-concentration",
  "pipes-fill-combined-rate",
];

function utcDay(offset = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

function findOtp(email: string): string | null {
  const dirs = [
    join(process.env.HOME || "", ".cursor/projects/Users-adarshsinghj-Desktop-champs/terminals"),
    join(repoRoot, ".cursor"),
  ];
  const pattern = new RegExp(`\\[otp\\] login code for ${email}: (\\d{4,8})`);
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir)) {
      if (!file.endsWith(".txt")) continue;
      const text = readFileSync(join(dir, file), "utf8");
      const matches = [...text.matchAll(new RegExp(pattern, "g"))];
      if (matches.length) return matches[matches.length - 1][1];
    }
  }
  const fallback = spawnSync("bash", ["-lc", `rg -n "\\\\[otp\\\\] login code for ${email}:" /tmp 2>/dev/null | tail -1`], {
    encoding: "utf8",
  });
  const hit = fallback.stdout.match(/: (\d{4,8})\s*$/m);
  return hit?.[1] ?? null;
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing");

  const client = new MongoClient(uri, { family: 4, autoSelectFamily: false });
  await client.connect();
  const users = client.db("champs").collection("users");
  const now = new Date();
  const days = [-6, -5, -4, -3, -2, -1, 0].map((n) => utcDay(n));
  const solveDays = [
    { day: utcDay(-6), count: 1 },
    { day: utcDay(-4), count: 2 },
    { day: utcDay(-3), count: 1 },
    { day: utcDay(-1), count: 2 },
    { day: utcDay(0), count: 1 },
  ];

  await users.updateOne(
    { email: EMAIL },
    {
      $set: {
        email: EMAIL,
        role: "parent",
        name: NAME,
        loopName: NAME,
        emailVerified: true,
        profileCompleted: true,
        acceptedLegal: true,
        legalAcceptedAt: now,
        loop: {
          visited: true,
          firstVisitAt: new Date(Date.now() - 8 * 86400000),
          lastVisitAt: now,
          joinedFromLoop: true,
          days,
          dsaSolved: DSA,
          aptitudeSolved: APT,
          attempts: [
            {
              kind: "dsa",
              slug: "existence-of-a-path",
              title: "Existence of a Path",
              solved: true,
              lang: "python",
              passed: 4,
              total: 4,
              difficulty: "Hard",
              at: now,
            },
            {
              kind: "aptitude",
              slug: "ratio-mixture-final-concentration",
              title: "Ratio Mixture — Final Concentration",
              solved: true,
              selectedIndex: 2,
              categoryId: "math",
              difficulty: "Easy",
              at: new Date(Date.now() - 3600000),
            },
          ],
          solveDays,
          counts: {
            visits: 11,
            dsaAttempts: 8,
            dsaSolved: DSA.length,
            aptitudeAttempts: 4,
            aptitudeSolved: APT.length,
          },
        },
        updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );

  const send = await fetch(`${API}/api/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, intent: "login", role: "parent" }),
  });
  const sendBody = await send.json();
  if (!send.ok) throw new Error(`send-otp failed: ${JSON.stringify(sendBody)}`);

  await new Promise((r) => setTimeout(r, 800));
  let code = findOtp(EMAIL);
  for (let i = 0; i < 12 && !code; i++) {
    await new Promise((r) => setTimeout(r, 400));
    code = findOtp(EMAIL);
  }
  if (!code) throw new Error("Could not read local OTP from server logs");

  const verify = await fetch(`${API}/api/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, sessionId: sendBody.sessionId, code }),
  });
  const setCookie = verify.headers.getSetCookie?.() ?? [];
  const verifyBody = await verify.json();
  if (!verify.ok) throw new Error(`verify-otp failed: ${JSON.stringify(verifyBody)}`);

  const tokenCookie = setCookie.find((c) => c.startsWith("champs_token="));
  const token = tokenCookie?.split(";")[0].split("=")[1] || verifyBody.token;
  if (!token) throw new Error("No auth token returned");

  writeFileSync(
    join(filmRoot, ".auth.json"),
    JSON.stringify(
      {
        cookies: [
          {
            name: "champs_token",
            value: token,
            domain: "localhost",
            path: "/",
            httpOnly: true,
            secure: false,
            sameSite: "Lax",
          },
        ],
        origins: [
          {
            origin: "http://localhost:3000",
            localStorage: [{ name: "loop-theme", value: "dark" }],
          },
        ],
      },
      null,
      2,
    ),
  );

  console.log("QA session ready for", NAME);
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
