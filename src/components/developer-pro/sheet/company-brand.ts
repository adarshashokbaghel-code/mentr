/** Soft aurora swatches pulled from each company mark — used by pack hero. */
export type CompanyBrand = {
  c1: string;
  c2: string;
  c3: string;
  c4: string;
};

const FALLBACK: CompanyBrand = {
  c1: "#0076ff",
  c2: "#6eb4f8",
  c3: "#fd882f",
  c4: "#34a853",
};

const BRANDS: Record<string, CompanyBrand> = {
  google: { c1: "#4285F4", c2: "#EA4335", c3: "#FBBC05", c4: "#34A853" },
  ibm: { c1: "#054ADA", c2: "#0F62FE", c3: "#4589FF", c4: "#78A9FF" },
  amazon: { c1: "#FF9900", c2: "#232F3E", c3: "#146EB4", c4: "#FFB84D" },
  microsoft: { c1: "#F25022", c2: "#7FBA00", c3: "#00A4EF", c4: "#FFB900" },
  meta: { c1: "#0668E1", c2: "#0866FF", c3: "#34B7FF", c4: "#00C6FF" },
  meesho: { c1: "#F43397", c2: "#FF6BCB", c3: "#9B2C6B", c4: "#FFB3D9" },
  adobe: { c1: "#EB1000", c2: "#FF5A3C", c3: "#FF8A65", c4: "#B71C1C" },
  medianet: { c1: "#0B1B3A", c2: "#5B8DEF", c3: "#1E3A5F", c4: "#93C5FD" },
  uber: { c1: "#000000", c2: "#276EF1", c3: "#6B6B6B", c4: "#AFAFAF" },
  flipkart: { c1: "#2874F0", c2: "#FFE11B", c3: "#14A3C7", c4: "#FB641B" },
  deshaw: { c1: "#0B162A", c2: "#1E3A5F", c3: "#C5A572", c4: "#8FA4BF" },
  tcs: { c1: "#6B1E7B", c2: "#9B4DCA", c3: "#E07A28", c4: "#4A148C" },
  infosys: { c1: "#007CC3", c2: "#00A0E3", c3: "#6EC6E6", c4: "#003366" },
  atlassian: { c1: "#0052CC", c2: "#2684FF", c3: "#00B8D9", c4: "#6554C0" },
  linkedin: { c1: "#0A66C2", c2: "#378FE9", c3: "#70B5F9", c4: "#004182" },
  accenture: { c1: "#A100FF", c2: "#7500C0", c3: "#C47CFF", c4: "#4B0082" },
  greyorange: { c1: "#F27D21", c2: "#000000", c3: "#FF9A3D", c4: "#4A4A4A" },
  towerresearch: { c1: "#0B1F3A", c2: "#1E4D8C", c3: "#5B8DEF", c4: "#94A3B8" },
  razorpay: { c1: "#3395FF", c2: "#072654", c3: "#2B84EA", c4: "#8BC4FF" },
  phonepe: { c1: "#5F259F", c2: "#7B3FB8", c3: "#F7C948", c4: "#9B6BC9" },
};

export function companyBrand(companyId: string): CompanyBrand {
  return BRANDS[companyId] ?? FALLBACK;
}

export function brandCssVars(brand: CompanyBrand): Record<string, string> {
  return {
    "--pack-c1": brand.c1,
    "--pack-c2": brand.c2,
    "--pack-c3": brand.c3,
    "--pack-c4": brand.c4,
  };
}
