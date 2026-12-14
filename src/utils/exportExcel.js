const cell = (val) => {
  const s = val == null ? '' : String(val);
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
};

export const downloadExcel = (filename, columns, rows) => {
  const head = columns.map((c) => `<th>${cell(c.label)}</th>`).join('');
  const body = rows
    .map((row) => `<tr>${columns.map((c) => `<td>${cell(c.value(row))}</td>`).join('')}</tr>`)
    .join('');
  const html = `<table border="1"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;

  const blob = new Blob([`﻿<html><head><meta charset="utf-8"></head><body>${html}</body></html>`], {
    type: 'application/vnd.ms-excel',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
