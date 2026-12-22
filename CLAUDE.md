# Piano Học — hướng dẫn cho Claude

Ứng dụng học piano (tiếng Việt) bằng Next.js 16 (App Router, **static export** cho GitHub Pages), Tailwind v4, shadcn/ui, VexFlow 5, Web MIDI, Web Audio, zustand, vitest.

- Lệnh: `pnpm dev -p 3100` · `pnpm verify` (typecheck + lint + test + build) · `pnpm library:build` (dựng `public/library/index.json`).
- Ổ đĩa có thể là exFAT: `.npmrc` dùng `node-linker=hoisted`. Thiếu module sau khi `pnpm add` → `pnpm install --force`.
- Không code phía máy chủ. Mọi dữ liệu người dùng ở localStorage/IndexedDB.
- Đơn vị thời gian: beat = nốt đen. Giờ nhập liệu: `performance.now()`.
- Đàn Yamaha P-45 qua USB-MIDI; chạy thử không cần đàn bằng bàn phím máy tính (A S D F… = Đô Rê Mi Fa…, Z/X đổi quãng tám).
- Skills: `piano-implement` (làm tính năng/bài học), `piano-release` (phát hành), `piano-add-piece` (thêm nhạc vào thư viện). Dùng chúng thay vì tự đoán quy trình.
- Không commit/push/tag nếu người dùng chưa yêu cầu.
