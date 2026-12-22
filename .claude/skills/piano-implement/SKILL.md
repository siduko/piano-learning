---
name: piano-implement
description: Implement features, lessons, drills, scoring rules or UI in the Piano Học app (Next.js static export + Tailwind + shadcn/ui + Web MIDI + VexFlow). Use when asked to add or change anything in this repo — a lesson, exercise, practice-mode behaviour, scoring/coach rule, importer, page or component — so the change follows the project architecture and is verified (tests, lint, build, browser check).
---

# Implementing in Piano Học

## 1. Orient before editing
Read `CLAUDE.md`, then the map below. Never invent new layers — extend what exists.

| Concern | Where |
|---|---|
| Data model (Piece/Note, beats = quarter notes) | `src/lib/music/types.ts` |
| Write exercises compactly (DSL `"C4:q D4+F4:h r:q"`, fingers `C4:q/1`) | `src/lib/music/dsl.ts` |
| Built-in pieces | `src/lib/music/pieces.ts` |
| Lessons + drills (curriculum) | `src/lib/curriculum.ts` |
| Sight-reading generator (seeded) | `src/lib/music/generator.ts` |
| Practice engine (watch / wait / play, count-in, metronome, loop) | `src/lib/engine/practice-engine.ts` |
| Judging + report (pure, unit-tested) | `src/lib/scoring/judge.ts` |
| Coaching suggestions (Vietnamese text + actions) | `src/lib/scoring/coach.ts` |
| Dashboard recommendations / skill scores | `src/lib/recommend.ts` |
| Input hub: MIDI + on-screen + computer keys | `src/lib/input/piano-input.ts`, `midi.ts` |
| Synth, metronome click | `src/lib/audio/synth.ts` |
| Import MIDI / MusicXML / .mxl / JSON, catalogs | `src/lib/import/*` |
| Notation (VexFlow): data prep (pure) / SVG render | `src/lib/notation/prepare.ts`, `render.ts` |
| Practice UI | `src/components/practice/*`, `sheet-music.tsx`, `falling-notes.tsx`, `piano-keyboard.tsx` |
| Pages (App Router, all client-side data) | `src/app/**` |
| Persistent state (zustand + localStorage; pieces in IndexedDB) | `src/lib/store/*`, `src/lib/import/index.ts` |

## 2. Rules that bite
- **Static export for GitHub Pages**: no server code, no API routes, no `next/image` optimisation, no cookies. Dynamic routes need `generateStaticParams` (see `learn/[id]`). Runtime-selected content uses query params (`/practice?piece=…`). Build asset URLs with `assetUrl()` from `src/lib/base-path.ts` (basePath = `/<repo>` in CI).
- **UI text is Vietnamese.** Keep wording short and friendly; note names via `noteNameVi`.
- **Time unit is the quarter-note beat**; seconds only inside the engine/judge. Measures are `timeSig[0]*4/timeSig[1]` beats. Pieces with a pickup use `pickup` in the DSL (pads a leading rest).
- **Input timestamps** are `performance.now()` ms (same base as `MIDIMessageEvent.timeStamp`). Don't use `Date.now()` for judging.
- The Yamaha P-45 plays its own sound: app synth is silent for `source === "midi"` unless the user forces it (`soundOnInput`). Do not add a second always-on sound path.
- React Compiler lint rules are strict (`react-hooks/refs`, `purity`, `set-state-in-effect`, `immutability`): don't write refs or call impure functions during render, give the engine mutable state via methods (e.g. `engine.setHandlers`) from effects.
- Components from shadcn live in `src/components/ui/*` (add with `pnpm dlx shadcn@latest add <name>`). Prefer them over hand-rolled widgets. Piano-specific colours are CSS vars (`--hand-right`, `--hand-left`, `--good/--warn/--bad`).
- The repo may live on an exFAT drive: `.npmrc` uses `node-linker=hoisted` (no symlinks). If a module is "not found" after `pnpm add`, run `pnpm install --force`.

## 3. Workflow
1. **Plan the smallest change** that fits the map above. If it adds a lesson: edit `curriculum.ts` only (concepts + exercises) and, if needed, a new piece in `pieces.ts`.
2. **Write pure logic first and test it** in `tests/*.test.ts` (vitest; add `// @vitest-environment jsdom` if you need DOM e.g. MusicXML). Judge/coach/dsl/prepare are all pure — test them, don't test through the UI.
3. Piece checklist: unique `id`; every measure fills exactly (`tests/music.test.ts` enforces it for built-ins); fingerings only where helpful; correct `fifths` and `minor`; `tags` ⊂ keys of `SKILLS` (`piece-utils.ts`) because the recommender uses them.
4. Wire UI, reusing `PianoKeyboard`, `SheetMusic`, `NoteDrill`, `Segmented`.
5. **Verify** (all must pass, report real output):
   ```powershell
   pnpm typecheck; pnpm lint; pnpm test; pnpm build
   ```
   (`pnpm verify` runs them in order.)
6. **Check it in a browser**: `pnpm dev -p 3100`, open `/practice?piece=<id>&mode=wait`. With no MIDI device use the computer keyboard (A=C4 W=C♯ S=D … ; Z/X change octave) to drive the app: in *wait* mode press the highlighted keys; in *play* mode the run ends with the report dialog. Look at the screenshot — sheet, falling notes and keyboard must line up.
7. Do not commit/push unless asked. If asked to release, use the `piano-release` skill; to add public library content, use `piano-add-piece`.

## 4. Common recipes
- **New drill type**: extend `DrillKind`/`build()` in `components/note-drill.tsx` and `DrillConfig` in `curriculum.ts`; store results under `drillStatKey(id)` (≥80% counts as done).
- **New coaching rule**: add to `coach()` returning a `Suggestion` with an optional `CoachAction`; handle new action kinds in `practice-view.tsx#apply`. Add a case in `tests/judge.test.ts`.
- **Changing scoring**: keep `Judge` pure; windows live in `DEFAULT_WINDOWS`; update tests with numbers, not vibes.
- **Notation bug**: reproduce with `prepareMeasure` first (pure); only then look at `render.ts`.
