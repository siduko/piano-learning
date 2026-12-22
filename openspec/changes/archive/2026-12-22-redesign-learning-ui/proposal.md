## Why
Giao diện hiện tại giống mẫu dựng sẵn (banner gradient, hàng thẻ số liệu) và bài học là trang chữ dài, người học đọc chứ không làm. Thiết kế đã được duyệt trên Claude Design chuyển trọng tâm sang thao tác trên phím.

## What Changes
- Phong cách "bản phổ in": nền giấy, mực đen, màu chỉ để phân tay (phải xanh, trái cam); chữ Bricolage Grotesque + Be Vietnam Pro; điều hướng trên đầu trang thay cho thanh bên.
- Trang chủ: bàn phím gõ được kèm khuông nhạc hiện đúng nốt, lộ trình 22 bài dạng dãy phím, danh sách "Ôn trước khi quên".
- Bài học: mỗi khái niệm là một bước có thử thách trên phím, phản hồi ngay, gợi ý sau khi sai; bước cuối là bài tập như cũ.
- Luyện tập: dải ô nhịp để chọn đoạn lặp, tô ô bị sai.

## Capabilities
### New Capabilities
Không có.
### Modified Capabilities
- `curriculum-drills`: bài học từng bước với thử thách trên phím.
- `progress-recommendations`: trang chủ tương tác và hàng ôn tập.
- `practice-modes`: dải ô nhịp.
- `notation-visualization`: màu theo tay.

## Impact
`globals.css`, `app-shell`, `app/page.tsx`, `lesson-view`, `practice-view`, `falling-notes`, thêm `lib/lesson/task.ts` và `lib/review.ts`. Không đổi dữ liệu đã lưu, không thêm thư viện.
