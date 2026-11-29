import { derive, mezVyrazeni, postihBojeschopnosti } from '../src/rules/derived';
import { maMagenergii, sance, urovenInfo, magenergieZTabulky, stopovani, uspechKouzelnika } from '../src/rules/abilities';
import { rozsahVlastnosti } from '../src/rules/tables';
import { catalogFor, fromTemplate } from '../src/data/catalog';
import { SCHOPNOSTI } from '../src/data/abilities';
import { KOUZLA } from '../src/data/spells';
import { RECEPTY } from '../src/data/recipes';
import { createCharacter } from '../src/state/defaultCharacter';
import { proctoNeovlada } from '../src/rules/restrictions';
import { dnyJidla, formatDny, snistDen } from '../src/rules/food';
import {
  addEntry, createEntry, describeMerge, emptyChronicle, formatDay, knownNames, mergeChronicles,
  normalizeChronicle, removeEntry, updateEntry, visibleEntries,
} from '../src/state/chronicle';
import type { Item } from '../src/types/character';

const assert = (cond: unknown, msg: string) => { if (!cond) throw new Error('FAIL: ' + msg); console.log('ok  ', msg); };

// Krwell example (str. 73): barbar válečník, Sil 16(+2)? Book: ÚČ 8 = meč bastard 6 + Sil +1 + rodová +1 → Sil 13–14.
const c = createCharacter();
c.identity.rasa = 'barbar'; c.identity.povolani = 'bojovnik';
c.vlastnosti = { sil: 14, obr: 13, odl: 16, int: 10, chs: 10 };
c.hp = { current: 7, max: 12 };
const cat = catalogFor('B');
const mec = fromTemplate(cat.find(t => t.templateId === 'mec-bastard')!); (mec as any).equipped = true;
const krouz = fromTemplate(cat.find(t => t.templateId === 'krouzkova-zbroj')!); (krouz as any).equipped = true;
const stit = fromTemplate(cat.find(t => t.templateId === 'stit')!); (stit as any).equipped = true;
c.inventory = [mec, krouz, stit];
let d = derive(c);
assert(d.uc === 8, `Krwell ÚČ 8 (got ${d.uc})`);
assert(d.oc === 6, `Krwell OČ 6 (got ${d.oc})`);
assert(d.oz === 1 && d.stitBonus === 1, `Krwell OZ +1, štít +1`);
assert(d.mezVyrazeni === 2, `Krwell mez vyřazení 2 (12:8=1.5→2) got ${d.mezVyrazeni}`);
assert(d.rodovaZbran, 'meč bastard je rodová zbraň barbara');
assert(mezVyrazeni(13, 7) === 1 && mezVyrazeni(13, 12) === 2, 'Emanuel: mez 1 při 7 žt, 2 při 12 žt');
assert(postihBojeschopnosti(13, { current: 3, max: 12 }) === -1 && postihBojeschopnosti(13, { current: 4, max: 12 }) === 0, 'postih pod třetinou');

// ÚČ na dálku: SZ + bonus za obratnost (+1 rodová), one number - no range bands, no ammo.
{
  const e = createCharacter(); e.identity.rasa = 'elf'; e.identity.povolani = 'hranicar';
  e.vlastnosti = { sil: 10, obr: 16, odl: 10, int: 12, chs: 12 };
  assert(derive(e).ucDalka === undefined, 'bez střelné zbraně není ÚČ na dálku');
  const luk = fromTemplate(cat.find(t => t.templateId === 'dlouhy-luk')!); (luk as any).equipped = true;
  e.inventory = [luk];
  const de = derive(e);
  assert(de.ucDalka === 5 + de.bonus.obr + (de.rodovaZbran ? 1 : 0), `ÚČ na dálku = SZ 5 + Obr ${de.bonus.obr} (got ${de.ucDalka})`);
  assert(!('utocnost' in luk) && !('dostrel' in luk) && !('municeId' in luk), 'střelná zbraň nemá útočnost, dostřel ani munici');
  assert(!('utocnost' in mec), 'zbraň nemá útočnost');
}

// Hrun: barbar Sil 19 (+4), Obr 9 (−1) → pohyblivost 19, nosnost 480, 4× = 1920
const h = createCharacter(); h.identity.rasa = 'barbar'; h.vlastnosti = { sil: 19, obr: 9, odl: 15, int: 10, chs: 10 };
d = derive(h);
assert(d.pohyblivostZakladni === 19 && d.nosnost === 480, `Hrun pohyblivost 19, nosnost 480 (got ${d.pohyblivostZakladni}/${d.nosnost})`);
h.inventory = [{ id: 'x', kind: 'ostatni', name: 'náklad', weight: 1540, qty: 1 }];
d = derive(h);
assert(d.zatizeni === 'tezce' && d.pohyblivost === 5 && d.postihNalozeni === -1, `Hrun velké naložení → pohyblivost 5 (got ${d.pohyblivost})`);
h.inventory = [{ id: 'x', kind: 'ostatni', name: 'náklad', weight: 555, qty: 1 }];
d = derive(h);
assert(d.zatizeni === 'lehce' && d.pohyblivost === 15, `Hrun mírné naložení → 15 (got ${d.pohyblivost})`);

// Sindor: elf kouzelník Int 18, Chr 17, Odl 8 → 9 magů, 5 životů
const s = createCharacter(); s.identity.rasa = 'elf'; s.identity.povolani = 'kouzelnik'; s.vlastnosti = { sil: 8, obr: 12, odl: 8, int: 18, chs: 17 };
assert(magenergieZTabulky(s) === 9, 'Sindor 9 magů');
assert(uspechKouzelnika(18) === 85, 'Sindor 85 % úspěch');
d = derive(s);
assert(d.oc === 1 && d.pohyblivostZakladni === 10, `Sindor OČ 1, pohyblivost 10 (got ${d.oc}/${d.pohyblivostZakladni})`);
assert(d.nosnost === 330, `Sindor nosnost 330 (got ${d.nosnost})`);

// Trn: zloděj 2. úrovně, Obr 15 (+2) → šplhání 74, skok 70
const t = createCharacter(); t.identity.povolani = 'zlodej'; t.identity.uroven = 2; t.vlastnosti = { sil: 10, obr: 15, odl: 10, int: 10, chs: 10 };
const splh = SCHOPNOSTI.find(x => x.id === 'splhani-po-zdech')!; const skok = SCHOPNOSTI.find(x => x.id === 'skok-z-vysky')!;
assert(sance(splh, t) === 74 && sance(skok, t) === 70, `Trn 74 % / 70 % (got ${sance(splh, t)}/${sance(skok, t)})`);

// Kytička: zloděj 475 zt → může na 2. úroveň (325), pak potřebuje 730
const k = createCharacter(); k.identity.povolani = 'zlodej'; k.xp = 475;
let info = urovenInfo(k); assert(info.muze && info.cena === 2 && info.dalsi === 325, 'Kytička může postoupit');
k.identity.uroven = 2; info = urovenInfo(k); assert(info.chybi === 255, `chybí 255 (got ${info.chybi})`);

// Hraničář 3. úrovně: chodba 60 + 6 = 66 (+12 za 5 skřetů řeší PJ)
assert(stopovani(3).uvnitrLehky === 66, 'stopování 66');

// Magenergie: kouzelník and alchymista from level 1, hraničář from level 2, válečník never
{
  const m = createCharacter(); m.identity.povolani = 'hranicar';
  assert(!maMagenergii(m), 'hraničář 1. úrovně ještě nemá magenergii');
  m.identity.uroven = 2; assert(maMagenergii(m), 'hraničář 2. úrovně má magenergii');
  m.identity.povolani = 'alchymista'; m.identity.uroven = 1; assert(maMagenergii(m), 'alchymista má magenergii');
  m.identity.povolani = 'bojovnik'; assert(!maMagenergii(m), 'válečník nemá magenergii');
}

// Ranges: elf alchymista odolnost 8–13; barbar válečník síla 14–19; barbar charisma 1–16
assert(String(rozsahVlastnosti('elf', 'alchymista', 'odl')) === '8,13', 'elf alchymista odl 8–13');
assert(String(rozsahVlastnosti('barbar', 'bojovnik', 'sil')) === '14,19', 'barbar válečník síla 14–19');
assert(String(rozsahVlastnosti('barbar', 'bojovnik', 'chs')) === '1,16', 'barbar charisma 1–16');

// Restrictions
assert(proctoNeovlada('kouzelnik', cat.find(x => x.templateId === 'siroky-mec')!) !== null, 'kouzelník neovládá široký meč');
assert(proctoNeovlada('hranicar', cat.find(x => x.templateId === 'tezka-kuse')!) !== null, 'hraničář neovládá těžkou kuši');
assert(proctoNeovlada('hranicar', cat.find(x => x.templateId === 'platova-zbroj')!) !== null, 'hraničář nenosí plátovou');
assert(proctoNeovlada('bojovnik', cat.find(x => x.templateId === 'rytirska-zbroj')!) === null, 'válečník nosí rytířskou');
assert(proctoNeovlada('zlodej', cat.find(x => x.templateId === 'stit')!) !== null, 'zloděj bez štítu');

// Party (PJ view): a re-imported sheet replaces the old snapshot instead of duplicating it.
{
  const { emptyParty, upsertMember, removeMember, normalizeParty } = await import('../src/state/party');
  const { normalizeCharacter } = await import('../src/state/useCharacter');
  const a = createCharacter(); a.identity.name = 'Krwell';
  const b = createCharacter(); b.identity.name = 'Sindor';
  let party = upsertMember(emptyParty(), { character: a, importedAt: 1 });
  party = upsertMember(party, { character: b, importedAt: 2 });
  const a2 = structuredClone(a); a2.hp.current = 3;
  party = upsertMember(party, { character: a2, importedAt: 3 });
  assert(party.members.length === 2 && party.members[0].character.hp.current === 3, 'same id → replaced in place');
  const a3 = createCharacter(); a3.identity.name = ' krwell '; // old export without a stable id
  party = upsertMember(party, { character: a3, importedAt: 4 });
  assert(party.members.length === 2 && party.members[0].character.id === a3.id, 'same name → replaced (old exports)');
  party = removeMember(party, b.id);
  assert(party.members.length === 1, 'removeMember');
  const legacy = JSON.parse(JSON.stringify(a)); delete legacy.id;
  const norm = normalizeCharacter(legacy)!;
  assert(typeof norm.id === 'string' && norm.id.length > 0, 'normalize fills a missing id');
  assert(normalizeCharacter({ version: 3 }) === null, 'normalize rejects a sheet without identity');
  assert(normalizeCharacter({ ...JSON.parse(JSON.stringify(a)), version: 5 }) === null, 'normalize rejects a newer save');
  // v3 save: útočnost, dostřel, munice and "Výstřel" log entries are dropped on load.
  const v3 = JSON.parse(JSON.stringify(a));
  v3.version = 3;
  v3.inventory = [
    { id: 'm', kind: 'zbran', name: 'Šavle', weight: 25, qty: 1, equipped: true, sila: 4, utocnost: 2, obrana: 1, trida: 'stredni', obourucni: false, iniciativa: 0 },
    { id: 'l', kind: 'strelna', name: 'Krátký luk', weight: 7, qty: 1, equipped: true, sila: 4, utocnost: 0, dostrel: [10, 20, 30], municeId: 'sipy', trida: 'stredni', vrhaci: false },
    { id: 's', kind: 'ostatni', name: 'Šípy', templateId: 'sipy', weight: 2, qty: 12 },
  ];
  v3.log = [{ id: 'x', ts: 1, kind: 'ammo', text: 'Výstřel: Krátký luk', delta: -1, ref: 'sipy' }];
  const v4 = normalizeCharacter(v3)!;
  assert(v4.version === 4, 'v3 save is migrated to v4');
  assert(v4.inventory.every((i) => !('utocnost' in i) && !('dostrel' in i) && !('municeId' in i)), 'v3 → v4 drops útočnost, dostřel, munice');
  assert(v4.inventory.length === 3 && v4.inventory[2].qty === 12 && derive(v4).ucDalka !== undefined, 'v3 → v4 keeps the items (arrows included) and equipment');
  assert(v4.log[0].kind === 'note' && !('ref' in v4.log[0]), 'v3 → v4 turns shot entries into notes');
  const stored = normalizeParty(JSON.parse(JSON.stringify(party)))!;
  assert(stored.members.length === 1 && stored.members[0].importedAt === 4, 'party survives a storage round-trip');
}

// Encounter (PJ view): monsters share one initiative order with the party.
{
  const { emptyEncounter, addNpcs, adjustNpcHp, removeNpc, setHod, newRound, combatRows, sortRows, akce, normalizeEncounter } =
    await import('../src/state/encounter');
  const hrac = createCharacter(); hrac.identity.name = 'Krwell'; hrac.vlastnosti.obr = 15;
  const druhy = createCharacter(); druhy.identity.name = 'Sindor'; druhy.vlastnosti.obr = 12;
  const members = [{ character: druhy, importedAt: 1 }, { character: hrac, importedAt: 2 }];
  let e = addNpcs(emptyEncounter(), { name: 'Skřet', hp: 8, uc: '5', oc: 3, iniciativa: 0 }, 2);
  e = addNpcs(e, { name: 'Skřet', hp: 8, uc: '5', oc: 3, iniciativa: 0 });
  assert(e.npcs.map((n) => n.name).join() === 'Skřet 1,Skřet 2,Skřet 3', 'more of a kind get numbered');
  const [s1, s2] = e.npcs;
  e = adjustNpcHp(adjustNpcHp(e, s1.id, -20), s2.id, 5);
  assert(e.npcs[0].hp.current === 0 && e.npcs[1].hp.current === 8, 'npc hp stays within 0…max');
  e = setHod(setHod(setHod(setHod(e, s2.id, 6), hrac.id, 4), druhy.id, 4), s1.id, 1);
  const order = sortRows(combatRows(members, e), 'iniciativa').map((r) => r.name);
  assert(order.join() === 'Skřet 2,Krwell,Sindor,Skřet 1,Skřet 3', `initiative: roll + modifier, tie → obratnost (got ${order})`);
  assert(akce(0) === 0 && akce(6) === 2 && akce(7) === 4 && akce(13) === 6, 'akce podle iniciativy');
  const stored = normalizeEncounter(JSON.parse(JSON.stringify(e)))!;
  assert(stored.npcs.length === 3 && stored.hody[s2.id] === 6, 'encounter survives a storage round-trip');
  e = removeNpc(e, s2.id);
  assert(e.npcs.length === 2 && !(s2.id in e.hody), 'removeNpc drops its roll too');
  assert(Object.keys(newRound(e).hody).length === 0 && newRound(e).npcs.length === 2, 'new round clears rolls, keeps monsters');
}

// Smečka (house rule): one row, one attack, +1 ÚČ per extra member that can reach the hero.
{
  const { emptyEncounter, addNpcs, addSmecka, addClen, adjustNpcHp, adjustNpcHpAll, clenove, combatRows, normalizeEncounter } =
    await import('../src/state/encounter');
  const { presila, zlomena, zakladUc } = await import('../src/rules/smecka');
  assert(presila(1, 4) === 0 && presila(3, 4) === 2 && presila(6, 4) === 3 && presila(6, 6) === 5, 'přesila: +1 za každého dalšího, strop podle „naráz“');
  assert(presila(0, 4) === 0, 'prázdná smečka nemá přesilu');
  assert(!zlomena(4, 6) && zlomena(3, 6) && zlomena(2, 5) && !zlomena(0, 6), 'morálka se láme na polovině');
  assert(zakladUc('3') === 3 && zakladUc(' -1 ') === -1 && zakladUc('5 / 3+2') === null && zakladUc('') === null, 'ÚČ jako číslo jen když je to jedno číslo');

  const krysa = { name: 'Krysy', hp: 5, uc: '3', oc: 2, iniciativa: 1 };
  let e = addSmecka(emptyEncounter(), krysa, 6, 4);
  const id = e.npcs[0].id;
  const pack = () => e.npcs[0];
  assert(e.npcs.length === 1 && pack().name === 'Krysy' && clenove(pack()).join() === '5,5,5,5,5,5', 'smečka je jeden řádek se šesti kusy');
  e = adjustNpcHp(e, id, -2);
  assert(clenove(pack()).join() === '3,5,5,5,5,5', 'rána jde do prvního');
  e = adjustNpcHp(e, id, -9);
  assert(clenove(pack()).join() === '4,5,5,5', 'zbytek zranění přechází na dalšího (3 + 5 + 1)');
  e = adjustNpcHp(e, id, 5);
  assert(clenove(pack()).join() === '5,5,5,5', 'léčení prvního nepřeteče přes maximum');
  e = adjustNpcHpAll(e, id, -3);
  assert(clenove(pack()).join() === '2,2,2,2', 'plošný zásah zraní každého zvlášť');
  e = adjustNpcHp(e, id, -1);
  e = adjustNpcHpAll(e, id, -1);
  assert(clenove(pack()).join() === '1,1,1' && pack().hp.current === 1, 'koho plošný zásah zabije, vypadne a další jde do čela');
  assert(combatRows([], e)[0].hp === 3, 'řazení podle životů bere součet smečky');
  const stored = normalizeEncounter(JSON.parse(JSON.stringify(e)))!;
  assert(clenove(stored.npcs[0]).join() === '1,1,1' && stored.npcs[0].smecka?.puvodne === 6 && stored.npcs[0].smecka?.naraz === 4, 'smečka přežije uložení');
  e = addClen(e, id);
  assert(clenove(pack()).join() === '1,1,1,5' && pack().smecka!.puvodne === 6, 'posila přijde s plnými životy');
  e = adjustNpcHpAll(e, id, -5);
  assert(clenove(pack()).length === 0 && pack().hp.current === 0, 'poslední padl');
  e = adjustNpcHp(e, id, -5);
  assert(clenove(pack()).length === 0, 'mrtvé smečce už nic neublíží');

  let big = addSmecka(emptyEncounter(), krysa, 2, 4);
  big = addClen(addClen(big, big.npcs[0].id), big.npcs[0].id);
  assert(big.npcs[0].smecka!.puvodne === 4, 'posily nad původní počet zvednou i původní počet');
  const druha = addSmecka(addSmecka(emptyEncounter(), krysa, 3), krysa, 3);
  assert(druha.npcs.map((n) => n.name).join() === 'Krysy,Krysy 2' && druha.npcs[1].smecka!.naraz === 4, 'druhá smečka dostane číslo, „naráz“ má výchozí 4');

  // A plain monster still behaves as before and old saves load without the field.
  let sam = addNpcs(emptyEncounter(), { name: 'Zlobr', hp: 20, uc: '9', oc: 5, iniciativa: 0 });
  sam = adjustNpcHp(sam, sam.npcs[0].id, -25);
  assert(sam.npcs[0].hp.current === 0, 'obyčejná nestvůra neklesne pod 0');
  sam = adjustNpcHpAll(adjustNpcHp(sam, sam.npcs[0].id, 3), sam.npcs[0].id, -1);
  assert(sam.npcs[0].hp.current === 2 && sam.npcs[0].smecka === undefined, 'obyčejná nestvůra: +/− jako dřív, bez smečky');
  const broken = normalizeEncounter({ npcs: [{ id: 'x', hp: { current: 0, max: 5 }, smecka: { dalsi: [9, 0, 'a', 2] } }] })!;
  assert(clenove(broken.npcs[0]).join() === '5,5,2' && broken.npcs[0].hp.current === 5 && broken.npcs[0].smecka!.puvodne === 5, 'poškozená smečka se při načtení srovná');
}

// Tvorba postavy (str. 26–31): the wizard's builder.
{
  const { buildCharacter, mimoRozsah, pocatecniPenize } = await import('../src/state/newCharacter');
  const { hodNaRozsah } = await import('../src/rules/dice');
  assert(hodNaRozsah(13, 18) === '1k6+12' && hodNaRozsah(6, 16) === '2k6+4' && hodNaRozsah(2, 17) === '3k6−1', 'hod na rozsah: k6 by span');
  assert(hodNaRozsah(5, 14) === '1k10+4' && hodNaRozsah(10, 10) === '', 'hod na rozsah: k10 and degenerate');
  assert(pocatecniPenize(1) === 6000 && pocatecniPenize(6) === 11000, 'počáteční peníze (1k6+5)×10 zl');

  const velke = catalogFor('B');
  const luk = velke.find((t) => t.templateId === 'dlouhy-luk')!;
  const sipy = velke.find((t) => t.templateId === 'sipy')!;
  const zbroj = velke.find((t) => t.templateId === 'kozena-zbroj')!;
  const draft = {
    name: '  Sindor ',
    rasa: 'elf' as const,
    povolani: 'kouzelnik' as const,
    presvedceni: 'zmatene-dobro' as const,
    vlastnosti: { sil: 8, obr: 12, odl: 7, int: 16, chs: 14 },
    hodPenize: 3,
    purchases: [{ template: luk, qty: 1 }, { template: sipy, qty: 20 }, { template: sipy, qty: 10 }, { template: zbroj, qty: 1 }],
  };
  const c = buildCharacter(draft);
  assert(c.identity.name === 'Sindor' && c.identity.uroven === 1 && c.identity.presvedceni === 'zmatene-dobro', 'identity from the draft, trimmed');
  assert(c.hp.max === 4 && c.hp.current === 4, `kouzelník: 6 + Odl 7 (−2) = 4 životy (got ${c.hp.max})`);
  assert(c.magenergie.max === 8 && c.magenergie.current === 8, `kouzelník Int 16 → 8 magů (got ${c.magenergie.max})`);
  const spent = luk.price + 30 * sipy.price + zbroj.price;
  assert(c.money === 8000 - spent, `money: (3+5)×10 zl minus purchases (got ${c.money})`);
  assert(c.inventory.length === 3 && c.inventory.find((i) => i.templateId === 'sipy')!.qty === 30, 'stackable purchases merge');
  assert(c.inventory.every((i) => i.kind === 'ostatni' || i.equipped), 'first weapon and armour go on at once');
  assert(c.log[0].text.startsWith('Koupeno') && c.log[c.log.length - 1].text.startsWith('Nová postava'), 'log reads newest first');
  assert(c.log.some((e) => e.kind === 'money' && e.delta === 8000), 'starting money is logged');
  assert(mimoRozsah(draft).join() === 'chs', `elf kouzelník: Chs 14 is below 15–20, the rest fits (got ${mimoRozsah(draft)})`);

  const chudak = buildCharacter({ ...draft, hodPenize: undefined, purchases: [] });
  assert(chudak.money === 0 && chudak.inventory.length === 0, 'penniless start');
}

// Data integrity
const ids = new Set<string>();
for (const tpl of cat) { if (ids.has(tpl.templateId)) throw new Error('dup templateId ' + tpl.templateId); ids.add(tpl.templateId); }
for (const r of RECEPTY) if (!ids.has(r.vysledekId)) throw new Error('recipe result missing: ' + r.vysledekId);
assert(RECEPTY.every((r) => !('vyroba' in r)), 'recepty nemají dobu výroby – lučbu omezují jen magenergie a suroviny');
// Jídlo: Najíst se ubere den, týdenní balík se rozdělí na 7 denních přídělů se stejnou váhou.
{
  const tyden = fromTemplate(cat.find(t => t.templateId === 'jidlo-tyden')!, 2);
  let inv: Item[] | null = [tyden];
  assert(dnyJidla(inv) === 14, '2 týdny jídla = 14 dní');
  inv = snistDen(inv)!;
  assert(dnyJidla(inv) === 13, 'po jídle 13 dní');
  assert(inv.find(i => i.templateId === 'jidlo-tyden')!.qty === 1 && inv.find(i => i.templateId === 'jidlo-den')!.qty === 6, 'otevřený týden → 6 denních přídělů');
  assert(inv.reduce((w, i) => w + i.weight * i.qty, 0) === 175 + 6 * 25, 'váha odpovídá zbytku jídla');
  for (let i = 0; i < 13; i++) inv = snistDen(inv)!;
  assert(dnyJidla(inv) === 0 && inv.length === 0, 'snědeno vše, prázdné balíky zmizí');
  assert(snistDen(inv) === null, 'bez jídla se nenajíš');
  assert(formatDny(1) === '1 den' && formatDny(3) === '3 dny' && formatDny(7) === '7 dní', 'skloňování dnů');
}

// Kronika: two people write on their own devices, files are merged by entry id, newer edit wins.
{
  const t0 = Date.UTC(2026, 10, 21, 18);
  const prvni = createEntry({ title: 'Noc v hvozdu', date: '2026-11-07', author: 'Bran', pj: 'Olda' }, t0);
  const moje = addEntry(emptyChronicle(), prvni);
  assert(moje.entries[0].createdAt === t0 && moje.entries[0].updatedAt === t0, 'nový zápis má čas vzniku i úpravy');

  // The other player got my file, fixed the title and added a later session.
  const druhy = createEntry({ title: 'Důl pod Skalicí', date: '2026-11-21', author: 'Olda', pj: 'Bran' }, t0 + 2000);
  const jeho = addEntry(updateEntry(moje, prvni.id, { title: 'Noc v Mlžném hvozdu' }, t0 + 1000), druhy);

  const m = mergeChronicles(moje, jeho);
  assert(m.added === 1 && m.updated === 1 && m.removed === 0, `sloučení: 1 nový, 1 upravený (got ${m.added}/${m.updated}/${m.removed})`);
  assert(visibleEntries(m.chronicle).map((e) => e.title).join('|') === 'Důl pod Skalicí|Noc v Mlžném hvozdu', 'nejnovější sezení je nahoře');
  assert(describeMerge(m) === 'Kronika: 1 nový zápis, 1 upravený.', `popis sloučení (got ${describeMerge(m)})`);

  const znovu = mergeChronicles(m.chronicle, jeho);
  assert(znovu.chronicle === m.chronicle && znovu.added + znovu.updated + znovu.removed === 0, 'stejný soubor podruhé nic nezmění (stejný objekt)');
  assert(mergeChronicles(m.chronicle, moje).chronicle === m.chronicle, 'starší kopie novější úpravu nepřepíše');

  // A delete is a tombstone: it wins over the older live copy and does not come back.
  const smazano = removeEntry(m.chronicle, druhy.id, t0 + 3000);
  assert(visibleEntries(smazano).length === 1 && smazano.entries.length === 2, 'smazaný zápis zmizí ze seznamu, náhrobek zůstane');
  const uNej = mergeChronicles(jeho, smazano);
  assert(uNej.removed === 1 && visibleEntries(uNej.chronicle).length === 1, 'smazání se sloučením přenese k ostatním');
  assert(mergeChronicles(smazano, jeho).chronicle === smazano, 'starý soubor smazaný zápis nevzkřísí');
  assert(updateEntry(smazano, druhy.id, { title: 'x' }).entries.find((e) => e.id === druhy.id)!.title === '', 'smazaný zápis nejde upravit');

  // File round-trip and rejects.
  const zpet = normalizeChronicle(JSON.parse(JSON.stringify(smazano)))!;
  assert(JSON.stringify(zpet) === JSON.stringify(smazano), 'kronika přežije uložení a načtení beze změny');
  assert(normalizeChronicle(createCharacter()) === null, 'soubor postavy není kronika');
  assert(normalizeChronicle({ kind: 'kronika', version: 2, entries: [] }) === null, 'novější verzi kroniky odmítne');
  const spravena = normalizeChronicle({ kind: 'kronika', version: 1, entries: [{ id: 'a', date: 'včera', updatedAt: t0 }, { id: 'a' }, { title: 'bez id' }, null] })!;
  assert(spravena.entries.length === 1 && /^\d{4}-\d{2}-\d{2}$/.test(spravena.entries[0].date) && spravena.entries[0].text === '', 'poškozené zápisy: duplicity a bez id pryč, špatné datum opraveno');

  assert(knownNames(m.chronicle).join() === 'Bran,Olda', 'jména pro našeptávač bez duplicit');
  assert(formatDay('2026-11-21') === '21. listopadu 2026', `datum česky (got ${formatDay('2026-11-21')})`);
}

console.log(`ok   ${cat.length} catalog items, ${KOUZLA.length} spells, ${RECEPTY.length} recipes, ${SCHOPNOSTI.length} abilities`);