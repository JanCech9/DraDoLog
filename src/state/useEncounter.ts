import { useCallback, useEffect, useState } from 'react';
import {
  addClen,
  addNpcs,
  addSmecka,
  adjustNpcHp,
  adjustNpcHpAll,
  emptyEncounter,
  loadEncounter,
  newRound,
  removeNpc,
  saveEncounter,
  setHod,
  type Encounter,
  type NpcDraft,
} from './encounter';

export function useEncounter() {
  const [encounter, setEncounter] = useState<Encounter>(() => loadEncounter() ?? emptyEncounter());

  useEffect(() => {
    saveEncounter(encounter);
  }, [encounter]);

  const add = useCallback((draft: NpcDraft, count: number) => setEncounter((e) => addNpcs(e, draft, count)), []);
  const addPack = useCallback(
    (draft: NpcDraft, pocet: number, naraz: number) => setEncounter((e) => addSmecka(e, draft, pocet, naraz)),
    [],
  );
  const adjustHp = useCallback((id: string, delta: number) => setEncounter((e) => adjustNpcHp(e, id, delta)), []);
  const adjustHpAll = useCallback((id: string, delta: number) => setEncounter((e) => adjustNpcHpAll(e, id, delta)), []);
  const addMember = useCallback((id: string) => setEncounter((e) => addClen(e, id)), []);
  const remove = useCallback((id: string) => setEncounter((e) => removeNpc(e, id)), []);
  const roll = useCallback((id: string, hod: number | null) => setEncounter((e) => setHod(e, id, hod)), []);
  const nextRound = useCallback(() => setEncounter(newRound), []);
  const end = useCallback(() => setEncounter(emptyEncounter()), []);

  return { encounter, add, addPack, adjustHp, adjustHpAll, addMember, remove, roll, nextRound, end };
}

export type EncounterStore = ReturnType<typeof useEncounter>;
