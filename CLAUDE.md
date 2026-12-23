# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Piano Học**: ứng dụng web học piano, giao diện tiếng Việt, đàn mục tiêu Yamaha P-45 qua USB-MIDI. Next.js 16 (App Router, **static export** cho GitHub Pages), React 19, Tailwind v4, shadcn/ui, VexFlow 5, Web MIDI, Web Audio, zustand, vitest.

@AGENTS.md

## Lệnh

```bash
pnpm dev -p 3100                       # http://localhost:3100
pnpm test                              # vitest run
pnpm test tests/judge.test.ts          # một file test
pnpm test -t "tên test"                # lọc theo tên test
pnpm typecheck
pnpm lint                              # chỉ quét src/ và tests/
pnpm build                             # xuất tĩnh ra out/
pnpm verify                            # typecheck + lint + test + build
pnpm library:build                     # dựng lại public/library/index.json
pnpm library:seed                      # sinh bài mẫu rồi dựng index.json
openspec validate --specs --strict     # kiểm tra specs
```

- Node ≥ 22.18, pnpm 10. CI dùng Node 24.
- Ổ đĩa có thể là exFAT: `.npmrc` dùng `node-linker=hoisted`. Thiếu module sau khi `pnpm add` → `pnpm install --force`.
- Thử build có basePath bằng Git Bash: `MSYS_NO_PATHCONV=1 NEXT_PUBLIC_BASE_PATH=/piano-learning pnpm build` (không có biến đầu, đường dẫn bị đổi thành đường dẫn Windows).

## Specs (OpenSpec)

`openspec/specs/<capability>/spec.md` mô tả hành vi hiện tại, là nguồn đối chiếu trước khi đổi hành vi. Tính năng mới hoặc đổi hành vi đi qua một change: `/opsx:propose` → `/opsx:apply` → `/opsx:archive` (archive cập nhật lại specs). Sửa lỗi nhỏ để code khớp spec thì không cần change.

## Kiến trúc

Khung ứng dụng là `AppShell`: sidebar 5 mục (thanh đáy khi hẹp); Tiến độ, Cài đặt, Kết nối đàn là cửa sổ (`lib/store/windows.ts`, nội dung ở `components/panels`, route `/progress`, `/settings` dùng lại). Theme sự kiện: phát hành theme mới bằng cách thêm vào cuối `EVENT_IDS` (người dùng được chuyển sang một lần); tên và màu ở `lib/events.ts`, icon ở `components/events`, viền ở `globals.css` theo `html[data-event]`. Studio (`/studio`): logic thuần ở `lib/studio/compose.ts`, lưu vào IndexedDB với `source: "studio"`.

Bàn phím ở mọi màn là `PianoDock` + `useKeyboardView` (`components/piano`): thu phóng bằng cách đổi `lo..hi` đang hiện, nên `FallingNotes`/`FxCanvas` phải nhận cùng `lo..hi` đó. Chế độ tập trung là CSS theo `html[data-focus]`: màn có đàn đánh dấu `data-focus-root` (phủ màn hình), `data-focus-sheet` (ẩn ở "chỉ phím"), `data-focus-hide`. Tiếng đàn: cài đặt ở `lib/store/piano.ts`, phần thuần ở `lib/audio/sound.ts`, `voices.ts`, `pedals.ts`; chỉ đổi âm phát ra, không đổi nốt đem chấm.

Không có code phía máy chủ. Settings, tiến độ và bản nháp studio ở localStorage (zustand, `skipHydration`, được `AppShell` nạp qua `hydrateStores()`; chờ `useHydrated()` trước khi dựa vào dữ liệu). Bài nhập ở IndexedDB.

**Mô hình chung** là `Piece` / `Note` (`lib/music/types.ts`): thời gian tính bằng **beat = nốt đen**, ô nhịp dài `timeSig[0]*4/timeSig[1]` beat. Giây chỉ xuất hiện trong engine và judge. Mọi nguồn bài đều quy về `Piece`, và `lib/piece-source.ts#loadPiece(id)` tìm theo thứ tự: dựng sẵn (`pieces.ts`, viết bằng DSL `dsl.ts`) → sinh ngẫu nhiên (id `gen-…`, `generator.ts`) → IndexedDB (`lib/import`).

**Luồng một lượt luyện:**

```
Web MIDI / bàn phím máy tính / phím trên màn hình
  → pianoInput (lib/input, một hub, mốc performance.now())
     ├→ InputBridge → synth
     └→ PracticeEngine (lib/engine) → Judge → Report → coach() → CoachAction
practice-view.tsx: vòng requestAnimationFrame gọi engine.tick(), vẽ SheetMusic / FallingNotes / PianoKeyboard
```

- `PracticeEngine` là class thuần, không phụ thuộc React, nằm ngoài state: component đẩy cấu hình bằng `configure()` và callback bằng `setHandlers()` từ effect. Con trỏ và thác nốt cập nhật qua ref để không re-render mỗi khung hình.
- `Judge` và `coach` là hàm/class thuần; `notation/prepare.ts` (thuần) tách nốt theo ô nhịp, `notation/render.ts` mới chạm DOM. Viết logic ở phần thuần để test được.
- Lộ trình là dữ liệu trong `lib/curriculum.ts`; `/learn/[id]` sinh route tĩnh từ đó. Bài chọn lúc chạy dùng query (`/practice?piece=&mode=&lesson=`) vì static export.
- `tags` của bài phải thuộc `SKILLS` (`piece-utils.ts`) thì gợi ý theo kỹ năng mới tính.
- `lib/music/dsl.ts` không được import giá trị từ file khác (script `seed-library.mjs` chạy nó trực tiếp bằng Node).

## Quy tắc dễ vấp

- Static export: không API route, không tối ưu `next/image`; đường dẫn tài nguyên dùng `assetUrl()` (`lib/base-path.ts`).
- Lint theo React Compiler rất chặt (`react-hooks/refs`, `purity`, `set-state-in-effect`, `immutability`): không ghi ref hay gọi hàm không thuần khi render.
- P-45 tự phát tiếng: synth im khi `source === "midi"` (trừ khi `soundOnInput = "on"`). Đừng thêm đường phát tiếng khác.
- `pnpm build` sinh `public/version.json` (không commit). Muốn buộc mọi người cập nhật thì đặt `appMinVersion` trong `package.json` bằng đúng phiên bản đang phát hành.
- Service worker trả bản cache trước: bản deploy mới chỉ hiện ở lần tải sau. Đổi chiến lược cache thì tăng `CACHE` trong `public/sw.js`.
- Sửa `public/library/pieces` phải chạy `pnpm library:build` và commit `index.json`; CI kiểm tra, nhưng workflow deploy trên `main` thì không.
- CI (`ci.yml`) không chạy khi push thẳng lên `main`; chỉ `deploy.yml` chạy.
- Chạy thử không cần đàn: A S D F… = Đô Rê Mi Fa…, Z/X đổi quãng tám.

## Skills và quy ước

- Quy trình: `/implement <yêu cầu>` (spec → code → kiểm tra → archive) và `/release [patch|minor|major]` (commit → tag → push → theo dõi), người dùng tự gõ.
- `piano-implement` (tính năng/bài học), `piano-release` (phát hành), `piano-add-piece` (thêm nhạc). Dùng chúng thay vì tự đoán quy trình.
- Không commit/push/tag nếu người dùng chưa yêu cầu.
