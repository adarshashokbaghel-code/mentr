/**
 * Runs untrusted (collaborator-written) code in a worker hosted by an opaque-origin iframe.
 * The worker gets no cookies, storage, or same-origin access, and its network is limited by CSP.
 */

export type WorkerLike = {
  onmessage: ((e: MessageEvent) => void) | null;
  onerror: ((e: ErrorEvent) => void) | null;
  postMessage(msg: unknown): void;
  terminate(): void;
};

type HostOptions = {
  /** URL prefixes the worker may load. Empty means no network at all. */
  allow?: string[];
  module?: boolean;
};

type HostMessage = { kind: "ready" } | { kind: "msg"; id: number; data: unknown } | { kind: "error"; id: number; message: string };

const HOST_SCRIPT = `
const workers = new Map();
const send = (m) => parent.postMessage(m, "*");
function toUrl(src, isModule) {
  if (!isModule) return URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
  // Module workers in an opaque origin need a data: URL.
  const bytes = new TextEncoder().encode(src);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return "data:text/javascript;base64," + btoa(bin);
}
onmessage = (e) => {
  if (e.source !== parent) return;
  const { kind, id, src, isModule, data } = e.data;
  if (kind === "create") {
    try {
      const url = toUrl(src, isModule);
      const w = new Worker(url, isModule ? { type: "module" } : undefined);
      w.onmessage = (m) => send({ kind: "msg", id, data: m.data });
      w.onerror = (m) => { m.preventDefault(); send({ kind: "error", id, message: m.message || "Worker error" }); };
      workers.set(id, { w, url });
    } catch (err) {
      send({ kind: "error", id, message: String(err && err.message || err) });
    }
  } else if (kind === "post") {
    const entry = workers.get(id);
    if (entry) entry.w.postMessage(data);
  } else if (kind === "kill") {
    const entry = workers.get(id);
    if (entry) { entry.w.terminate(); if (entry.url.startsWith("blob:")) URL.revokeObjectURL(entry.url); workers.delete(id); }
  }
};
send({ kind: "ready" });
`;

type Handler = { message: (data: unknown) => void; error: (message: string) => void };

class SandboxHost {
  private frame: HTMLIFrameElement;
  private handlers = new Map<number, Handler>();
  private queue: unknown[] | null = [];
  private nextId = 1;
  private timer: ReturnType<typeof setTimeout>;
  failed = false;

  constructor(allow: string[]) {
    const extra = allow.join(" ");
    const csp = [
      "default-src 'none'",
      `script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: data: ${extra}`,
      "worker-src blob: data:",
      `connect-src ${extra ? `${extra} blob: data:` : "'none'"}`,
    ].join("; ");
    this.frame = document.createElement("iframe");
    this.frame.setAttribute("sandbox", "allow-scripts");
    this.frame.setAttribute("aria-hidden", "true");
    this.frame.tabIndex = -1;
    this.frame.style.display = "none";
    this.frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="${csp}"><script>${HOST_SCRIPT}</script>`;
    window.addEventListener("message", this.onMessage);
    this.timer = setTimeout(() => {
      this.failed = true;
      this.queue = null;
      this.handlers.forEach((h) => h.error("Couldn't start the isolated runner."));
    }, 10_000);
    document.body.appendChild(this.frame);
  }

  private onMessage = (e: MessageEvent<HostMessage>) => {
    if (!this.frame.contentWindow || e.source !== this.frame.contentWindow) return;
    const m = e.data;
    if (!m || typeof m !== "object") return;
    if (m.kind === "ready") {
      clearTimeout(this.timer);
      const queued = this.queue ?? [];
      this.queue = null;
      queued.forEach((q) => this.post(q));
    } else if (m.kind === "msg") {
      this.handlers.get(m.id)?.message(m.data);
    } else if (m.kind === "error") {
      this.handlers.get(m.id)?.error(String(m.message));
    }
  };

  post(msg: unknown) {
    if (this.queue) this.queue.push(msg);
    else this.frame.contentWindow?.postMessage(msg, "*");
  }

  register(h: Handler) {
    const id = this.nextId++;
    this.handlers.set(id, h);
    return id;
  }

  unregister(id: number) {
    this.handlers.delete(id);
  }
}

const hosts = new Map<string, SandboxHost>();

function hostFor(allow: string[]) {
  const key = allow.join(" ");
  let host = hosts.get(key);
  if (!host || host.failed) {
    host = new SandboxHost(allow);
    hosts.set(key, host);
  }
  return host;
}

export function createSandboxWorker(
  source: string | Promise<string>,
  opts: HostOptions & { sanitize?: (data: unknown) => unknown | null } = {},
): WorkerLike {
  const host = hostFor(opts.allow ?? []);
  let dead = false;
  let created = false;
  const pending: unknown[] = [];

  const id = host.register({
    message: (raw) => {
      const data = opts.sanitize ? opts.sanitize(raw) : raw;
      if (data == null || dead) return;
      worker.onmessage?.({ data } as MessageEvent);
    },
    error: (message) => {
      if (!dead) worker.onerror?.({ message, preventDefault() {} } as ErrorEvent);
    },
  });

  const worker: WorkerLike = {
    onmessage: null,
    onerror: null,
    postMessage(msg) {
      if (dead) return;
      if (created) host.post({ kind: "post", id, data: msg });
      else pending.push(msg);
    },
    terminate() {
      if (dead) return;
      dead = true;
      host.unregister(id);
      if (created) host.post({ kind: "kill", id });
    },
  };

  void Promise.resolve(source).then(
    (src) => {
      if (dead) return;
      created = true;
      host.post({ kind: "create", id, src, isModule: Boolean(opts.module) });
      pending.splice(0).forEach((data) => host.post({ kind: "post", id, data }));
    },
    () => {
      if (!dead) worker.onerror?.({ message: "Couldn't load the runner.", preventDefault() {} } as ErrorEvent);
    },
  );
  return worker;
}
