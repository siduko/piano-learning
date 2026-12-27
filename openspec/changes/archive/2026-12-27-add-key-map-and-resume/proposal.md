## Why
Người học không biết phím trên màn hình nằm ở đâu trên đàn 88 phím, rối giữa Đồ Rê Mi và C D E, chưa có bài đọc khuông rồi bấm, mở lại bài thì bắt đầu từ đầu, và hai bài kiểm tra cùng trang cùng chấm một lần bấm.

## What Changes
- Bản đồ 88 phím phía trên đàn: khoảng đang hiện, phím cần bấm, phím vừa bấm, chỉ dẫn vị trí; bật/tắt được.
- Thêm bài "C D E" và bài "Đọc khuông nhạc rồi bấm đàn"; thêm bài kiểm tra theo chữ cái và đổi tên nốt.
- Mỗi lúc chỉ một bài kiểm tra hoạt động.
- Nhớ bài, bước, bài kiểm tra và câu đang làm.

## Capabilities
### New Capabilities

### Modified Capabilities
- `curriculum-drills`: loại bài kiểm tra mới, một bài một lúc, học tiếp.
- `notation-visualization`: bản đồ 88 phím.

## Impact
`lib/music/locate.ts`, `piano/key-map.tsx`, `piano-dock.tsx`, `curriculum.ts`, `note-drill.tsx`, `lesson-view.tsx`, `store/progress.ts`, `store/settings.ts`, `recommend.ts`, trang chủ, trang Học.

## Bổ sung
- Theme "Năm mới"; chọn theme bằng thẻ xem trước; Cài đặt chia tab ở cột bên (`event-themes`, `settings-data`; `events.ts`, `use-event.ts`, `globals.css`, `settings-panel.tsx`, `theme-picker.tsx`).
