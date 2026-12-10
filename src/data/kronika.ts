// The chronicle's content: every .md file in ./kronika/ becomes an entry at
// build time. To add a session, add a file there and deploy - see chronicle.ts
// for the format and ./kronika/_sablona.md for a template to copy. Files that
// start with "_" are left out of the app.
import { parseEntry, sortEntries, type ChronicleEntry } from './chronicle';

const files = import.meta.glob<string>(['./kronika/*.md', '!./kronika/_*.md'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const KRONIKA: ChronicleEntry[] = sortEntries(
  Object.entries(files).map(([path, raw]) => parseEntry(path, raw)),
);
