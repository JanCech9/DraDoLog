// "O aplikaci" – about + quick guide, shared by the player's sheet and the PJ view.
// Uses the native <dialog> element: focus trap, Esc to close and the backdrop
// come from the browser, so there is no extra state beyond open/closed.
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';

export type InfoVariant = 'player' | 'pj';

export function InfoButton({ variant }: { variant: InfoVariant }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="info-btn"
        aria-label="O aplikaci a nápověda"
        title="O aplikaci a nápověda"
        onClick={() => setOpen(true)}
      >
        i
      </button>
      <InfoDialog variant={variant} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function InfoDialog({ variant, open, onClose }: { variant: InfoVariant; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // A click on the ::backdrop is reported as a click on the <dialog> itself.
  function onClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    <dialog ref={ref} className="dialog info" aria-labelledby="info-title" onClose={onClose} onClick={onClick}>
      <div className="dialog__panel">
        <header className="dialog__header">
          <h2 id="info-title">{variant === 'pj' ? 'Pohled Pána jeskyně' : 'DraDoLog'}</h2>
          <button type="button" className="chip" onClick={onClose} autoFocus>
            Zavřít
          </button>
        </header>
        <div className="dialog__body">{variant === 'pj' ? <PjGuide /> : <PlayerGuide />}</div>
      </div>
    </dialog>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="info__section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function PlayerGuide() {
  return (
    <>
      <p className="info__lead">
        Digitální deník postavy pro <strong>Dračí doupě 1.6</strong> (Pravidla pro začátečníky). Je dělaný pro mobil
        u stolu: kostky házíte normálně, deník hlídá čísla – životy, magenergii, peníze a zkušenosti.
      </p>

      <Section title="Rychlý start">
        <ol>
          <li>
            <strong>Nová postava</strong> (dole pod <strong>Více</strong>) – krok za krokem: jméno, rasa, povolání, přesvědčení, hody na
            vlastnosti, životy, počáteční peníze a nákup výbavy. Rasa a povolání se pak už nemění.
          </li>
          <li>
            <strong>Výbava</strong> – dokup zbraně, zbroj a věci z katalogu (nebo vlastní) a nasaď je.
          </li>
          <li>
            <strong>Boj</strong> – během hry už jen ťukáš: životy a magenergie.
          </li>
        </ol>
        <p>
          Útočné číslo (i na dálku), obranné číslo, iniciativu, bonusy ani naložení nezapisuješ – deník je počítá sám z vlastností a
          výbavy.
        </p>
      </Section>

      <Section title="Záložky">
        <dl>
          <dt>Postava</dt>
          <dd>Základní údaje, vlastnosti s bonusy, zkušenosti, postup na další úroveň a příběh postavy.</dd>
          <dt>Schopnosti</dt>
          <dd>Schopnosti povolání podle úrovně, šance v %, kouzla (učení a sesílání) a lučba pro alchymisty.</dd>
          <dt>Výbava</dt>
          <dd>Inventář, peníze, obchod a nosnost. Peníze se počítají v měďácích a také něco váží.</dd>
          <dt>Boj</dt>
          <dd>Velké počítadlo životů, ÚČ, ÚČ na dálku, OČ, iniciativa, magenergie, odpočinek a jídlo (Najíst se ubere denní příděl).</dd>
          <dt>Kronika</dt>
          <dd>Zápisy ze sezení – co se stalo a kdo vedl hru. Jen ke čtení, pro všechny stejná.</dd>
          <dt>Pravidla</dt>
          <dd>Tahák: co hrajeme jinak než kniha (bez útočnosti, střelba jedním číslem, smečka…) a pravidla ve zkratce.</dd>
          <dt>Více</dt>
          <dd>
            Na telefonu se sem schovají Kronika a Pravidla. Vždy tu najdeš Novou postavu, Poslat PJ a zálohu – Uložit
            zálohu a Načíst.
          </dd>
        </dl>
      </Section>

      <Section title="Ťukl jsem vedle">
        <p>
          Prostě to oprav opačným tlačítkem (−1 / +1). V záložce <strong>Boj</strong> dole jsou <em>Poslední změny</em>, kde
          vidíš, co se naposledy stalo – deník si pamatuje posledních 100 zápisů.
        </p>
      </Section>

      <Section title="Ukládání a záloha">
        <ul>
          <li>Vše se ukládá samo, ale jen v tomto prohlížeči na tomto zařízení.</li>
          <li>
            Pod <strong>Více</strong>: <strong>Uložit zálohu</strong> stáhne postavu jako soubor JSON, <strong>Načíst</strong> ji z něj obnoví.
          </li>
          <li>
            Deník drží jednu postavu. <strong>Nová postava</strong> tu současnou nahradí – před tím si ji ulož.
          </li>
          <li>Před výměnou telefonu nebo mazáním dat prohlížeče si zálohu udělej – jinak o postavu přijdeš.</li>
        </ul>
      </Section>

      <Section title="Poslat PJ">
        <p>
          <strong>Více → Poslat PJ</strong> otevře sdílení telefonu (Messenger, WhatsApp, e-mail…) se souborem postavy. Kde
          sdílení nejde, soubor se jen stáhne. PJ si ho načte v <a href="./pj.html">pohledu Pána jeskyně</a>. Nic se
          neposílá samo – PJ vidí čísla z chvíle, kdy jsi soubor poslal.
        </p>
      </Section>

      <Section title="Kronika družiny">
        <p>
          Kronika je součást aplikace a všichni vidí tu samou. Nové zápisy přibývají s aktualizací – když po sezení
          nový zápis nevidíš, zavři aplikaci a otevři ji znovu.
        </p>
      </Section>

      <p className="note info__foot">
        Osobní projekt, pořád se na něm pracuje. Nic se neodesílá na žádný server.
      </p>
    </>
  );
}

function PjGuide() {
  return (
    <>
      <p className="info__lead">
        Přehled celé družiny pro <strong>Pána jeskyně</strong>, ideálně na notebooku za zástěnou. Jen pro čtení –
        postavy spravují hráči ve svých denících.
      </p>

      <Section title="Jak dostat postavy sem">
        <ol>
          <li>
            Hráči v deníku klepnou na <strong>Poslat PJ</strong> a pošlou ti soubor.
          </li>
          <li>
            Soubory přetáhni kamkoli na stránku, nebo je vyber přes <strong>Načíst postavy</strong> (jde jich víc
            najednou).
          </li>
          <li>Novější soubor stejné postavy nahradí ten starší – stačí ho znovu přetáhnout.</li>
        </ol>
      </Section>

      <Section title="Co tu uvidíš">
        <dl>
          <dt>Družina v boji</dt>
          <dd>
            Řádek na postavu: životy (barevně při zranění a vyřazení), ÚČ, OČ, iniciativa, ÚČ na dálku,
            magenergie, postih a naložení. Řazení přepneš v poli <strong>Pořadí</strong>.
          </dd>
          <dt>Nestvůry a smečka</dt>
          <dd>
            Nestvůry a cizí postavy přidáš řádkem pod tabulkou. Zaškrtni <strong>Smečka</strong> a víc kusů stejného
            druhu bude jeden řádek s jedním útokem: každý další kus přidá +1 k ÚČ, nejvýš tolik, kolik jich na hrdinu
            dosáhne (<strong>Naráz</strong> – 4 velikosti člověka, 6 malých). Tlačítka <strong>první</strong> zraní
            toho v čele a zbytek rány přejde na dalšího, <strong>všichni</strong> je plošný zásah. Je to domácí
            pravidlo, v knize není.
          </dd>
          <dt>Postavy</dt>
          <dd>
            Karta každé postavy. <strong>Podrobnosti</strong> ukážou vlastnosti, schopnosti s % (včetně postřehu pro
            tajné hody), kouzla, výbavu, příběh a poslední změny.
          </dd>
          <dt>Kronika družiny</dt>
          <dd>Stejná kronika jako v deníku hráče, jen ke čtení – ať máš po ruce, co se dělo minule.</dd>
          <dt>Pravidla</dt>
          <dd>Na konci stránky je stejný tahák jako v deníku: změny proti knize a pravidla ve zkratce.</dd>
        </dl>
      </Section>

      <Section title="Data">
        <ul>
          <li>Čísla jsou z okamžiku, kdy hráč soubor poslal. Pro čerstvá si řekni o nový.</li>
          <li>Družina se ukládá v tomto prohlížeči a přežije obnovení stránky.</li>
          <li>
            <strong>Vymazat družinu</strong> smaže jen tento přehled, soubory ani deníky hráčů neovlivní.
          </li>
          <li>Nic se neodesílá na žádný server.</li>
        </ul>
      </Section>

      <p className="note info__foot">
        Deník hráče najdeš na <a href="./">hlavní stránce</a>.
      </p>
    </>
  );
}
