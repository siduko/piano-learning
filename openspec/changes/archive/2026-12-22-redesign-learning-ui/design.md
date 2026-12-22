## Context
Bản thiết kế: https://claude.ai/artifact/34E4tUW8QACaEUGtf2t3V6. App là static export.

## Goals / Non-Goals
**Goals:** đưa ba màn hình đã duyệt vào app, các trang còn lại dùng chung theme.
**Non-Goals:** vẽ lại bố cục thư viện, đọc nhạc, tiến độ, cài đặt; đổi cách chấm điểm.

## Decisions
- Logic thử thách là hàm thuần (`lib/lesson/task.ts`) để test được. Thử thách suy ra từ hình minh hoạ sẵn có; chỉ bài "keys" khai báo riêng trong `curriculum.ts`.
- Thử thách không chặn: bỏ qua được, không tính vào điều kiện hoàn thành.
- Quay lại từ màn luyện mở thẳng bước thực hành qua hash `#thuc-hanh` (đọc bằng `useSyncExternalStore`).
- Ô bị sai ở chế độ học từng nốt suy ra trong component từ sự kiện `extra`, không sửa engine.
- Hàng ôn tập (`lib/review.ts`) chỉ đọc `pieces` đã lưu: chưa đạt 100 và không chơi hôm nay, xếp theo số ngày nhân mức còn thiếu.

## Risks / Trade-offs
- Đổi token màu ảnh hưởng mọi trang → kiểm tra bằng trình duyệt ở cả sáng và tối.
