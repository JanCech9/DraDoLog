# DraDoLog

A mobile-first digital character sheet for **Dračí doupě 1.6**. Built to be used at the table during a session: track HP, magenergie, money and XP with one tap, with an undo for mis-taps.

The UI is in Czech; code and comments are in English.

## Features

- **Nová postava** – a step-by-step dialog (opened from *Více*) for Tvorba postavy (str. 26–31): identita (name, race, class, alignment – chosen or looked up from the 1k10 table), attributes with the race/class range and the dice to roll for it, computed starting HP and magenergie, starting money from the 1k6 roll (or a penniless start), and a shop step that spends it; the first weapon, armour and shield are equipped right away. Dice are still rolled at the table – the dialog only takes the results. Creating replaces the character in the sheet, so the last step offers a backup first.
- **Postava** – name, level, alignment, backstory, attributes (Síla, Obratnost, Odolnost, Inteligence, Charisma) with derived bonuses, XP and level-up. Race and class are fixed at creation and shown read-only.
- **Schopnosti** – class abilities unlocked by level (passive, percentage-based, active with mag cost). Casters can learn and cast spells.
- **Výbava** – inventory with weapons, ranged weapons, armour and misc items; catalog of predefined items; money in měďáky; carrying capacity and encumbrance level.
- **Boj** – big HP counter (±1 / ±5), útočné číslo, útočné číslo na dálku (one number from the equipped ranged / thrown weapon), obranné číslo, iniciativa.
- **Kronika** – the group's chronicle, read-only: one entry per session (date, title, who was PJ, text). The entries are Markdown files in the repo and ship with the build, so everyone sees the same chronicle – see [Kronika](#kronika) below.
- **Pravidla** – a cheat sheet of the rules as the group plays them: first *Hrajeme jinak než kniha* (every house rule next to what the book says, with the page), then *Pravidla ve zkratce* in fold-out sections, where the lines that differ from the book carry a *u nás* tag. Static text in `screens/PravidlaScreen.tsx`; the PJ view shows the same component at the end of the page.
- **Více** – the last slot of the tab bar opens a bottom sheet (`src/components/MoreSheet.tsx`). On a phone the bar shows only the four tabs used during play (Postava, Schopnosti, Výbava, Boj); Kronika and Pravidla are in the sheet and join the bar once the viewport is wider than the app column (34rem). The sheet also holds *Nová postava*, *Poslat PJ*, *Uložit zálohu* and *Načíst*. A tab added to `TABS` in `App.tsx` with a `hint` lands in the sheet, so the bar never has to grow.
- **Activity log** – last 100 changes (HP, mag, XP, money, items) with **undo** of the last 10 actions of the visit (snapshot-based, so a purchase or a level-up is reverted whole).
- **Persistence** – auto-saved to `localStorage`, with persistent storage requested so the browser does not evict it; manual backup/restore as JSON (*Uložit zálohu* / *Načíst*).
- **Installable** – a PWA: *Add to Home Screen* gives a full-screen app that works offline; on iOS it also exempts the sheet from Safari's 7-day storage wipe. Fonts are self-hosted (`@fontsource`), so nothing is fetched from Google.
- **O aplikaci** – the *i* button in the top bar opens a short about + guide dialog (native `<dialog>`, `src/components/InfoDialog.tsx`); the PJ view has its own variant. Both dialogs share the `.dialog*` shell styles in `index.css`.
- **Sharing with the PJ** – *Poslat PJ* hands the JSON to the phone's share sheet (Messenger, WhatsApp, mail…), or downloads it where file sharing isn't supported.

## Pán jeskyně view (`/pj.html`)

A second page of the same build for the Dungeon Master, meant for a laptop behind the screen. The PJ drops the players' JSON files onto the page (or picks them with *Načíst postavy*) and gets:

- **Družina v boji** – one row per character with životy (coloured when wounded / vyřazen), ÚČ, OČ, iniciativa, ranged ÚČ per range band, magenergie, current postih and naložení. Sortable by name, initiative or HP.
- **Nestvůry / smečka** – the line under the table adds monsters and NPCs to the same initiative order. With *Smečka* ticked, several of a kind become one row with one attack: every member beyond the first adds +1 to its ÚČ, capped by how many can reach a hero at once (*Naráz*: 4 man-sized, 6 small). *první* wounds the one in front and the damage left after a kill carries on to the next; *všichni* is an area hit. The count turns gold once half the pack is down. This is a house rule (`rules/smecka.ts`), not from the rulebook.
- **Postavy** – a read-only card per character; *Podrobnosti* unfolds vlastnosti, abilities with their % (postřeh included, for secret rolls), known spells, inventory, backstory and the latest log entries.

- **Kronika družiny** – the same chronicle as in the sheet, so the PJ has last session's events at hand.
- **Pravidla** – the same cheat sheet as the sheet's *Pravidla* tab.

The party is kept in `localStorage` (`drd-sheet:party`) so it survives a reload. Re-importing a character's file replaces the old snapshot – matched by the character's stable `id`, or by name for files exported before ids existed. Nothing is ever sent anywhere: the PJ sees the numbers as of the moment the player exported the file, and asks for a new file when he wants fresh ones.

## Kronika

The chronicle is content, not user data: one file per session in `src/data/kronika/`, collected at build time with `import.meta.glob`. There is nothing to sync – deploying the app is what shares it. One person writes, everyone reads.

To add a session, copy `src/data/kronika/_sablona.md` to `YYYY-MM-DD-some-name.md` (the day of the session), fill it in, commit and deploy:

```md
---
title: Shledání bratrů
pj: Honza
---

What happened, as plain text. Blank lines separate paragraphs.
```

- The date comes from the file name; `title` falls back to the rest of the file name, `pj` is optional.
- The text is shown as written (`white-space: pre-wrap`) – it is not rendered as Markdown.
- Files starting with `_` are not bundled. `npm test` checks that every other file is named with a date and has text.
- The app is a PWA with `autoUpdate`: a phone picks the new build up in the background, so a new entry may need the app opened a second time to appear.

An earlier version let everyone write entries in the app (`localStorage`, `drd-sheet:chronicle`). `components/LegacyChronicle.tsx` offers anyone who still has such entries a download in the new file format; delete it once nobody needs it.

## Tech stack

- React 19 + TypeScript
- Vite 8 (Rolldown) with React Compiler (`babel-plugin-react-compiler`)
- `vite-plugin-pwa` (manifest + Workbox service worker)
- oxlint; `test/smoke.ts` runs with `tsx`
- No backend, no runtime dependencies beyond React and the fonts

## Getting started

Requires **Node.js 22.12+**.

```bash
npm install
npm run dev       # dev server
npm run build     # type-check + production build (also emits the service worker)
npm run preview   # serve the build locally (needed to try the PWA - the dev server has no SW)
npm test          # rules smoke test
npm run lint      # oxlint
```

## Project structure

```
index.html                # player's sheet
pj.html                   # PJ's party view
src/
├── App.tsx               # layout, tab navigation, import/export
├── components/
│   ├── InfoDialog.tsx    # about + guide
│   ├── MoreSheet.tsx     # "Více": secondary tabs + sheet-level actions
│   └── NewCharacterWizard.tsx  # Nová postava: the creation steps
├── main.tsx              # fonts, persistent storage, mount
├── index.css
├── PjApp.tsx             # PJ view: import, sorting, table + cards
├── pj.tsx
├── pj.css
├── screens/              # one component per tab
│   ├── PostavaScreen.tsx
│   ├── SchopnostiScreen.tsx
│   ├── VybavaScreen.tsx
│   ├── BojScreen.tsx
│   ├── KronikaScreen.tsx # the group's chronicle, read-only (also a section of the PJ view)
│   ├── PravidlaScreen.tsx # house rules vs the book + the rules in short (also in the PJ view)
│   └── pj/               # read-only components of the PJ view
│       ├── PartyTable.tsx
│       ├── CharacterCard.tsx
│       └── format.ts
├── state/
│   ├── useCharacter.ts   # the store: all mutations, log, undo, persistence
│   ├── newCharacter.ts   # Tvorba postavy: draft → complete level-1 character (pure)
│   ├── characterFile.ts  # JSON file export, download and Web Share
│   ├── party.ts          # PJ's party: merge, persistence (pure functions)
│   ├── useParty.ts       # PJ's party hook
│   ├── storage.ts        # navigator.storage.persist()
│   └── defaultCharacter.ts
├── rules/
│   ├── tables.ts         # rulebook tables (bonus, nosnost, zatížení)
│   ├── derived.ts        # every computed stat
│   ├── abilities.ts      # ability availability, % chance, can-cast
│   ├── smecka.ts         # house rule: a pack of monsters as one attacker
│   └── money.ts
├── data/                 # static content: item catalog, abilities, spells, kronika/ (one .md per session)
└── types/
    └── character.ts      # domain model + Czech UI labels
```

## Design notes

- **Nothing derived is stored.** The character holds only base values; ÚČ, OČ, iniciativa, bonuses, encumbrance etc. are computed in `rules/derived.ts` on every render, so edits can't leave the sheet out of sync.
- **Single store.** `useCharacter()` exposes all actions. Field edits go through `update(draft => …)`, undoable actions through `act(draft => …)`; both work on a `structuredClone` of the state. `act` keeps the previous state so undo is a plain restore; `update` replays the edit onto those snapshots so an undo never loses an edit made afterwards.
- **English keys, Czech labels.** Types use ASCII keys (`bojovnik`, `sil`, …); everything shown to the user comes from the `*_LABELS` maps in `types/character.ts`.
- **Money in měďáky.** Stored in the smallest coin to avoid rounding when splitting loot. Coins also count toward carried weight.
- **Versioned saves.** `Character.version` is checked on load/import; older versions are migrated in `normalizeCharacter()`, newer ones are rejected. Every character carries a stable `id` (filled in on load for older saves) – it is what the PJ view matches re-imports on, and the natural key should the party ever sync live.
- **House simplifications.** The sheet deliberately leaves out parts of the rulebook the group does not play with: weapons have no útočnost (damage is the plain difference of the rolls), ranged combat is a single *ÚČ na dálku* with no range bands and no ammo bookkeeping, and alchemy is limited only by magenergie and suroviny – recipes carry no production time. The players see the same list on the *Pravidla* tab – when a house rule changes, update `ZMENY` in `screens/PravidlaScreen.tsx` along with the code.
- **Two pages, one rules engine.** `/pj.html` is a second Vite entry that reuses `rules/`, `data/` and `types/`; nothing about the rules is duplicated there.

## Adapting the rules

All numbers in `src/rules/tables.ts` are **placeholders**. Copy the real tables from *Pravidla DrD 1.6* there – it should be the only file you need to touch to match your group's maths. The percentage-skill formula in `rules/abilities.ts` (`sance`) is also a placeholder.

To add content, extend the arrays in `src/data/` (items, abilities, spells).

## Future developement

* Multiple characters. One slot means export/import to switch campaigns or try a build. A drd-sheet:characters map + active id; the migration is small because id already exists.
* Live sync, when you get to it: a tiny C# minimal API (PUT /party/{room}/{id}, GET /party/{room}) polled every ~10 s. The id and version fields already give you the keys.

## Status

Personal project, work in progress.
