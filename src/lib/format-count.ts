/** Under 1,000 stays a plain integer. 1,000 and up uses a k/m suffix, at most two decimals. */
export function formatCount(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  if (abs < 1000) {
    return Number.isInteger(abs)
      ? `${sign}${abs.toLocaleString("en-IN")}`
      : `${sign}${abs.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  }
  const units = [
    { div: 1_000_000_000, suffix: "b" },
    { div: 1_000_000, suffix: "m" },
    { div: 1_000, suffix: "k" },
  ];
  const unit = units.find((u) => abs >= u.div) ?? units[units.length - 1]!;
  const scaled = abs / unit.div;
  const text = scaled.toFixed(2).replace(/\.?0+$/, "");
  return `${sign}${text}${unit.suffix}`;
}
