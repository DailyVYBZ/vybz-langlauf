// Reads the Markdown tables of release/einreichungen.md and release/ankuendigung.md.
import { readText } from '../struktur/lib.mjs';

/** Rows of the first table as objects keyed by the header cells. */
export function tableRows(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().startsWith('|'));
  if (lines.length < 2) return [];
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const head = cells(lines[0]);
  return lines.slice(2).map((l) => Object.fromEntries(cells(l).map((c, i) => [head[i], c])));
}

export const readRows = (rel) => tableRows(readText(rel));

/** Problems of one row: a status outside the allowed set, or a done row without ISO date and https link. */
export function rowProblems(row, label, allowed, open, skipped) {
  const out = [];
  if (!allowed.includes(row.Status)) out.push(`${label}: unknown status "${row.Status}"`);
  else if (row.Status !== open && row.Status !== skipped) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.Datum)) out.push(`${label}: date missing`);
    if (!/^https:\/\/\S+$/.test(row.Link)) out.push(`${label}: https link missing`);
  }
  return out;
}
