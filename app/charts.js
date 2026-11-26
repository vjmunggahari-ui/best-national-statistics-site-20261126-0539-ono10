// Canvas charts for WorldLedger — no library, hand-rolled, one job each.
// All three read the same device-pixel-ratio scaling helper so charts stay
// sharp on retina screens and in screenshots. Colours come from the site
// tokens: teal is the data hue, rust only flags a problem value.
import { fmtCompact } from "./format.js";

const TEAL = "#0e6b6b";
const TEAL_SOFT = "#7fb3b3";
const GOLD = "#b98a1d";
const RUST = "#b3402a";
const INK = "#1a1a18";
const GREY = "#8a857a";

function setup(canvas, h){
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}
function niceMax(v){
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

// Horizontal bar list: [{label, value, display, flag}]. One row per item,
// bar length encodes value, label left, value right. Used by Rankings and
// by the country profile's "vs region" panel.
export function hbar(canvas, items, opts = {}){
  const rowH = opts.rowH || 30;
  const max = niceMax(Math.max(...items.map(d => d.value)));
  const { ctx, w, h } = setup(canvas, items.length * rowH + 8);
  ctx.font = "13px system-ui, sans-serif";
  items.forEach((d, i) => {
    const y = 8 + i * rowH;
    const labelW = opts.labelW || 132;
    const valW = 74;
    const barX = labelW + 8;
    const barW = w - barX - valW - 8;
    ctx.fillStyle = INK;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(d.label, 0, y + rowH / 2 - 1, labelW);
    ctx.fillStyle = "#ece7dc";
    ctx.fillRect(barX, y + 7, barW, rowH - 16);
    const bw = Math.max(2, (d.value / max) * barW);
    ctx.fillStyle = d.flag ? RUST : (d.accent ? GOLD : TEAL);
    ctx.fillRect(barX, y + 7, bw, rowH - 16);
    ctx.fillStyle = d.flag ? RUST : INK;
    ctx.textAlign = "right";
    ctx.fillText(d.display, w, y + rowH / 2 - 1);
  });
  return h;
}

// Grouped bars: one group per indicator, one bar per country. Used by the
// Compare view. values are normalised per indicator (each indicator's
// selected leader maps to full height) so different units share one chart.
// groups carry displays[]: a short value label drawn above each bar.
export function groupedBars(canvas, groups, series){
  // groups: [{label, values:[...per series], displays:[...]}], series: [{label, color}]
  const { ctx, w, h } = setup(canvas, 220);
  const padL = 8, padB = 34, padT = 40, padR = 8;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const n = groups.length, m = series.length;
  const gw = plotW / n, bw = Math.min(26, (gw - 14) / m);
  ctx.font = "12px system-ui, sans-serif";
  groups.forEach((g, gi) => {
    const max = Math.max(...g.values);
    g.values.forEach((v, si) => {
      const bh = max > 0 ? (v / max) * plotH : 0;
      const x = padL + gi * gw + (gw - m * bw) / 2 + si * bw;
      ctx.fillStyle = series[si].color;
      ctx.fillRect(x, padT + plotH - bh, bw - 3, bh);
      if (g.displays){
        ctx.fillStyle = INK;
        ctx.font = "10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(g.displays[si], x + (bw - 3) / 2, padT + plotH - bh - 6);
      }
    });
    ctx.fillStyle = INK;
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(g.label, padL + gi * gw + gw / 2, h - 18);
  });
  // Legend
  let lx = padL;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  series.forEach(s => {
    ctx.fillStyle = s.color;
    ctx.fillRect(lx, 8, 10, 10);
    ctx.fillStyle = INK;
    ctx.fillText(s.label, lx + 14, 13);
    lx += 14 + ctx.measureText(s.label).width + 18;
  });
  ctx.fillStyle = GREY;
  ctx.font = "11px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("Scaled to selected leader (=100%)", w - padR, 13);
  return h;
}

// Line chart: trend 2015-2024. series: [{label, values[10], color}]
// Nulls are gaps: the line breaks at missing years and the axis uses only
// published values (Ukraine unemployment ends 2021, Argentina inflation
// starts 2018, DR Congo / Myanmar inflation has no published years at all).
export function lineChart(canvas, series, opts = {}){
  const { ctx, w, h } = setup(canvas, opts.height || 220);
  const padL = 46, padB = 26, padT = 14, padR = 10;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const all = series.flatMap(s => s.values).filter(v => v !== null && v !== undefined);
  if (!all.length) return h;
  const min = Math.min(...all), max = Math.max(...all);
  const lo = min - (max - min) * 0.08, hi = max + (max - min) * 0.08;
  const hi2 = hi <= lo ? lo + 1 : hi;
  const X = i => padL + (i / 9) * plotW;
  const Y = v => padT + plotH - ((v - lo) / (hi2 - lo)) * plotH;
  ctx.strokeStyle = "#e3ded4";
  ctx.lineWidth = 1;
  ctx.font = "11px system-ui, sans-serif";
  ctx.fillStyle = GREY;
  ctx.textAlign = "right";
  [0, 0.5, 1].forEach(f => {
    const v = lo + (hi2 - lo) * f;
    ctx.beginPath(); ctx.moveTo(padL, Y(v)); ctx.lineTo(w - padR, Y(v)); ctx.stroke();
    ctx.fillText(fmtCompact(v), padL - 6, Y(v) + 4);
  });
  ctx.textAlign = "center";
  for (let i = 0; i < 10; i += 3){
    ctx.fillText(String(2015 + i), X(i), h - 8);
  }
  ctx.fillText("2024", X(9), h - 8);
  series.forEach(s => {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    let pen = false;
    s.values.forEach((v, i) => {
      if (v === null || v === undefined){ pen = false; return; }
      if (pen) ctx.lineTo(X(i), Y(v));
      else { ctx.moveTo(X(i), Y(v)); pen = true; }
    });
    ctx.stroke();
    const last = s.values.map((v, i) => [v, i]).filter(([v]) => v !== null && v !== undefined).pop();
    if (last){
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(X(last[1]), Y(last[0]), 3.5, 0, Math.PI * 2); ctx.fill();
    }
  });
  // Legend
  let lx = padL;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  series.forEach(s => {
    ctx.fillStyle = s.color;
    ctx.fillRect(lx, 4, 10, 3);
    ctx.fillStyle = INK;
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(s.label, lx + 14, 6);
    lx += 14 + ctx.measureText(s.label).width + 18;
  });
  return h;
}
export const CHART_COLORS = { teal: TEAL, gold: GOLD, rust: RUST, soft: TEAL_SOFT };
