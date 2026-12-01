// Kronika družiny: one file per session in src/data/kronika/, written by hand
// and shipped with the app - whoever opens the app reads the same chronicle,
// with no server and nothing to sync. This module is the pure part (file
// format, sorting, dates); the files themselves are collected in kronika.ts.
//
// A file is named YYYY-MM-DD-anything.md (the day of the session) and looks like
//
//   ---
//   title: Shledání bratrů
//   pj: Honza
//   ---
//
//   What happened, as plain text. Blank lines separate paragraphs.

export interface ChronicleEntry {
  /** File name without the extension; unique, so it doubles as the React key. */
  id: string;
  /** Real-world day of the session, YYYY-MM-DD; '' when the file name has none. */
  date: string;
  title: string;
  /** Who ran the game that session - the group takes turns. Optional. */
  pj: string;
  text: string;
}

const DATED_NAME = /^(\d{4}-\d{2}-\d{2})(?:-(.*))?$/;

/** "2026-11-21-shledani-bratru.md" (or a whole path to it) → "2026-11-21-shledani-bratru". */
function baseName(path: string): string {
  return path.replace(/^.*[\\/]/, '').replace(/\.md$/i, '');
}

/** Split off the `--- key: value ---` block at the top; files without one are all text. */
function splitFrontMatter(raw: string): { meta: Record<string, string>; body: string } {
  const text = raw.replace(/\r\n?/g, '\n').replace(/^﻿/, '');
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (!match) return { meta: {}, body: text };
  const meta: Record<string, string> = {};
  for (const line of match[1].split('\n')) {
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const value = line.slice(colon + 1).trim();
    // Quotes are optional, but YAML habits die hard.
    meta[line.slice(0, colon).trim().toLowerCase()] = value.replace(/^(["'])(.*)\1$/, '$2');
  }
  return { meta, body: text.slice(match[0].length) };
}

/** Turn one chronicle file into an entry. Never throws: a sloppy file still shows up. */
export function parseEntry(path: string, raw: string): ChronicleEntry {
  const id = baseName(path);
  const [, date = '', slug = id] = DATED_NAME.exec(id) ?? [];
  const { meta, body } = splitFrontMatter(raw);
  // No title in the file: make one from the file name ("noc-v-hvozdu" → "Noc v hvozdu").
  const fromName = slug.replace(/[-_]+/g, ' ').trim();
  return {
    id,
    date,
    title: meta.title || fromName.charAt(0).toUpperCase() + fromName.slice(1),
    pj: meta.pj ?? '',
    text: body.trim(),
  };
}

/** Newest session first; undated files (a naming mistake) sink to the bottom. */
export function sortEntries(entries: ChronicleEntry[]): ChronicleEntry[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

const dayFormat = new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' });

/** "2026-11-21" → "21. listopadu 2026". */
export function formatDay(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return y && m && d ? dayFormat.format(new Date(y, m - 1, d)) : date;
}

/** "Noc v Mlžném hvozdu" → "noc-v-mlznem-hvozdu", for file names. */
export function slugify(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The inverse of parseEntry: the file an entry would be stored in. */
export function entryToFile(entry: Pick<ChronicleEntry, 'date' | 'title' | 'pj' | 'text'>): {
  name: string;
  content: string;
} {
  const meta = [`title: ${entry.title.trim()}`, ...(entry.pj.trim() ? [`pj: ${entry.pj.trim()}`] : [])];
  return {
    name: `${[entry.date, slugify(entry.title)].filter(Boolean).join('-') || 'zapis'}.md`,
    content: `---\n${meta.join('\n')}\n---\n\n${entry.text.trim()}\n`,
  };
}
