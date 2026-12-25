import type { OaCompanyFlavor } from "@/lib/developer-pro/oa-bank/types";

/** Company OA framing used to wrap original Loop practice problems. */
export const OA_BANK_COMPANIES: OaCompanyFlavor[] = [
  { id: "google", name: "Google", role: "SWE / Intern OA", place: "India / global OA", sitting: "Google-style coding OA", scene: "Maps" },
  { id: "ibm", name: "IBM", role: "SDE OA", place: "Campus / off-campus", sitting: "IBM coding assessment", scene: "Cloud" },
  { id: "amazon", name: "Amazon", role: "SDE OA", place: "HackerRank OA", sitting: "Amazon SDE online assessment", scene: "Warehouse" },
  { id: "microsoft", name: "Microsoft", role: "SDE OA", place: "Codility / OA", sitting: "Microsoft coding OA", scene: "Azure" },
  { id: "meta", name: "Meta", role: "SWE screen", place: "Online screen", sitting: "Meta coding screen", scene: "Feed" },
  { id: "meesho", name: "Meesho", role: "SDE OA", place: "Campus OA", sitting: "Meesho coding OA", scene: "Seller" },
  { id: "adobe", name: "Adobe", role: "SDE OA", place: "Campus OA", sitting: "Adobe coding OA", scene: "Canvas" },
  { id: "medianet", name: "Media.net", role: "SDE OA", place: "Campus OA", sitting: "Media.net coding OA", scene: "Auction" },
  { id: "flipkart", name: "Flipkart", role: "SDE OA", place: "Campus OA", sitting: "Flipkart coding OA", scene: "Cart" },
  { id: "deshaw", name: "D. E. Shaw", role: "Quant / SDE OA", place: "OA", sitting: "D. E. Shaw coding OA", scene: "Desk" },
  { id: "uber", name: "Uber", role: "SDE OA", place: "OA", sitting: "Uber coding OA", scene: "Trip" },
  { id: "accenture", name: "Accenture", role: "ASE OA", place: "Campus OA", sitting: "Accenture coding round", scene: "Shift" },
  { id: "greyorange", name: "GreyOrange", role: "SDE OA", place: "OA", sitting: "GreyOrange coding OA", scene: "Bot" },
  { id: "towerresearch", name: "Tower Research", role: "Quant / SDE OA", place: "OA", sitting: "Tower Research coding OA", scene: "Tick" },
  { id: "razorpay", name: "Razorpay", role: "SDE OA", place: "OA", sitting: "Razorpay coding OA", scene: "Ledger" },
  { id: "phonepe", name: "PhonePe", role: "SDE OA", place: "OA", sitting: "PhonePe coding OA", scene: "Wallet" },
  { id: "tcs", name: "TCS", role: "Ninja / Digital OA", place: "Campus OA", sitting: "TCS coding / NQT-style round", scene: "Batch" },
  { id: "infosys", name: "Infosys", role: "SE OA", place: "Campus OA", sitting: "Infosys coding round", scene: "Campus" },
  { id: "atlassian", name: "Atlassian", role: "SDE OA", place: "OA", sitting: "Atlassian coding OA", scene: "Board" },
  { id: "linkedin", name: "LinkedIn", role: "SWE OA", place: "OA", sitting: "LinkedIn coding screen", scene: "Graph" },
  { id: "oracle", name: "Oracle", role: "SDE OA", place: "OA", sitting: "Oracle coding OA", scene: "Schema" },
  { id: "deloitte", name: "Deloitte", role: "Analyst / SDE OA", place: "Campus OA", sitting: "Deloitte coding round", scene: "Audit" },
];

export const OA_BANK_TARGET = 500;
export const OA_HARD_BANK_EXTRA = 200;
export const OA_SHEET_TOTAL = OA_BANK_TARGET + OA_HARD_BANK_EXTRA;

export const OA_SOURCE_NOTE =
  "Company tag comes from public OA / interview pattern reports (LeetCode company-wise lists, perixtar/Tech-OA-Interview-Questions, mrsac7/placement-resources, ombharatiya/FAANG-Coding-Interview-Questions, Mentix OA patterns). This is an original Loop practice statement and tutorial — not a leaked paper and not a copy of a copyrighted problem page.";
