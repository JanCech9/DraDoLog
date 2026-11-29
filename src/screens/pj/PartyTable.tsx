import type { CombatRow } from '../../state/encounter';
import { akce, clenove, poradi } from '../../state/encounter';
import { presila, zakladUc, zlomena } from '../../rules/smecka';
import { derive } from '../../rules/derived';
import { maMagenergii } from '../../rules/abilities';
import { ZATIZENI_LABELS } from '../../rules/tables';
import { POVOLANI_LABELS } from '../../types/character';
import { hpTone, signed } from './format';

interface Props {
  rows: CombatRow[];
  onRoll: (id: string, hod: number | null) => void;
  onNpcHp: (id: string, delta: number) => void;
  /** Area damage: every member of a smečka takes the same. */
  onNpcHpAll: (id: string, delta: number) => void;
  /** One more joins a smečka. */
  onNpcMember: (id: string) => void;
  onNpcRemove: (id: string) => void;
}

/** One row per combatant: the numbers the PJ needs mid-combat, nothing else. */
export function PartyTable({ rows, onRoll, onNpcHp, onNpcHpAll, onNpcMember, onNpcRemove }: Props) {
  return (
    <div className="table-scroll">
      <table className="party">
        <thead>
          <tr>
            <th>Postava</th>
            <th>Životy</th>
            <th>ÚČ</th>
            <th>OČ</th>
            <th>Ini</th>
            <th>ÚČ na dálku</th>
            <th>Magy</th>
            <th>Postih</th>
            <th>Naložení</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) =>
            row.kind === 'postava' ? (
              <CharacterRow key={row.id} row={row} onRoll={onRoll} />
            ) : row.npc.smecka ? (
              <SmeckaRow
                key={row.id}
                row={row}
                smecka={row.npc.smecka}
                onRoll={onRoll}
                onHp={onNpcHp}
                onHpAll={onNpcHpAll}
                onMember={onNpcMember}
                onRemove={onNpcRemove}
              />
            ) : (
              <NpcRow key={row.id} row={row} onRoll={onRoll} onHp={onNpcHp} onRemove={onNpcRemove} />
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}

type RollHandler = Props['onRoll'];

/** "2 akce", "6 akcí" - Czech plural for the even counts the table produces. */
const pocetAkci = (n: number) => `${n} ${n >= 2 && n <= 4 ? 'akce' : 'akcí'}`;

/** Modifier, the typed-in 1k6 roll, and what they add up to. */
function IniCell({ row, onRoll }: { row: CombatRow; onRoll: RollHandler }) {
  const total = poradi(row);
  return (
    <td>
      <input
        className="party__hod"
        type="number"
        inputMode="numeric"
        min={1}
        max={6}
        placeholder="k6"
        aria-label={`Hod na iniciativu – ${row.name || 'Bezejmenný'}`}
        value={row.hod ?? ''}
        onChange={(e) => onRoll(row.id, e.target.value === '' ? null : Number(e.target.value))}
      />
      <span className="note note--inline"> {signed(row.iniciativa)}</span>
      {row.hod !== undefined && (
        <span className="note">
          = <strong>{total}</strong> · {pocetAkci(akce(total))}
        </span>
      )}
    </td>
  );
}

function CharacterRow({ row, onRoll }: { row: Extract<CombatRow, { kind: 'postava' }>; onRoll: RollHandler }) {
  const c = row.member.character;
  const d = derive(c);
  const postih = d.postihZraneni + d.postihNalozeni;
  const { povolani, uroven } = c.identity;
  const isCaster = maMagenergii(c);
  return (
    <tr>
      <td>
        <span className="party__name">{c.identity.name || 'Bezejmenný'}</span>
        <span className="note">
          {POVOLANI_LABELS[povolani]} {uroven}
        </span>
      </td>
      <td>
        <strong className={hpTone(d, c.hp)}>{c.hp.current}</strong>
        <span className="note note--inline"> / {c.hp.max}</span>
        <span className="note">mez {d.mezVyrazeni}</span>
      </td>
      <td>
        <strong>{d.uc}</strong>
      </td>
      <td>
        <strong>{d.oc}</strong>
        <span className="note">
          OZ {signed(d.oz)}
          {d.stitBonus ? `, štít +${d.stitBonus}` : ''}
        </span>
      </td>
      <IniCell row={row} onRoll={onRoll} />
      <td>
        {d.ucDalka !== undefined ? (
          <>
            <strong>{d.ucDalka}</strong>
            <span className="note">{d.strelna?.name}</span>
          </>
        ) : (
          <span className="note">—</span>
        )}
      </td>
      <td>
        {isCaster ? (
          <>
            <strong>{c.magenergie.current}</strong>
            <span className="note note--inline"> / {c.magenergie.max}</span>
          </>
        ) : (
          <span className="note">—</span>
        )}
      </td>
      <td>
        <strong className={postih ? 'delta--down' : ''}>{postih ? signed(postih) : '—'}</strong>
      </td>
      <td>
        <span className={d.zatizeni === 'pretizen' ? 'delta--down' : d.zatizeni === 'tezce' ? 'money' : ''}>
          {ZATIZENI_LABELS[d.zatizeni]}
        </span>
        <span className="note">pohyblivost {d.pohyblivost}</span>
      </td>
    </tr>
  );
}

/** −5 / −1 / +1, optionally labelled with whom they hit. */
function HpButtons({ label, onHp }: { label?: string; onHp: (delta: number) => void }) {
  return (
    <span className="party__hp-buttons">
      {label && <span className="note party__hp-label">{label}</span>}
      {[-5, -1, 1].map((delta) => (
        <button key={delta} type="button" aria-label={label && `${label} ${signed(delta)}`} onClick={() => onHp(delta)}>
          {signed(delta).replace('-', '−')}
        </button>
      ))}
    </span>
  );
}

function NpcRow({
  row,
  onRoll,
  onHp,
  onRemove,
}: {
  row: Extract<CombatRow, { kind: 'nestvura' }>;
  onRoll: RollHandler;
  onHp: Props['onNpcHp'];
  onRemove: Props['onNpcRemove'];
}) {
  const { npc } = row;
  const { current, max } = npc.hp;
  const tone = current <= 0 ? 'hp hp--out' : current * 3 < max ? 'hp hp--low' : 'hp';
  return (
    <tr className="party__npc">
      <td>
        <span className="party__name">{npc.name}</span>
        <span className="note">
          nestvůra ·{' '}
          <button type="button" className="chip chip--quiet" onClick={() => onRemove(npc.id)}>
            odebrat
          </button>
        </span>
      </td>
      <td>
        <strong className={tone}>{current}</strong>
        <span className="note note--inline"> / {max}</span>
        <HpButtons onHp={(delta) => onHp(npc.id, delta)} />
      </td>
      <td>
        <strong>{npc.uc || '—'}</strong>
      </td>
      <td>
        <strong>{npc.oc}</strong>
      </td>
      <IniCell row={row} onRoll={onRoll} />
      <td colSpan={4}>
        <span className="note">—</span>
      </td>
    </tr>
  );
}

/** "5 kusů", "2 kusy", "1 kus". */
const pocetKusu = (n: number) => `${n} ${n === 1 ? 'kus' : n >= 2 && n <= 4 ? 'kusy' : 'kusů'}`;

/** A pack on one row: how many are left, what the one in front has, and the ÚČ with the bonus for numbers. */
function SmeckaRow({
  row,
  smecka,
  onRoll,
  onHp,
  onHpAll,
  onMember,
  onRemove,
}: {
  row: Extract<CombatRow, { kind: 'nestvura' }>;
  smecka: NonNullable<Extract<CombatRow, { kind: 'nestvura' }>['npc']['smecka']>;
  onRoll: RollHandler;
  onHp: Props['onNpcHp'];
  onHpAll: Props['onNpcHpAll'];
  onMember: Props['onNpcMember'];
  onRemove: Props['onNpcRemove'];
}) {
  const { npc } = row;
  const zivoty = clenove(npc);
  const pocet = zivoty.length;
  const max = npc.hp.max;
  // After an area hit the rest are usually all on the same number - say it once.
  const dalsi = zivoty.slice(1);
  const zraneni = dalsi.filter((hp) => hp < max);
  const stejne = zraneni.length > 1 && zraneni.length === dalsi.length && dalsi.every((hp) => hp === dalsi[0]);
  const utek = zlomena(pocet, smecka.puvodne);
  const bonus = presila(pocet, smecka.naraz);
  const zaklad = zakladUc(npc.uc);
  const zaloha = pocet - smecka.naraz;
  return (
    <tr className="party__npc">
      <td>
        <span className="party__name">{npc.name}</span>
        <span className="note">
          smečka ·{' '}
          <button type="button" className="chip chip--quiet" onClick={() => onRemove(npc.id)}>
            odebrat
          </button>
        </span>
      </td>
      <td>
        <strong className={pocet === 0 ? 'hp hp--out' : utek ? 'hp hp--low' : 'hp'}>{pocet}</strong>
        <span className="note note--inline"> / {pocetKusu(smecka.puvodne)}</span>
        {pocet > 0 && (
          <span className="note">
            v čele {zivoty[0]} / {max} ž.
            {stejne
              ? ` · ostatní po ${dalsi[0]}`
              : zraneni.length > 0 && ` · další zranění: ${zraneni.join(', ')}`}
          </span>
        )}
        {utek && <span className="note money">polovina padla – útěk?</span>}
        <HpButtons label="první" onHp={(delta) => onHp(npc.id, delta)} />
        <HpButtons label="všichni" onHp={(delta) => onHpAll(npc.id, delta)} />
        <span className="party__hp-buttons">
          <button type="button" onClick={() => onMember(npc.id)}>
            + kus
          </button>
        </span>
      </td>
      <td>
        {pocet === 0 ? (
          <span className="note">—</span>
        ) : (
          <>
            <strong>{zaklad === null ? npc.uc || '—' : zaklad + bonus}</strong>
            <span className="note">
              {zaklad === null ? '' : `základ ${zaklad}, `}
              {bonus > 0 ? `přesila ${signed(bonus)}` : 'bez přesily'}
            </span>
            <span className="note">
              {zaloha > 0 ? `útočí ${smecka.naraz}, v záloze ${zaloha}` : `útočí ${pocet === 1 ? 'poslední' : `všech ${pocet}`}`}
            </span>
          </>
        )}
      </td>
      <td>
        <strong>{npc.oc}</strong>
      </td>
      <IniCell row={row} onRoll={onRoll} />
      <td colSpan={4}>
        <span className="note">—</span>
      </td>
    </tr>
  );
}
