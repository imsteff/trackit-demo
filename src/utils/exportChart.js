const LEGEND_FONT = '12px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
const LEGEND_TEXT = '#475569';
const SWATCH = 11;
const SWATCH_GAP = 6;
const ITEM_GAP = 18;
const ROW_H = 18;
const PAD_TOP = 12;
const PAD_BOTTOM = 6;

const layoutLegend = (items, maxWidth) => {
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = LEGEND_FONT;
  const rows = [];
  let row = { items: [], width: 0 };
  for (const it of items) {
    const w = SWATCH + SWATCH_GAP + measure.measureText(it.label).width;
    const advance = row.items.length ? ITEM_GAP + w : w;
    if (row.items.length && row.width + advance > maxWidth) {
      rows.push(row);
      row = { items: [], width: 0 };
      row.items.push({ ...it, w });
      row.width = w;
    } else {
      row.items.push({ ...it, w });
      row.width += advance;
    }
  }
  if (row.items.length) rows.push(row);
  return { rows, height: PAD_TOP + rows.length * ROW_H + PAD_BOTTOM };
};

const drawLegend = (ctx, layout, width, top) => {
  ctx.font = LEGEND_FONT;
  ctx.textBaseline = 'middle';
  let y = top + PAD_TOP + ROW_H / 2;
  for (const row of layout.rows) {
    let x = Math.max(0, (width - row.width) / 2);
    for (const it of row.items) {
      ctx.fillStyle = it.color;
      ctx.beginPath();
      ctx.arc(x + SWATCH / 2, y, SWATCH / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = LEGEND_TEXT;
      ctx.textAlign = 'left';
      ctx.fillText(it.label, x + SWATCH + SWATCH_GAP, y);
      x += it.w + ITEM_GAP;
    }
    y += ROW_H;
  }
};

const chartToBlob = (svg, { format = 'image/png', scale = 2, background = null, legend = null } = {}) =>
  new Promise((resolve, reject) => {
    const rect = svg.getBoundingClientRect();
    const width = Math.ceil(rect.width) || svg.clientWidth || 640;
    const height = Math.ceil(rect.height) || svg.clientHeight || 320;

    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', width);
    clone.setAttribute('height', height);
    clone.style.fontFamily = 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif';

    const xml = new XMLSerializer().serializeToString(clone);
    const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);

    const legendItems = legend && legend.length ? legend : null;
    const layout = legendItems ? layoutLegend(legendItems, width) : null;
    const legendH = layout ? layout.height : 0;

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = (height + legendH) * scale;
      const ctx = canvas.getContext('2d');
      if (background) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      if (layout) drawLegend(ctx, layout, width, height);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), format);
    };
    img.onerror = reject;
    img.src = src;
  });

const saveBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const downloadChartImage = async (svg, baseName, type = 'png', legend = null) => {
  const jpeg = type === 'jpeg';
  const blob = await chartToBlob(svg, {
    format: jpeg ? 'image/jpeg' : 'image/png',
    background: jpeg ? '#ffffff' : null,
    legend,
  });
  saveBlob(blob, `${baseName}.${jpeg ? 'jpg' : 'png'}`);
};

export const printChart = async (svg, title = 'Chart', legend = null) => {
  const blob = await chartToBlob(svg, { format: 'image/png', background: '#ffffff', legend });
  const url = URL.createObjectURL(blob);
  const w = window.open('', '_blank');
  if (!w) { URL.revokeObjectURL(url); return; }
  w.document.write(
    `<html><head><title>${title}</title></head>` +
    `<body style="margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh">` +
    `<img src="${url}" style="max-width:100%" onload="window.focus();window.print();" ` +
    `onafterprint="window.close()"/></body></html>`,
  );
  w.document.close();
};
