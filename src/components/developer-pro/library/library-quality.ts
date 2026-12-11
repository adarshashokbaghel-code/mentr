export type LibraryQuality = {
  /** Fewer lights, no shadows, a lower pixel ratio. */
  lean: boolean;
  dpr: [number, number];
  shadows: boolean;
  antialias: boolean;
};

let cached: LibraryQuality | null = null;

/** Chosen once, so a resize does not rebuild the scene mid-walk. */
export function libraryQuality(): LibraryQuality {
  if (cached) return cached;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency || 8;
  const memory = nav.deviceMemory || 8;
  const narrow = window.innerWidth < 900;
  const lean = cores <= 4 || memory <= 4 || narrow;
  cached = {
    lean,
    dpr: lean ? [1, 1] : [1, 1.5],
    shadows: !lean,
    antialias: !lean,
  };
  return cached;
}

export function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
