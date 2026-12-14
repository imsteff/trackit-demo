export function decodeHtmlEntities(str) {
  if (!str) return '';
  const txt = document.createElement('textarea');
  txt.innerHTML = str;
  return txt.value;
}

export function getPlainSubject(raw) {
  if (!raw) return '—';
  const decoded = decodeHtmlEntities(raw);
  if (!decoded.trim().startsWith('<')) return decoded.trim() || '—';
  const tmp = document.createElement('div');
  tmp.innerHTML = decoded;
  const th = tmp.querySelector('th');
  if (th?.textContent?.trim()) return th.textContent.trim();
  const text = (tmp.textContent || '').replace(/\s+/g, ' ').trim();
  return text.slice(0, 100) || '—';
}

export function ticketSubject(ticket) {
  return getPlainSubject(ticket?.helpdesk?.subject || ticket?.subject || ticket?.details);
}

export function extractDetailField(details, label) {
  if (!details) return '';
  const decoded = decodeHtmlEntities(details);
  if (!decoded.includes('<')) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = decoded;
  const target = label.trim().toLowerCase();
  for (const cell of tmp.querySelectorAll('td')) {
    if ((cell.textContent || '').trim().toLowerCase() === target) {
      const value = cell.nextElementSibling?.textContent?.trim();
      if (value) return value;
    }
  }
  return '';
}

const TITLE_ACRONYMS = new Set([
  'TV', 'IT', 'POS', 'PC', 'ID', 'IP', 'LAN', 'USB', 'HDMI', 'CCTV', 'UPS', 'CPU', 'ATM',
  'SSBT', 'MVP', 'NO', 'NO.', 'RFID',
]);

export function formatBlobTitle(raw) {
  const s = (raw || '').trim();
  if (!s) return '';
  return s
    .split(/\s+/)
    .map((word) => {
      if (!/[a-z]/i.test(word)) return word;
      if (TITLE_ACRONYMS.has(word.toUpperCase())) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

const escapeHtml = (s) =>
  (s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function cellText(cell, { multiline = false } = {}) {
  const clone = cell.cloneNode(true);
  clone.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
  const raw = clone.textContent || '';
  if (!multiline) return raw.replace(/\s+/g, ' ').trim();
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function parseItDetails(details) {
  if (!details) return null;
  const decoded = decodeHtmlEntities(details);
  if (!decoded.includes('<')) return null;
  const tmp = document.createElement('div');
  tmp.innerHTML = decoded;
  const table = tmp.querySelector('table');
  if (!table) return null;

  let title = '';
  const fields = {};
  let description = '';

  for (const row of table.querySelectorAll('tr')) {
    const th = row.querySelector('th');
    if (th) {
      const t = cellText(th);
      if (!title) title = t;
      continue;
    }
    const cells = row.querySelectorAll('td');
    if (cells.length >= 2) {
      const label = cellText(cells[0]);
      const value = cellText(cells[1]);
      if (label) fields[label] = value;
    } else if (cells.length === 1) {
      const v = cellText(cells[0], { multiline: true });
      if (v) description = v;
    }
  }

  if (!title && Object.keys(fields).length === 0 && !description) return null;
  const descriptionHtml = description ? escapeHtml(description).replace(/\n/g, '<br>') : '';
  return { title, fields, description, descriptionHtml };
}

export function parseChatBody(body) {
  if (!body) return '';
  if (!body.includes('Content-Type:')) return body;

  const HEADER_MARKERS = ['quoted-printable', '7bit', '8bit', 'base64'];
  let contentStart = -1;
  for (const marker of HEADER_MARKERS) {
    const idx = body.lastIndexOf(marker);
    if (idx !== -1) { contentStart = idx + marker.length; break; }
  }
  if (contentStart === -1) {
    const idx = body.lastIndexOf('Content-Transfer-Encoding:');
    if (idx !== -1) {
      const eol = body.indexOf('\n', idx);
      contentStart = eol !== -1 ? eol : idx + 30;
    }
  }

  if (contentStart !== -1) {
    const raw = body.slice(contentStart).trimStart();
    const decoded = raw
      .replace(/=\r?\n/g, '')
      .replace(/=([A-Fa-f0-9]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
    return decoded.trim() || body;
  }

  return body;
}
