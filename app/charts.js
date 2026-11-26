// NestEgg — one small canvas bar chart, drawn with the plain canvas API. No
// libraries, no network: the numbers come from the household's own data.

// Draws vertical bars for {label, value, color} rows on the canvas. Handles
// high-DPI screens by scaling to the canvas's display size.
function drawBarChart(canvas, rows) {
  if (!canvas || !rows || !rows.length) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 640;
  const height = canvas.clientHeight || 260;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const padLeft = 56;
  const padBottom = 26;
  const padTop = 14;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const max = Math.max.apply(null, rows.map((r) => r.value).concat([1]));

  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#6f6a5c';
  ctx.strokeStyle = '#e7dfcf';
  ctx.lineWidth = 1;
  // Gridlines and value labels.
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    const y = padTop + plotH - (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText('$' + Math.round(v).toLocaleString('en-US'), padLeft - 8, y + 4);
  }

  const gap = 10;
  const barW = Math.max(18, (plotW - gap * (rows.length - 1)) / rows.length);
  rows.forEach((row, i) => {
    const h = Math.max(2, (plotH * row.value) / max);
    const x = padLeft + i * (barW + gap);
    const y = padTop + plotH - h;
    ctx.fillStyle = row.color || '#1e6b47';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, h, [4, 4, 0, 0]);
    ctx.fill();
    ctx.textAlign = 'center';
    if (y - 6 < padTop + 2) {
      // A near-full bar: put its value inside the bar, in white, so it never
      // collides with the axis label above it.
      ctx.fillStyle = '#fffdf8';
      ctx.fillText(fmtMoney0(row.value), x + barW / 2, y + 16);
    } else {
      ctx.fillStyle = '#253021';
      ctx.fillText(fmtMoney0(row.value), x + barW / 2, y - 6);
    }
    ctx.fillStyle = '#6f6a5c';
    const label = row.label.length > 12 ? row.label.slice(0, 11) + '…' : row.label;
    ctx.fillText(label, x + barW / 2, height - 8);
  });
}
