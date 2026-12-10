// Pravidla - a cheat sheet of the rules the way the group plays them, shared by
// the player's sheet (a tab) and the PJ view (a section). Two parts: what the
// group does differently from the book, then the rules in short. Everything is
// static text; the only numbers taken from code are the house-rule constants,
// so the text cannot drift from what the PJ table computes.
//
// Page numbers are the printed pages of Průvodce hrou (DrD 1.6, PPZ).
// When a house rule changes, update ZMENY and the matching <UNas> line below.
import type { ReactNode } from 'react';
import { BONUS_ZA_CLENA, NARAZ_DEFAULT } from '../rules/smecka';
import { INICIATIVA_VALECNIK_5 } from '../rules/tables';

interface Zmena {
  title: string;
  /** How the group plays it. */
  uNas: ReactNode;
  /** What the rulebook says, with the page. */
  kniha: ReactNode;
}

const ZMENY: readonly Zmena[] = [
  {
    title: 'Zranění bez útočnosti',
    uNas: <>Zranění je prostý rozdíl hodu na útok a hodu na obranu. Zbraně útočnost vůbec nemají.</>,
    kniha: <>K rozdílu hodů se přičítá útočnost zbraně (str. 72).</>,
  },
  {
    title: 'Střelba jedním číslem',
    uNas: (
      <>
        Jedno <strong>ÚČ na dálku</strong> = SZ + bonus za obratnost (+1 rodová zbraň). Dostřel se nepočítá – jestli
        dostřelíš, řekne PJ – a šípy se neodškrtávají.
      </>
    ),
    kniha: <>Oprava +1 / 0 / −1 podle malého, středního a velkého dostřelu, střelivo se počítá (str. 74–76).</>,
  },
  {
    title: 'Lučba bez čekání',
    uNas: (
      <>
        Výrobu omezuje jen magenergie a suroviny. Suroviny se platí z peněz ve chvíli výroby, výrobní doba se
        nepočítá.
      </>
    ),
    kniha: <>Každý předmět má výrobní dobu a suroviny se kupují předem do truhly (str. 44–53).</>,
  },
  {
    title: 'Iniciativa každý za sebe',
    uNas: (
      <>
        Každý hází <strong>1k6 + svou opravu</strong> a jedná se od nejvyššího: zbraň, která ztrácí iniciativu, −2,
        těžká kuše −3, naložení −1 / −3 / −5, válečník od 5. úrovně +{INICIATIVA_VALECNIK_5}. Hexy se nepoužívají.
      </>
    ),
    kniha: (
      <>
        V základním souboji hází 1k6 každá strana jednou (str. 66); opravy jsou z nepovinného rozšířeného souboje
        (str. 78).
      </>
    ),
  },
  {
    title: 'Smečka',
    uNas: (
      <>
        Stejné nestvůry, které jdou po jednom hrdinovi, útočí <strong>jedním hodem</strong>. Každý člen navíc dává +
        {BONUS_ZA_CLENA} k ÚČ; počítají se jen ti, kdo na hrdinu dosáhnou ({NARAZ_DEFAULT} velikosti člověka, 6
        malých). Rána jde do prvního a co po jeho smrti zbude, přechází na dalšího; plošný zásah zraní všechny. Když
        padne polovina, je smečka zlomená a PJ zváží útěk.
      </>
    ),
    kniha: <>Každá nestvůra útočí vlastním hodem; na jednoho obránce jich může nejvýš 6 (str. 76).</>,
  },
];

/** Marks a line of the short rules that differs from the book. */
function UNas() {
  return <span className="unas">u nás</span>;
}

function Sekce({ title, str, children }: { title: string; str: string; children: ReactNode }) {
  return (
    <details className="pravidla__sekce">
      <summary>
        <span>{title}</span>
        <span className="note">str. {str}</span>
      </summary>
      <ul>{children}</ul>
    </details>
  );
}

export function PravidlaScreen() {
  return (
    <section className="pravidla">
      <h2 className="heading">Hrajeme jinak než kniha</h2>
      <p className="note">
        Změny proti Dračímu doupěti 1.6 (Pravidla pro začátečníky). Všechno ostatní platí podle knihy.
      </p>
      <ul className="zmeny">
        {ZMENY.map((z) => (
          <li key={z.title} className="zmena">
            <strong className="zmena__title">{z.title}</strong>
            <p>{z.uNas}</p>
            <p className="note">Kniha: {z.kniha}</p>
          </li>
        ))}
      </ul>

      <h2 className="heading">Pravidla ve zkratce</h2>
      <p className="note">
        Tahák tak, jak hrajeme. Řádky se značkou <UNas /> se liší od knihy.
      </p>

      <Sekce title="Hody kostkou" str="21, 82">
        <li>
          <strong>1k6+</strong> (útok a obrana): padne-li 6, házíš znovu a sčítáš, dokud padá 6.
        </li>
        <li>
          <strong>k%</strong>: dvě k10, první desítky, druhá jednotky, 00 = 100. Úspěch je hod <strong>nejvýš</strong>{' '}
          tolik, kolik je šance. Bonusy se od hodu odečítají.
        </li>
        <li>
          <strong>Fatální neúspěch</strong>: neúspěšný hod k% dělitelný deseti. Dopadne hůř než obyčejný neúspěch.
        </li>
        <li>
          <strong>Hod proti pasti</strong>: 1k10 + bonus za vlastnost. Aspoň tolik, kolik je nebezpečnost = štěstí. Na
          k10 je 0 deset.
        </li>
        <li>Rozsah 8–18 znamená 2k6+6, 3–12 je 1k10+2.</li>
      </Sekce>

      <Sekce title="Kolo boje" str="66–67, 77">
        <li>Kolo je asi 10 vteřin: jeden úkon, přesun nejvýš 2 sáhy.</li>
        <li>Nejdřív všichni řeknou, co udělají a na koho. Potom se hází iniciativa a úmysl už nejde změnit.</li>
        <li>
          <UNas /> Iniciativa: každý 1k6 + oprava (v deníku na záložce Boj), jedná se od nejvyššího. Stejný výsledek
          = současně, i mrtvý ještě oplatí útok.
        </li>
        <li>
          <strong>Překvapení</strong>: překvapená strana první kolo nedělá nic. Jsou-li překvapeni všichni, kolo
          propadá.
        </li>
        <li>Pořadí v tahu: kouzla → střelba → boj zblízka → výměna zbraně, lektvar a jiné → útěk.</li>
      </Sekce>

      <Sekce title="Útok, obrana, zranění" str="68–73">
        <li>
          <strong>Útok</strong>: 1k6+ + ÚČ. ÚČ = síla zbraně + bonus za sílu, +1 za rodovou zbraň.
        </li>
        <li>
          <strong>Obrana</strong>: 1k6+ + OČ + OZ zbraně, +1 se štítem. OČ = kvalita zbroje + bonus za obratnost.
        </li>
        <li>
          Zbraní se bráníš jen tolikrát za kolo, kolikrát útočíš. Každá další obrana a obrana beze zbraně má −3 místo
          OZ.
        </li>
        <li>
          <UNas /> Obrana nižší než útok = zásah. <strong>Zranění = útok − obrana.</strong>
        </li>
        <li>
          <strong>Velikost</strong> (A hobit, kudůk, trpaslík · B elf, člověk, barbar · C kroll): útočník má +1 za
          každou třídu, o kterou je větší, a −1 za každou, o kterou je menší. Větší nestvůry řeší PJ podle tabulky
          (str. 70).
        </li>
        <li>Velké naložení: −1 k útoku i obraně.</li>
        <li>Obouruční zbraň a luk nebo kuše: bez štítu.</li>
      </Sekce>

      <Sekce title="Zraněný a vyřazený" str="71">
        <li>
          <strong>Pod třetinou životů</strong> máš postih k útoku i obraně: odolnost 1–5 −3, 6–11 −2, 12–16 −1, od 17
          žádný.
        </li>
        <li>
          <strong>Mez vyřazení</strong>: odolnost 1–5 čtvrtina maxima životů, 6–11 šestina, 12–16 osmina, od 17 jeden
          život. Vždy aspoň 1.
        </li>
        <li>
          Na mezi a pod ní jsi vyřazen: nebojuješ ani nekouzlíš. Po směně odpočinku zvládneš pomalou chůzi, léčit tě
          lze.
        </li>
        <li>Na nule životů postava umírá.</li>
        <li>Mez i postih hlídá deník sám na záložce Boj.</li>
      </Sekce>

      <Sekce title="Zvláštní útoky a manévry" str="73–77">
        <li>
          <strong>Nehybný cíl</strong> (svázaný, kouzlící, meditující): brání se s postihem bonus za obratnost + 5 a
          ještě −3, bez štítu.
        </li>
        <li>
          <strong>Vyřazený nebo spící cíl</strong>: stejně, a zranění se násobí jeho úrovní (nejvýš 9), u nestvůr
          životaschopností.
        </li>
        <li>
          <strong>Neviditelný</strong>: −5 k útoku i obraně, −4, když zhruba víš, kde je.
        </li>
        <li>
          <strong>Naplocho</strong>: zranění je jen stínové. Přesáhne-li životy cíle, je na směnu vyřazen a zraněn za
          čtvrtinu.
        </li>
        <li>
          <strong>Předstíraný výpad</strong>: jedno kolo neútočíš, příští útok házíš 2k6+. Jen proti humanoidům se
          zbraní.
        </li>
        <li>
          <strong>Útok zezadu</strong>: cíl musí bojovat aspoň se dvěma dalšími. Dvě kola obcházíš, třetí útočíš
          první s +4 a cíl se brání bez štítu a bez OZ.
        </li>
        <li>
          <strong>Útěk z boje</strong>: nepřátelé mají kolo útoků zdarma, bráníš se bez štítu a bez OZ.
        </li>
        <li>
          <UNas /> Hodně slabých nepřátel na jednoho hrdinu se hraje jako smečka (viz nahoře).
        </li>
      </Sekce>

      <Sekce title="Střelba a házení" str="74–76">
        <li>Cíl musí být aspoň 2 sáhy daleko a mít volnou dráhu.</li>
        <li>
          <UNas /> Útok: 1k6+ + ÚČ na dálku (síla zbraně + bonus za obratnost, +1 rodová). Dostřel ani střelivo se
          nepočítají.
        </li>
        <li>Na velký cíl (D, E) +1, na drobný (A0) −1 až −2.</li>
        <li>
          Obrana proti střelbě: 1k6+ + OČ, +1 štít, +1 až +4 za úkryt. Zbraní se střele bránit nedá, ale ani to
          nestojí −3.
        </li>
        <li>Těžká kuše střílí jednou za 2 kola. Se střelnou zbraní v ruce máš v boji zblízka OZ −2.</li>
        <li>
          <strong>Svěcená voda a olej</strong>: cíl si do obrany nepočítá zbroj. Svěcená voda zraní za 1k10+1 (jen
          některé nestvůry), zapálený olej hoří 2 kola po 1k6+1.
        </li>
      </Sekce>

      <Sekce title="Kouzla a magenergie" str="44, 54–56, 88">
        <li>
          Kouzelník (zaostření vůle) a hraničář (meditace) doplní magenergii za 3 směny po nerušeném spánku. V deníku
          to dělá tlačítko Odpočinout si.
        </li>
        <li>Alchymista dostává magenergii od učitele při výcviku. Použitá se neobnovuje.</li>
        <li>
          Kouzelník hází na seslání k% podle inteligence. Při neúspěchu je magenergie pryč, hrozí fatální neúspěch.
        </li>
        <li>Kdo kouzlí, je nehybný cíl. Zranění aspoň za 1 život kouzlo zmaří a magenergie propadá.</li>
        <li>Bez gest nebo bez mluvení: dvojnásobek magů a −10 %, bez obojího −20 %.</li>
        <li>Nepřetržitě se dá kouzlit 2× odolnost kol, pak 3 směny odpočinku.</li>
        <li>Stejné kouzlo nebo lektvar podruhé účinek nezvýší, jen prodlouží trvání.</li>
        <li>
          <UNas /> <strong>Lučba</strong>: k% podle obratnosti, v boji −10 % za každého nepřítele do 2 sáhů. Neúspěch
          spotřebuje magenergii i suroviny. Výrobní doba se nepočítá.
        </li>
      </Sekce>

      <Sekce title="Mimo boj" str="82–89">
        <li>
          <strong>Čas</strong>: směna je 10 minut, kolo 10 vteřin. I krátká bitva se počítá za celou směnu.
        </li>
        <li>
          <strong>Odpočinek</strong>: 8 hodin minus polovina bonusu za odolnost, pak +2 životy. Ve zbroji od KZ 2
          trvá dvojnásob.
        </li>
        <li>
          <strong>Přepadení ve spánku</strong>: kolo na probrání, kolo na zbraň, zbroj tolik kol, kolik má KZ.
        </li>
        <li>
          <strong>Hledání</strong>: k% minus postřeh (máš ho na záložce Schopnosti), PJ porovná s nápadností. 4
          čtvereční sáhy zaberou směnu.
        </li>
        <li>
          <strong>Pasti a jedy</strong>: zápis „Obr – 5 – —/2–7“ znamená hod 1k10 + bonus za obratnost, aspoň 5 je
          štěstí (nic), jinak zranění 2–7. Mechanismy zneškodní jen zloděj.
        </li>
        <li>
          <strong>Vyrážení dveří</strong>: 1k10 + bonus za sílu proti nebezpečnosti. Je to slyšet a jde to opakovat.
        </li>
        <li>
          <strong>Pád</strong>: prvních 5 sáhů 1 život, každých dalších 10 sáhů 1k6 × úroveň (nejvýš ×9). Skok se
          počítá o 5 sáhů níž.
        </li>
        <li>
          <strong>Světlo</strong>: pochodeň 6 sáhů na 3 směny, lucerna 8 sáhů a láhev oleje na 24 směn. Světlo
          zabere ruku.
        </li>
        <li>
          <strong>Výdrž</strong>: průzkum 3× odolnost směn, útěk nebo pronásledování 2× odolnost kol, potom
          odpočinek.
        </li>
        <li>
          <strong>Pronásledování</strong>: obě strany každé kolo 1k6 + bonus za pohyblivost. Vyšší hod náskok o 1
          zvětší nebo zmenší, na nule jsi dostižen.
        </li>
      </Sekce>

      <Sekce title="Náklad a peníze" str="22, 83">
        <li>Váží se na mince (mn): 20 mn = 1 kg. Každá mince v měšci váží 1 mn.</li>
        <li>1 zlatý = 10 stříbrných = 100 měďáků.</li>
        <li>Nosnost = 360 mn + 30 × bonus za sílu. Uneseš nejvýš čtyřnásobek.</li>
        <li>
          Do 1× nosnosti nic. Do 2× <strong>mírné</strong> naložení: iniciativa −1, pohyblivost ¾. Do 3×{' '}
          <strong>střední</strong>: −3 a ½. Do 4× <strong>velké</strong>: −5, ¼ a k tomu −1 k útoku i obraně.
        </li>
      </Sekce>

      <Sekce title="Zkušenost a úroveň" str="27, 31–33">
        <li>Na další úroveň potřebuješ dost zkušenosti a výcvik u učitele: zaplatit ho a strávit 2 měsíce mimo dobrodružství.</li>
        <li>
          Životy za úroveň: válečník 1k10, hraničář 1k6+2, alchymista 1k6+1, kouzelník a zloděj 1k6. Přičti bonus za
          odolnost, přibude vždy aspoň 1.
        </li>
        <li>Mezi dobrodružstvími se postava vyléčí celá.</li>
      </Sekce>
    </section>
  );
}
