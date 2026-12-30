import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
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

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    storageState: JSON.parse(readFileSync(join(root, ".auth.json"), "utf8")),
  });
  await context.addInitScript(() => {
    localStorage.setItem("loop-theme", "dark");
    localStorage.setItem("mentr_cookie_consent", "dismissed");
  });
  const page = await context.newPage();
  page.on("console", (msg) => console.log("console", msg.type(), msg.text()));
  page.on("pageerror", (err) => console.log("pageerror", err.message));
  page.on("requestfailed", (req) => console.log("requestfailed", req.url(), req.failure()?.errorText));
  await page.goto("http://localhost:3000/loop/solve/existence-of-a-path", { waitUntil: "networkidle" });
  await page.locator(".monaco-editor").first().waitFor();
  await page.getByText(/3\.\d+\.\d+/).first().waitFor({ timeout: 45000 }).catch(() => console.log("no python version"));
  const pyLabel = await page.locator("body").innerText();
  console.log("has loading python", /Loading Python/.test(pyLabel));
  console.log("version match", pyLabel.match(/3\.\d+\.\d+/)?.[0] ?? "none");

  await page.evaluate((code) => {
    const monaco = (window as unknown as {
      monaco?: {
        editor?: {
          getEditors?: () => Array<{
            getModel: () => { getFullModelRange: () => unknown } | null;
            executeEdits: (source: string, edits: Array<{ range: unknown; text: string }>) => void;
          }>;
        };
      };
    }).monaco;
    const editor = monaco?.editor?.getEditors?.()?.[0];
    const model = editor?.getModel();
    if (!editor || !model) throw new Error("no editor");
    editor.executeEdits("film", [{ range: model.getFullModelRange(), text: code }]);
  }, SOLUTION);

  // Expand the result dock so the error is visible.
  const dockHandle = page.locator("[class*='cursor-row-resize'], [aria-label*='resize' i]").first();
  if (await dockHandle.count()) {
    const box = await dockHandle.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2, 420, { steps: 12 });
      await page.mouse.up();
    }
  } else {
    await page.mouse.move(960, 780);
    await page.mouse.down();
    await page.mouse.move(960, 420, { steps: 12 });
    await page.mouse.up();
  }

  await page.getByRole("button", { name: "Run" }).click();
  await page.getByText(/Runtime Error|Accepted|Wrong Answer|Passed/).first().waitFor({ timeout: 45000 });
  await page.waitForTimeout(800);
  await page.getByText("Case 1").click().catch(() => undefined);
  await page.waitForTimeout(400);
  const resultText = await page.locator("body").innerText();
  const idx = resultText.indexOf("Testcases");
  console.log("--- RESULT ---");
  console.log(resultText.slice(Math.max(0, idx), idx + 1800));
  await page.screenshot({ path: join(root, "public/screenshots/debug-solve.png"), fullPage: false });
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
