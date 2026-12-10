import { useRef, useState } from 'react';
import { useCharacter } from './state/useCharacter';
import { PostavaScreen } from './screens/PostavaScreen';
import { SchopnostiScreen } from './screens/SchopnostiScreen';
import { VybavaScreen } from './screens/VybavaScreen';
import { BojScreen } from './screens/BojScreen';
import { KronikaScreen } from './screens/KronikaScreen';
import { PravidlaScreen } from './screens/PravidlaScreen';
import { InfoButton } from './components/InfoDialog';
import { MoreSheet, type MoreItem } from './components/MoreSheet';
import { NewCharacterDialog } from './components/NewCharacterWizard';

type Tab = 'postava' | 'schopnosti' | 'vybava' | 'boj' | 'kronika' | 'pravidla';

// Tabs with a hint are secondary: on a phone they live in the "Více" sheet (where the
// hint is shown) and only join the bar once it is wide enough. New tabs go there too.
const TABS: Array<{ id: Tab; label: string; hint?: string }> = [
  { id: 'postava', label: 'Postava' },
  { id: 'schopnosti', label: 'Schopnosti' },
  { id: 'vybava', label: 'Výbava' },
  { id: 'boj', label: 'Boj' },
  { id: 'kronika', label: 'Kronika', hint: 'Zápisy ze sezení' },
  { id: 'pravidla', label: 'Pravidla', hint: 'Tahák a co hrajeme jinak než kniha' },
];

export default function App() {
  const store = useCharacter();
  const [tab, setTab] = useState<Tab>('boj');
  const [moreOpen, setMoreOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function onImport(file: File | undefined) {
    if (!file) return;
    try {
      await store.importJson(file);
    } catch {
      alert('Soubor se nepodařilo načíst. Čekám JSON vyexportovaný z tohoto deníku.');
    }
  }

  const moreTabs: MoreItem[] = TABS.filter((t) => t.hint).map((t) => ({
    id: t.id,
    label: t.label,
    hint: t.hint ?? '',
    current: tab === t.id,
    onSelect: () => setTab(t.id),
  }));
  const inMore = moreTabs.some((t) => t.current);

  const moreActions: MoreItem[] = [
    {
      id: 'nova-postava',
      label: 'Nová postava',
      hint: 'Průvodce tvorbou – nahradí současnou postavu',
      onSelect: () => setWizardOpen(true),
    },
    {
      id: 'poslat-pj',
      label: 'Poslat PJ',
      hint: 'Sdílet soubor postavy s Pánem jeskyně',
      onSelect: () => void store.shareJson(),
    },
    {
      id: 'ulozit-zalohu',
      label: 'Uložit zálohu',
      hint: 'Stáhnout postavu jako soubor JSON',
      onSelect: store.exportJson,
    },
    {
      id: 'nacist',
      label: 'Načíst',
      hint: 'Obnovit postavu ze zálohy',
      onSelect: () => fileInput.current?.click(),
    },
  ];

  return (
    <div className="app">
      <header className="topbar">
        <h1>{store.character.identity.name || 'Deník dobrodruha'}</h1>
        <div className="topbar__actions">
          <InfoButton variant="player" />
        </div>
      </header>

      <main>
        {tab === 'postava' && <PostavaScreen store={store} />}
        {tab === 'schopnosti' && <SchopnostiScreen store={store} />}
        {tab === 'vybava' && <VybavaScreen store={store} />}
        {tab === 'boj' && <BojScreen store={store} />}
        {tab === 'kronika' && (
          <div className="screen">
            <KronikaScreen />
          </div>
        )}
        {tab === 'pravidla' && (
          <div className="screen">
            <PravidlaScreen />
          </div>
        )}
      </main>

      <nav className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={[
              'tabs__tab',
              t.hint ? 'tabs__tab--secondary' : '',
              tab === t.id ? 'tabs__tab--active' : '',
            ].join(' ')}
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <button
          type="button"
          className={inMore ? 'tabs__tab tabs__tab--more tabs__tab--holds-active' : 'tabs__tab tabs__tab--more'}
          aria-haspopup="dialog"
          onClick={() => setMoreOpen(true)}
        >
          Více
        </button>
      </nav>

      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} tabs={moreTabs} actions={moreActions} />
      <NewCharacterDialog store={store} open={wizardOpen} onClose={() => setWizardOpen(false)} />
      <input
        ref={fileInput}
        type="file"
        accept="application/json"
        hidden
        onChange={(e) => {
          void onImport(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}