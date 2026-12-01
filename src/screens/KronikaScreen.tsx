// Kronika družiny - read-only, shared by the player's sheet (a tab) and the PJ
// view (a section). The entries are files in src/data/kronika/ and come with
// the build, so everyone who opens the app sees the same chronicle.
import { useState } from 'react';
import { KRONIKA } from '../data/kronika';
import { formatDay, type ChronicleEntry } from '../data/chronicle';
import { LegacyChronicle } from '../components/LegacyChronicle';

export function KronikaScreen() {
  // The latest session is open for reading; the rest unfold on a tap.
  const [openId, setOpenId] = useState<string | undefined>(KRONIKA[0]?.id);

  return (
    <section className="kronika">
      <h2 className="heading">Kronika družiny</h2>

      <LegacyChronicle />

      {KRONIKA.length === 0 ? (
        <p className="note">Kronika je zatím prázdná. První zápis přibude po dalším sezení.</p>
      ) : (
        <ol className="kronika__list">
          {KRONIKA.map((entry) => (
            <li key={entry.id} className="zapis">
              <Entry
                entry={entry}
                open={entry.id === openId}
                onToggle={() => setOpenId(entry.id === openId ? undefined : entry.id)}
              />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Entry({ entry, open, onToggle }: { entry: ChronicleEntry; open: boolean; onToggle: () => void }) {
  return (
    <article>
      <button type="button" className="zapis__head" aria-expanded={open} onClick={onToggle}>
        {entry.date && <span className="zapis__date">{formatDay(entry.date)}</span>}
        <span className="zapis__title">{entry.title}</span>
      </button>
      {open && (
        <div className="zapis__body">
          {entry.pj && <p className="note">PJ: {entry.pj}</p>}
          {entry.text ? <p className="zapis__text">{entry.text}</p> : <p className="note">Zápis zatím nemá text.</p>}
        </div>
      )}
    </article>
  );
}
