const KEY = "mentr:pycompiler:guest-runs";
const GUEST_RUNS = 2;

/** Mirrors storage so the count still holds when localStorage is blocked. */
let memory = 0;

function read(): number {
  try {
    const saved = Number(window.localStorage.getItem(KEY));
    return Number.isFinite(saved) && saved > 0 ? saved : memory;
  } catch {
    return memory;
  }
}

function write(count: number) {
  memory = Math.max(0, count);
  try {
    window.localStorage.setItem(KEY, String(memory));
  } catch {
    // Storage blocked; the in-memory count covers this visit.
  }
}

/** Uses one guest run. Returns false when the visitor has to log in first. */
export function takeGuestRun(): boolean {
  const used = read();
  if (used >= GUEST_RUNS) return false;
  write(used + 1);
  return true;
}

/** Gives a run back when Python itself failed to load. */
export function refundGuestRun() {
  write(read() - 1);
}
