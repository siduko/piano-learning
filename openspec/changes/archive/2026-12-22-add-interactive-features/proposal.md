# Thêm hiệu ứng, phân tích trực quan, trò chơi và bản đồ kỹ năng

## Why
Phản hồi khi tập còn ít (nốt chỉ đổi màu), người học khó thấy mình yếu ở đâu, và ngoài tập bài chưa có gì để chơi cho vui mà vẫn tiến bộ.

## What Changes
- Hiệu ứng khi đánh đúng, combo và đánh giá tức thì, màn kết quả có hoạt ảnh và pháo giấy khi phá kỷ lục; tắt được.
- Bản đồ nhiệt ô nhịp tích luỹ, biểu đồ lệch nhịp và lực phím, đua với "bóng ma" của lượt tốt nhất.
- Mục Trò chơi: bắn nốt (đọc nốt), luyện tai, chơi tự do (tên hợp âm, sóng màu, ghi và phát lại).
- Bản đồ lộ trình mở dần (chỉ về hình ảnh, vẫn không khoá thứ tự), huy hiệu, mục tiêu phút mỗi ngày.

## Capabilities

### New Capabilities
- `practice-effects`: phản hồi hình ảnh khi luyện.
- `practice-insights`: bản đồ nhiệt, biểu đồ, bóng ma.
- `mini-games`: ba trò chơi.
- `achievements`: bản đồ kỹ năng, huy hiệu, mục tiêu ngày.

### Modified Capabilities

## Impact
`practice-engine.ts`, màn luyện, hộp kết quả, store mới `insights`, trang `/games`, `/learn`, trang chủ, cài đặt (sao lưu gồm cả dữ liệu mới). Không thêm thư viện, không thêm tiếng khi đánh đàn thật.
