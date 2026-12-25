/** Lightweight company packs for aptitude desk — no question stems. */

export const APTITUDE_COMPANY_PACKS = [
  { id: "google", name: "Google", tint: "#4285F4", logo: "/companies/google.svg", blurb: "Numerical · logical · verbal screens" },
  { id: "ibm", name: "IBM", tint: "#054ADA", logo: "/companies/ibm.svg", blurb: "Quant · reasoning · English" },
  { id: "amazon", name: "Amazon", tint: "#FF9900", logo: "/companies/amazon.svg", blurb: "Work-style · quant · logical" },
  { id: "microsoft", name: "Microsoft", tint: "#00A4EF", logo: "/companies/microsoft.svg", blurb: "Aptitude · reasoning · verbal" },
  { id: "meta", name: "Meta", tint: "#0668E1", logo: "/companies/meta.svg", blurb: "Logical · verbal · numerical" },
  { id: "meesho", name: "Meesho", tint: "#9F2089", logo: "/companies/meesho.png", blurb: "Campus quant · reasoning" },
  { id: "adobe", name: "Adobe", tint: "#EB1000", logo: "/companies/adobe.svg", blurb: "Quant · logical · verbal" },
  { id: "medianet", name: "Media.net", tint: "#111111", logo: "/companies/medianet.png?v=2", blurb: "Aptitude · reasoning" },
  { id: "flipkart", name: "Flipkart", tint: "#2874F0", logo: "/companies/flipkart.png?v=3", blurb: "Quant · DI · logical" },
  { id: "deshaw", name: "D. E. Shaw", tint: "#0B1F3A", logo: "/companies/deshaw.png", blurb: "Quant · probability · logic" },
  { id: "uber", name: "Uber", tint: "#000000", logo: "/companies/uber.svg?v=2", blurb: "Numerical · logical" },
  { id: "accenture", name: "Accenture", tint: "#A100FF", logo: "/companies/accenture.svg", blurb: "Cognitive · quant · verbal" },
  { id: "greyorange", name: "GreyOrange", tint: "#FF6A00", logo: "/companies/greyorange.png", blurb: "Aptitude · reasoning" },
  { id: "towerresearch", name: "Tower Research", tint: "#1A1A1A", logo: "/companies/towerresearch.png", blurb: "Quant · probability · logic" },
  { id: "razorpay", name: "Razorpay", tint: "#0C2451", logo: "/companies/razorpay.svg?v=2", blurb: "Quant · logical · verbal" },
  { id: "phonepe", name: "PhonePe", tint: "#5F259F", logo: "/companies/phonepe.svg?v=2", blurb: "Aptitude · reasoning" },
  { id: "tcs", name: "TCS", tint: "#EE3124", logo: "/companies/tcs.svg", blurb: "NQT-style numerical · verbal · reasoning" },
  { id: "infosys", name: "Infosys", tint: "#007CC3", logo: "/companies/infosys.svg", blurb: "Quant · puzzles · verbal" },
  { id: "atlassian", name: "Atlassian", tint: "#0052CC", logo: "/companies/atlassian.svg", blurb: "Logical · verbal · numerical" },
  { id: "linkedin", name: "LinkedIn", tint: "#0A66C2", logo: "/companies/linkedin.svg", blurb: "Logical · verbal" },
  { id: "oracle", name: "Oracle", tint: "#C74634", logo: "/companies/oracle.svg", blurb: "Aptitude · reasoning · verbal" },
  { id: "deloitte", name: "Deloitte", tint: "#86BC25", logo: "/companies/deloitte.svg", blurb: "Verbal · quant · SJT-style reasoning" },
] as const;

export type AptitudeCompanyPackId = (typeof APTITUDE_COMPANY_PACKS)[number]["id"];
