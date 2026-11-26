// Number formatting for WorldLedger. One job: turn raw indicator values into
// the exact strings the site shows, consistently everywhere (a number shown
// twice must agree). Missing data is always an em dash, never a fake zero.
export function fmtInt(n){
  if (n === null || n === undefined) return "—";
  return Math.round(n).toLocaleString("en-US");
}
export function fmtMoney(n){
  // GDP: $29.30T / $1.83T / $638.37B / $75.72B — two decimals, T/B suffix.
  if (n === null || n === undefined) return "—";
  const abs = Math.abs(n);
  if (abs >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T";
  if (abs >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return "$" + (n / 1e6).toFixed(1) + "M";
  return "$" + fmtInt(n);
}
export function fmtMoneyFull(n){
  if (n === null || n === undefined) return "—";
  return "$" + Math.round(n).toLocaleString("en-US");
}
export function fmtUsd(n){
  if (n === null || n === undefined) return "—";
  return "$" + Math.round(n).toLocaleString("en-US");
}
export function fmtPct(n, dp = 1){
  if (n === null || n === undefined) return "—";
  return n.toFixed(dp) + "%";
}
export function fmtNum(n, dp = 1){
  if (n === null || n === undefined) return "—";
  return n.toFixed(dp);
}
export function fmtCompact(n){
  // Population: 1.41B / 340.0M / 51.8M — one decimal, B/M suffix.
  // GDP trends reach trillions: 4.11T / 5.33T (the old code had no T
  // branch, so a $5.33T axis label came out as "5330.21B" and clipped).
  if (n === null || n === undefined) return "—";
  const abs = Math.abs(n);
  if (abs >= 1e12) return (n / 1e12).toFixed(2).replace(/\.00$/, "") + "T";
  if (abs >= 1e9) return (n / 1e9).toFixed(2).replace(/\.00$/, "") + "B";
  if (abs >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (abs >= 1e3) return (n / 1e3).toFixed(1) + "k";
  return String(Math.round(n));
}
export function fmtRank(n){ return "#" + n; }
// Median of a list of numbers (nulls skipped).
export function median(xs){
  const s = xs.filter(v => v !== null && v !== undefined).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
export function sum(xs){ return xs.reduce((a, b) => a + (b || 0), 0); }
