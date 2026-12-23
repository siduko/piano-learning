# 🎹 Piano Học

Ứng dụng web học piano **từ cơ bản đến nâng cao**, thiên về *nhìn và thực hành*: bản nhạc có con trỏ chạy theo nhịp, nốt rơi xuống bàn phím, bàn phím sáng đúng phím + ngón tay gợi ý, chấm điểm thời gian thực và gợi ý cải thiện sau mỗi lần chơi. Nối được với **Yamaha P-45** (và mọi đàn/controller USB-MIDI) qua **Web MIDI**, chạy trên tablet/điện thoại/PC, dùng offline (PWA).

## Tính năng

| | |
|---|---|
| **Lộ trình 6 cấp, 20 bài** | phím đàn → khuông nhạc & khoá Sol/Fa → trường độ → nhịp 4/4, 3/4, 6/8 → hai tay → thăng/giáng → gam → quãng → hợp âm → hoá biểu → đệm (rải, Waltz, Alberti) → điệu thứ → tác phẩm (Minuet, Prelude in C, Für Elise) → đọc nhạc nhanh. Mỗi bài: hình minh hoạ (bàn phím/khuông nhạc tương tác) + bài tập. |
| **3 chế độ luyện** | *Xem mẫu* (nghe & nhìn), *Học từng nốt* (chờ bạn bấm đúng mới đi tiếp), *Chấm điểm* (đếm nhịp vào, metronome, chấm từng nốt: sớm/muộn/sai/sót). |
| **Công cụ luyện** | chọn tay phải/trái/hai tay · tốc độ 30–120% · chạm ô nhịp để lặp đoạn · số ngón tay · bàn phím 49/61/88 phím hoặc tự co giãn. |
| **Chấm điểm & huấn luyện viên** | điểm 0–100 + sao, độ lệch nhịp trung bình, độ đều nhịp (ms), điểm từng ô nhịp/tay, nốt hay sót; gợi ý có nút áp dụng ngay (lặp đoạn yếu, giảm/tăng tốc, tập riêng tay yếu, bù độ trễ…). |
| **Bài kiểm tra** | đọc nốt khoá Sol/Fa, tìm phím theo tên, quãng, hợp âm. |
| **Đọc nhạc nhanh** | tạo bài ngẫu nhiên theo độ khó/tay/giọng — luyện đọc “mọi bản nhạc”. |
| **Trò chơi** | bắn nốt (đọc nốt) · luyện tai. |
| **Studio** | gõ từng nốt hoặc đàn theo metronome ra bản nhạc, lưu vào thư viện và mở lại để sửa. |
| **Ứng dụng** | sidebar, cửa sổ Tiến độ/Cài đặt, kiểm tra và ép cập nhật, theme sự kiện (Noel). |
| **Hiệu ứng & phân tích** | tia sáng, combo, pháo giấy khi phá kỷ lục · bản đồ nhiệt ô nhịp · biểu đồ lệch nhịp và lực phím · đua với "bóng ma" · bản đồ lộ trình, huy hiệu, mục tiêu ngày. |
| **Thư viện** | bài dựng sẵn · **nhập** `.mid`, `.musicxml`, `.mxl`, `.json` (kéo-thả hoặc URL) · bản **PDF** chuyển sang `.mxl` bằng [Audiveris](https://github.com/Audiveris/audiveris) (có hướng dẫn trong app) · **danh mục công khai** phát hành qua GitHub Pages (`/library/index.json`) và có thể thêm nguồn danh mục của người khác. |
| **Tiến độ** | chuỗi ngày, thời gian luyện, điểm theo kỹ năng, gợi ý bài tiếp theo trên trang chủ. |

## Kết nối Yamaha P-45

1. Cáp **USB-B → USB-A/USB-C** vào cổng **USB TO HOST** sau đàn (P-45 không có Bluetooth MIDI).
2. **Android**: Chrome/Edge + cáp OTG (hoặc USB-B→USB-C). **Windows/macOS/ChromeOS**: Chrome/Edge. **iPad/iPhone**: Safari *không* hỗ trợ Web MIDI → dùng *Bluefy* hoặc *Web MIDI Browser*.
3. Mở ứng dụng → nút **Kết nối đàn** → cho phép MIDI. Đàn vẫn phát tiếng bằng loa của nó; app chỉ phát tiếng khi bấm phím ảo (đổi trong Cài đặt). Có thể gửi bản *Xem mẫu* ra loa đàn qua MIDI OUT.
4. Nếu báo cáo cho thấy lệch nhịp đều đặn (+/− ms), dùng **Hiệu chỉnh độ trễ**.

Không có đàn? Dùng bàn phím trên màn hình hoặc bàn phím máy tính (`A S D F G H J K` = Đô Rê Mi Fa Sol La Si Đô, hàng `W E T Y U` = phím đen, `Z`/`X` đổi quãng tám).

## Phát triển

```powershell
pnpm install
pnpm dev -p 3100        # http://localhost:3100
pnpm verify             # typecheck + lint + test + build (static export → out/)
```

Yêu cầu Node ≥ 22.18, pnpm 10. Cấu trúc: xem [CLAUDE.md](CLAUDE.md) và skill [`piano-implement`](.claude/skills/piano-implement/SKILL.md).

```
src/lib/music      mô hình, DSL, bài dựng sẵn, sinh bài đọc nhạc
src/lib/engine     engine luyện tập (watch / wait / play)
src/lib/scoring    chấm điểm (Judge) + huấn luyện viên (coach)
src/lib/import     MIDI · MusicXML/MXL · JSON · danh mục
src/lib/notation   VexFlow: chuẩn bị ô nhịp (thuần) + vẽ SVG
src/lib/input      Web MIDI, bàn phím ảo/máy tính
src/components     UI (shadcn/ui trong components/ui)
public/library     thư viện công khai (index.json + pieces/)
```

## Thư viện công khai

Mọi file trong `public/library/pieces/` được liệt kê trong `public/library/index.json` (tạo bằng `pnpm library:build`) và phục vụ cùng trang GitHub Pages:

```
https://<user>.github.io/<repo>/library/index.json
```

Thêm bài: dùng skill [`piano-add-piece`](.claude/skills/piano-add-piece/SKILL.md) hoặc thả file `.json`/`.mid`/`.musicxml` vào `pieces/` rồi `pnpm library:build`. Người khác có thể thêm URL `index.json` của bạn vào *Thư viện → Danh mục công khai → Thêm nguồn*. Chỉ đăng nhạc thuộc phạm vi công cộng hoặc bạn có quyền.

## Phát hành & GitHub Pages

- **Một lần**: GitHub → *Settings → Pages → Source: GitHub Actions*.
- `main` → workflow *Deploy to GitHub Pages* (build với `basePath=/<repo>`).
- PR → workflow *CI* (typecheck, lint, test, catalog, build).
- Phát hành: `node scripts/release.mjs minor --push` (xem skill [`piano-release`](.claude/skills/piano-release/SKILL.md)) → tag `vX.Y.Z` → workflow *Release* tạo GitHub Release kèm `…-github-pages.zip`, `…-selfhost.zip`, `…-library.zip`.

## Giấy phép nội dung

Các bài dựng sẵn là nhạc dân gian/phạm vi công cộng, đã giản lược để luyện tập.
