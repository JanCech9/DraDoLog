// Smečka - a house rule, not from the rulebook. By the book a hero rolls a full
// defence against every attack, so a dozen weak monsters is a dozen misses.
// Here monsters of one kind that go for the same hero fight as a single attacker
// with one roll, and every member beyond the first adds to its ÚČ. Damage is the
// difference of the rolls, so the bonus raises both the chance to hit and the wound.

/** Bonus to ÚČ per member beyond the first. Too deadly at the table? Halve it here. */
export const BONUS_ZA_CLENA = 1;

/** How many man-sized monsters can reach one hero at once; small ones (rats, kobolds) manage about 6. */
export const NARAZ_DEFAULT = 4;

/**
 * Bonus k ÚČ za přesilu. Only the members that can reach the hero count (`naraz`);
 * the rest wait behind and step in, so the bonus holds until the reserve runs out.
 */
export function presila(pocet: number, naraz: number): number {
  return Math.floor(Math.max(0, Math.min(pocet, naraz) - 1) * BONUS_ZA_CLENA);
}

/** Half of the pack is down - time for it to run (or for the PJ to roll for it). */
export function zlomena(pocet: number, puvodne: number): boolean {
  return pocet > 0 && pocet * 2 <= puvodne;
}

/**
 * A monster's ÚČ is free text ("5 / 3+2" for several attacks). When it is one plain
 * number the table can show the total; otherwise it shows the text and the bonus apart.
 */
export function zakladUc(uc: string): number | null {
  return /^\s*[+-]?\d+\s*$/.test(uc) ? Number(uc) : null;
}
