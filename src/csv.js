export function parseCsv(text) {
  return parseCsvReport(text).items;
}

export function parseCsvReport(text) {
  const items = [];
  let skipped = 0;
  let rankColumn = false;
  for (const line of String(text).split(/\r?\n/)) {
    if (line.trim() === '') continue;
    if (/^rank\s*,\s*(video\s+)?title\s*,\s*url$/i.test(line.trim())) {
      rankColumn = true;
      continue;
    }
    const comma = line.lastIndexOf(',');
    if (comma === -1) {
      skipped += 1;
      continue;
    }
    let title = line.slice(0, comma);
    const url = parseField(line.slice(comma + 1));
    if (rankColumn) title = title.replace(/^\d+\s*,\s*/, '');
    const cleanTitle = parseField(title);
    if (cleanTitle === '' || url === '') {
      skipped += 1;
      continue;
    }
    if ((cleanTitle.toLowerCase() === 'title' || cleanTitle.toLowerCase() === 'video title') && url.toLowerCase() === 'url') {
      continue;
    }
    if (!/^https?:\/\//i.test(url)) {
      skipped += 1;
      continue;
    }
    items.push({ id: items.length, title: cleanTitle, url });
  }
  return { items, skipped };
}

function parseField(value) {
  const field = value.trim();
  if (field.startsWith('"') && field.endsWith('"')) {
    return field.slice(1, -1).replace(/""/g, '"');
  }
  return field;
}
