---
name: piano-add-piece
description: Add sheet music to the Piano Học public library (published via GitHub Pages) or to the built-in set. Use when asked to add a song/piece/exercise, convert MIDI/MusicXML/notes into the app's format, or fix the library catalog (public/library/index.json).
---

# Adding pieces

Three ways, from least to most code:

## A. Public library (served at `<site>/library/index.json`, users import with one click)
1. Obtain the content in one of: **piece JSON v1** (preferred), **.mid**, **.musicxml / .mxl**. Only add music that is public domain or that the user owns/has licence for — ask if unsure; never add scraped copyrighted scores.
2. Put the file in `public/library/pieces/`.
   - Hand-written exercise? Add it to `scripts/seed-library.mjs` using the DSL (see `src/lib/music/dsl.ts`), then `pnpm library:seed`.
   - MIDI/MusicXML: copy as-is. Add metadata in `public/library/overrides.json`, keyed by file name:
     ```json
     { "gymnopedie-1.mxl": { "title": "Gymnopédie No.1", "composer": "E. Satie", "level": 4, "tags": ["both-hands","minor"] } }
     ```
3. Rebuild the catalog and validate:
   ```powershell
   pnpm library:build; pnpm test
   ```
   `tests/library.test.ts` checks unique ids, files exist, JSON notes are in range.
4. Open `/library` → *Danh mục công khai* → add & play it; confirm sheet, tempo and hands look right (MIDI import quantises to 16th notes, no triplets, hand split at middle C or by track). If the import is poor, convert to piece JSON and hand-edit.
5. CI fails if `index.json` is stale, so commit it with the piece.

Other people can consume the catalog from any GitHub Pages site: Library → *Thêm nguồn* → paste `https://<user>.github.io/<repo>/library/index.json` (CORS is open on Pages).

## B. Built-in piece (shown in lessons/library without network)
Add `buildPiece({...})` to `src/lib/music/pieces.ts`; run `pnpm test` — it asserts that every measure of every hand is filled and ids are unique. Reference it from a lesson in `curriculum.ts` if it belongs to the path.

## C. Piece JSON v1 format
```json
{ "version": 1, "title": "…", "composer": "…", "level": 1, "bpm": 90,
  "timeSig": [4,4], "fifths": 0, "minor": false, "tags": ["reading"],
  "notes": [[60, 0, 1, "r"], [48, 0, 4, "l"]] }
```
`notes`: `[midi, startBeat, durationBeats, "r"|"l"]`, beats are quarter notes from 0. A pickup measure is expressed by shifting everything so barlines fall on multiples of the measure length.
