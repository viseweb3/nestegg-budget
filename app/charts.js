// NestEgg charts: small SVG builders, no library. Every chart is drawn
// from the household's own figures, so it always matches the numbers
// beside it.

import { moneyShort } from './format.js';

// Donut of spending by category. `parts` is [{name, value, color}].
export function donut(parts, size = 190) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 30;
  let angle = -Math.PI / 2;
  const slices = [];
  for (const p of parts) {
    if (p.value <= 0) continue;
    const frac = p.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    slices.push(`<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${p.color}"><title>${p.name}: ${moneyShort(p.value)}</title></path>`);
  }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category donut chart">${slices.join('')}
  <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="19" font-weight="800" fill="#14382a">${moneyShort(total)}</text>
  <text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="11" fill="#5f6f66">spent in Nov</text></svg>`;
}

// Vertical bars for a series of months. `bars` is [{label, income, spent}].
export function monthBars(bars, height = 210) {
  const width = 560;
  const max = Math.max(...bars.map((b) => Math.max(b.income, b.spent)), 1);
  const gap = 14, groupW = (width - gap * (bars.length - 1)) / bars.length;
  const barW = Math.min(26, (groupW - 10) / 2);
  const base = height - 26;
  const scale = (v) => (v / max) * (base - 18);
  let svg = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Income versus spending by month">`;
  bars.forEach((b, i) => {
    const x = i * (groupW + gap) + (groupW - barW * 2 - 6) / 2;
    const ih = scale(b.income), sh = scale(b.spent);
    svg += `<rect x="${x.toFixed(1)}" y="${(base - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="3" fill="#2e7d52"><title>${b.label} income ${moneyShort(b.income)}</title></rect>`;
    svg += `<rect x="${(x + barW + 6).toFixed(1)}" y="${(base - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="3" fill="#f4b942"><title>${b.label} spending ${moneyShort(b.spent)}</title></rect>`;
    svg += `<text x="${(x + barW + 3).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#5f6f66">${b.label}</text>`;
  });
  svg += `<line x1="0" y1="${base}" x2="${width}" y2="${base}" stroke="#e3ddd0" stroke-width="1"/>`;
  svg += `<text x="0" y="14" font-size="12" fill="#2e7d52" font-weight="700">■ Income</text><text x="74" y="14" font-size="12" fill="#8a5a12" font-weight="700">■ Spending</text></svg>`;
  return svg;
}

// Horizontal bar rows for a ranked list, e.g. top categories.
export function rankBars(rows, maxValue) {
  return rows.map((r) => {
    const pct = maxValue > 0 ? Math.round((r.value / maxValue) * 100) : 0;
    return `<div class="bar-row"><span>${r.label}</span>
      <span class="bar-track"><span class="bar-fill" style="display:block;width:${pct}%"></span></span>
      <span class="bar-val">${moneyShort(r.value)}</span></div>`;
  }).join('');
}
