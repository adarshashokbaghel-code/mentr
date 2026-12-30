import { chromium, type Browser, type Page } from "playwright";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const recordings = join(root, "public", "recordings");
const screenshots = join(root, "public", "screenshots");
const BASE = process.env.LOOP_FILM_BASE || "http://localhost:3000";
const AUTH = join(root, ".auth.json");
const FORCE = process.env.FORCE === "1";
const ONLY = process.env.ONLY;

const HIDE_CSS = `
  nextjs-portal,
  nextjs-portal *,
  [data-next-badge-root],
  [data-nextjs-dev-tools-button],
  button[aria-label="Open Next.js Dev Tools"],
  #__next-build-watcher,
  [data-nextjs-toast],
  [data-cookie-consent] {
    display: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }
`;

const SOLUTION = `def existence_of_path(n, edges, queries):
    parent = list(range(n + 1))

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    order = sorted(range(len(queries)), key=lambda i: queries[i][2])
    edges = sorted(edges, key=lambda e: e[2])
    ans = [0] * len(queries)
    j = 0
    for qi in order:
        x, y, W = queries[qi]
        while j < len(edges) and edges[j][2] <= W:
            u, v, _ = edges[j]
            union(u, v)
            j += 1
        ans[qi] = 1 if find(x) == find(y) else 0
    return ans
`;

mkdirSync(recordings, { recursive: true });
mkdirSync(screenshots, { recursive: true });

function convertLatestWebm(name: string) {
  const files = readdirSync(recordings)
    .filter((f) => f.endsWith(".webm"))
    .map((f) => join(recordings, f));
  if (!files.length) throw new Error(`No webm for ${name}`);
  const latest = files.sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs).at(-1)!;
  const mp4 = join(recordings, `${name}.mp4`);
  const result = spawnSync(
    "ffmpeg",
    ["-y", "-i", latest, "-r", "30", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "slow", "-an", mp4],
    { stdio: "inherit" },
  );
  if (result.status !== 0) throw new Error(`ffmpeg convert failed for ${name}`);
  rmSync(latest);
}

async function hideChrome(page: Page) {
  await page.addStyleTag({ content: HIDE_CSS }).catch(() => undefined);
  await page
    .evaluate(`document.querySelectorAll("nextjs-portal, [data-cookie-consent]").forEach((el) => {
      el.style.setProperty("display", "none", "important");
      el.style.setProperty("visibility", "hidden", "important");
      el.remove();
    })`)
    .catch(() => undefined);
}

async function polish(page: Page) {
  await hideChrome(page);
  const cookie = page.getByRole("button", { name: "Got it" });
  if (await cookie.count()) {
    await cookie.first().click({ timeout: 1200 }).catch(() => undefined);
  }
  const dismiss = page.getByRole("button", { name: "Dismiss" });
  if (await dismiss.count()) {
    await dismiss.first().click({ timeout: 1800 }).catch(() => undefined);
  }
  await hideChrome(page);
}

async function waitForSplashGone(page: Page) {
  await page.locator("#devpro-preloader").waitFor({ state: "detached", timeout: 25000 }).catch(() => undefined);
  await page.waitForTimeout(400);
}

async function waitForLanding(page: Page) {
  await page.getByRole("heading", { name: /Solve any/i }).waitFor({ timeout: 20000 });
  await waitForSplashGone(page);
  await polish(page);
  await page.waitForTimeout(500);
}

async function glide(page: Page, x: number, y: number) {
  await page.mouse.move(x, y, { steps: 36 });
}

async function writeEditor(page: Page, code: string) {
  const wrote = await page.evaluate((next) => {
    const monaco = (window as unknown as {
      monaco?: {
        editor?: {
          getEditors?: () => Array<{
            getValue: () => string;
            getModel: () => { getFullModelRange: () => unknown } | null;
            executeEdits: (source: string, edits: Array<{ range: unknown; text: string }>) => void;
          }>;
        };
      };
    }).monaco;
    const editor = monaco?.editor?.getEditors?.()?.[0];
    const model = editor?.getModel();
    if (!editor || !model) return false;
    editor.executeEdits("film", [{ range: model.getFullModelRange(), text: next }]);
    return editor.getValue().includes("existence_of_path");
  }, code);
  if (!wrote) throw new Error("Could not write the Python solution into Monaco");
}

async function expandDock(page: Page) {
  const handle = page.getByRole("separator", { name: "Resize test panel" });
  const box = await handle.boundingBox();
  if (!box) return;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, Math.max(360, box.y - 220), { steps: 18 });
  await page.mouse.up();
}

async function recordClip(
  browser: Browser,
  name: string,
  run: (page: Page) => Promise<void>,
  auth = false,
) {
  const out = join(recordings, `${name}.mp4`);
  if (ONLY && ONLY !== name) {
    console.log("skip", name);
    return;
  }
  if (!FORCE && existsSync(out)) {
    console.log("skip existing", name);
    return;
  }
  if (existsSync(out)) rmSync(out);
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    colorScheme: "dark",
    recordVideo: { dir: recordings, size: { width: 1920, height: 1080 } },
    storageState: auth && existsSync(AUTH) ? AUTH : undefined,
  });
  // Raw string avoids tsx/esbuild injecting `__name` into the browser init script.
  await context.addInitScript({
    content: `(() => {
      const css = ${JSON.stringify(HIDE_CSS)};
      const hide = () => {
        try {
          localStorage.setItem("loop-theme", "dark");
          localStorage.setItem("mentr_cookie_consent", "dismissed");
        } catch {}
        const root = document.documentElement;
        if (!root) return;
        if (!document.getElementById("loop-film-hide")) {
          const style = document.createElement("style");
          style.id = "loop-film-hide";
          style.textContent = css;
          root.appendChild(style);
        }
        document.querySelectorAll("nextjs-portal").forEach((el) => {
          el.style.setProperty("display", "none", "important");
          el.style.setProperty("visibility", "hidden", "important");
          el.style.setProperty("opacity", "0", "important");
          el.remove();
        });
        const promo = document.querySelector('button[aria-label="Dismiss"]');
        if (promo) promo.click();
      };
      const attach = () => {
        hide();
        if (!document.documentElement) {
          requestAnimationFrame(attach);
          return;
        }
        new MutationObserver(hide).observe(document.documentElement, {
          childList: true,
          subtree: true,
        });
        setInterval(hide, 40);
      };
      attach();
    })();`,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  try {
    await run(page);
  } finally {
    await context.close();
  }
  convertLatestWebm(name);
  console.log("captured", name);
}

async function shot(page: Page, name: string) {
  await hideChrome(page);
  await page.screenshot({ path: join(screenshots, `${name}.png`) });
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ["--hide-scrollbars"],
  });

  await recordClip(browser, "01-splash", async (page) => {
    await page.goto(`${BASE}/loop`, { waitUntil: "domcontentloaded" });
    await hideChrome(page);
    await page.evaluate(`(() => {
      const dismissPromo = () => {
        const btn = document.querySelector('button[aria-label="Dismiss"]');
        if (btn) btn.click();
      };
      dismissPromo();
      setInterval(dismissPromo, 40);
    })()`);
    await page.getByRole("heading", { name: /Solve any/i }).waitFor({ timeout: 25000 });
    await waitForSplashGone(page);
    await polish(page);
    await page.waitForTimeout(1500);
    await shot(page, "landing");
  });

  await recordClip(browser, "02-landing", async (page) => {
    await page.goto(`${BASE}/loop`, { waitUntil: "domcontentloaded" });
    await waitForLanding(page);
    await glide(page, 720, 430);
    await page.waitForTimeout(1100);
    await shot(page, "landing");
    await page.mouse.wheel(0, 640);
    await page.waitForTimeout(1500);
    await shot(page, "landing-sheet-band");
    await page.mouse.wheel(0, 720);
    await page.waitForTimeout(1500);
    await shot(page, "landing-aptitude-band");
    await page.waitForTimeout(800);
  });

  await recordClip(browser, "03-sheet", async (page) => {
    await page.goto(`${BASE}/loop/sheet?company=google`, { waitUntil: "networkidle" });
    await polish(page);
    await page.locator("img").first().waitFor({ timeout: 15000 }).catch(() => undefined);
    await page.waitForTimeout(1800);
    await shot(page, "sheet-google");
    await glide(page, 1180, 640);
    await page.waitForTimeout(800);
    await page.mouse.wheel(0, 420);
    await page.waitForTimeout(1100);
    await page.getByRole("button", { name: "Amazon" }).click();
    await page.waitForTimeout(1800);
    await shot(page, "sheet-amazon");
  });

  await recordClip(browser, "04-edutorial", async (page) => {
    await page.goto(`${BASE}/loop/edutorial/existence-of-a-path`, { waitUntil: "networkidle" });
    await polish(page);
    await page.getByRole("heading", { name: "Existence of a Path" }).waitFor();
    await page.waitForTimeout(900);
    await shot(page, "edutorial-hero");
    await page.locator('a.edutorial-toc-link[href="#background"]').click();
    await page.waitForTimeout(1300);
    await page.mouse.wheel(0, 360);
    await page.waitForTimeout(900);
    await page.locator('a.edutorial-toc-link[href="#intuition"]').click();
    await page.waitForTimeout(1400);
    await page.locator('a.edutorial-toc-link[href="#picture"]').click();
    await page.waitForTimeout(1500);
    await shot(page, "edutorial-optimal");
    await page.locator('a.edutorial-toc-link[href="#optimal"]').click();
    await page.waitForTimeout(1600);
  });

  await recordClip(
    browser,
    "05-solve",
    async (page) => {
      await page.goto(`${BASE}/loop/solve/existence-of-a-path`, { waitUntil: "networkidle" });
      await polish(page);
      await page.locator(".monaco-editor").first().waitFor();
      await page.waitForTimeout(900);
      await shot(page, "solve-open");
      await page.locator("select").first().selectOption("python");
      await page.locator(".monaco-editor").first().waitFor();
      await page.getByText(/Loading Python/).waitFor({ state: "hidden", timeout: 60000 }).catch(() => undefined);
      await page.getByText(/3\.\d+\.\d+/).first().waitFor({ timeout: 60000 });
      await expandDock(page);
      await page.waitForTimeout(700);
      await writeEditor(page, SOLUTION);
      await page.waitForTimeout(1100);
      await shot(page, "solve-coded");
      await glide(page, 1688, 78);
      await page.getByRole("button", { name: "Run" }).click();
      await page.getByText("Accepted").first().waitFor({ timeout: 60000 });
      await page.waitForTimeout(1800);
      await shot(page, "solve-run");
      await page.getByRole("button", { name: "Submit" }).click();
      await page.getByText(/Accepted|All tests|passed/i).first().waitFor({ timeout: 60000 }).catch(() => undefined);
      await page.waitForTimeout(2400);
      await shot(page, "solve-submit");
    },
    true,
  );

  await recordClip(browser, "06-aptitude", async (page) => {
    await page.goto(`${BASE}/loop/aptitude`, { waitUntil: "networkidle" });
    await polish(page);
    await page.waitForTimeout(1400);
    await shot(page, "aptitude-ground");
    await page.mouse.wheel(0, 380);
    await page.waitForTimeout(1200);
  });

  await recordClip(
    browser,
    "07-aptitude-solve",
    async (page) => {
      await page.goto(`${BASE}/loop/aptitude/solve/ratio-mixture-final-concentration`, {
        waitUntil: "networkidle",
      });
      await polish(page);
      await page.getByRole("heading", { name: /Ratio Mixture/i }).waitFor();
      await page.waitForTimeout(1200);
      await shot(page, "aptitude-question");
      await glide(page, 1640, 430);
      await page.waitForTimeout(500);
      await page.getByRole("button", { name: /30%/ }).click();
      await page.waitForTimeout(700);
      await page.getByRole("button", { name: "Submit answer" }).click();
      await page.getByText(/Correct/i).first().waitFor({ timeout: 15000 });
      await page.waitForTimeout(1800);
      await shot(page, "aptitude-result");
    },
    true,
  );

  await recordClip(
    browser,
    "08-profile",
    async (page) => {
      await page.goto(`${BASE}/loop/profile`, { waitUntil: "networkidle" });
      await polish(page);
      await page.getByText("Maya Chen").waitFor({ timeout: 20000 });
      await polish(page);
      await page.waitForTimeout(2400);
      await shot(page, "profile");
      await page.mouse.wheel(0, 280);
      await page.waitForTimeout(1800);
      await shot(page, "profile-progress");
      await page.mouse.wheel(0, 320);
      await page.waitForTimeout(1800);
      await page.mouse.wheel(0, -420);
      await page.waitForTimeout(1600);
    },
    true,
  );

  await browser.close();
  console.log("Capture complete");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
