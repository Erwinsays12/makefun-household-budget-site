// Hearth & Ledger — small chart builders. Plain SVG, no libraries:
// a donut of spending by category and a bar chart of monthly spending.

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function donutSlice(cx, cy, rOuter, rInner, startAngle, endAngle, color) {
  const large = endAngle - startAngle > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOuter, startAngle);
  const [x2, y2] = polar(cx, cy, rOuter, endAngle);
  const [x3, y3] = polar(cx, cy, rInner, endAngle);
  const [x4, y4] = polar(cx, cy, rInner, startAngle);
  return `<path d="M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z" fill="${color}"><title>${color}</title></path>`;
}

// Spending donut. `slices` is [{name, value, color}]. Categories with a
// zero value are skipped. Returns an SVG string with a centre label.
export function spendingDonut(slices, totalLabel, totalSub) {
  const shown = slices.filter((s) => s.value > 0);
  const total = shown.reduce((sum, s) => sum + s.value, 0);
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  let angle = 0;
  const paths = shown.map((s) => {
    const sweep = (s.value / total) * 360;
    const path = donutSlice(cx, cy, 104, 66, angle, angle + sweep, s.color);
    angle += sweep;
    return path;
  });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Donut chart of spending by category">
    ${paths.join("\n    ")}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-center">${totalLabel}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-sub">${totalSub}</text>
  </svg>`;
}

// Monthly spending bars. `months` is [{month, spent}], the last one is
// highlighted as the current month. Returns an HTML string.
export function monthlyBars(months) {
  const max = Math.max(...months.map((m) => m.spent));
  const cols = months.map((m, i) => {
    const height = Math.max(6, Math.round((m.spent / max) * 120));
    const now = i === months.length - 1 ? " now" : "";
    return `<div class="col${now}">
      <span class="col-val">$${m.spent.toLocaleString("en-US")}</span>
      <div class="col-bar" style="height:${height}px" title="${m.month}: $${m.spent.toLocaleString("en-US")}"></div>
      <span class="col-name">${m.month}</span>
    </div>`;
  });
  return `<div class="month-bars" role="img" aria-label="Bar chart of monthly spending, June to November">${cols.join("\n")}</div>`;
}
