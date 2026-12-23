## Context

Static export, không máy chủ. `AppShell` giữ header 7 mục và thanh đáy. SW cache-first. `/games/free` ghi `NoteEvent[]` trong bộ nhớ.

## Goals / Non-Goals

**Goals:** ít mục menu; cảm giác ứng dụng; biết và ép được bản mới; theme sự kiện thêm bằng dữ liệu; soạn nhạc một bè mỗi tay.

**Non-Goals:** quản lý nhiều cửa sổ cùng lúc (thu nhỏ, xếp chồng); nhiều bè trong một tay; ghi pedal; xuất MusicXML; theme do người dùng tự tạo.

## Decisions

- **Cửa sổ**: một `AppWindow` dựng trên Dialog của radix (giữ focus trap, Esc), có thanh tiêu đề kéo được và nút phóng to; dưới `lg` thì toàn màn hình. Không tự viết window manager. Nội dung Tiến độ và Cài đặt tách thành component dùng chung cho route và cửa sổ.
- **Phiên bản**: script build ghi `public/version.json` `{version, build, minVersion}` và truyền cùng giá trị vào `NEXT_PUBLIC_*`. So `build` để biết có bản mới; so `version < minVersion` để bắt buộc. SW không cache `version.json`. Script gọi thẳng trong lệnh `build`, không dùng `prebuild`.
- **Ép cập nhật**: xoá toàn bộ Cache Storage, unregister SW, reload. Không đụng localStorage/IndexedDB.
- **Theme sự kiện**: danh sách `EVENT_IDS` theo thứ tự phát hành ở `lib/events.ts`, phần tử cuối là mới nhất. Lưu `eventTheme` và `themeSeen`; khi nạp cài đặt, nếu `themeSeen` khác theme mới nhất thì chuyển sang đó. Không chọn theo ngày, không gắn với số phiên bản (bản vá không ép lại). Áp bằng `data-event` trên `<html>`; hạt rơi là CSS thuần, theo cài đặt hiệu ứng, ẩn ở `/practice`.
- **Studio**: logic thuần ở `lib/studio/` (thêm nốt từng bước, hoàn tác, lượng tử hoá bản ghi) cho ra `Piece`; hiển thị bằng `SheetMusic` sẵn có; lưu bằng `saveImported` với `source: "studio"`. Tay mặc định chia ở Đô giữa, có thể ép một tay.

## Risks / Trade-offs

- [Ký âm chỉ một bè mỗi tay] → nốt chồng lấn bị cắt tới nốt kế; nói rõ trong giao diện.
- [Lượng tử hoá lệch nhịp] → chọn lưới 1/8 hoặc 1/16, có metronome đếm vào.
- [Ép cập nhật khi offline làm mất cache] → chỉ cho chạy khi tải được `version.json`.
- [`minVersion` đặt sai khoá người dùng] → chỉ chặn khi bản trên máy chủ đạt `minVersion`.
