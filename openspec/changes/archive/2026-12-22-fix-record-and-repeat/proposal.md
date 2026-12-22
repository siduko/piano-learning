# Sửa lỗi kỷ lục tính từ lượt tập một phần và lỗi lặp không huỷ được

## Why
- Lượt tập một ô nhịp hoặc một tay vẫn ghi kỷ lục cho cả bài, nên có thể "hoàn thành" bài học mà chưa chơi hết bài.
- Khi bật Lặp, lượt kế được hẹn sau khoảng 400ms và không bị huỷ: rời trang hoặc tắt Lặp trong lúc đó thì bài vẫn tự chạy lại.

## What Changes
- Lượt tập một phần (số nốt cần chơi ít hơn cả bài) không cập nhật kỷ lục, số lượt, sao, tốc độ tốt nhất; vẫn vào lịch sử và thời gian luyện.
- Báo cáo của lượt tập một phần ghi rõ không tính kỷ lục, không hiện "Đã hoàn thành bài này".
- Dừng, đổi cấu hình hoặc rời trang đều huỷ lượt lặp đang chờ.

## Capabilities

### New Capabilities

### Modified Capabilities
- `progress-recommendations`: cách ghi lượt luyện một phần.
- `curriculum-drills`: chỉ lượt chơi trọn bài mới hoàn thành bài học.
- `practice-modes`: huỷ lượt lặp đang chờ.

## Impact
`practice-engine.ts`, `store/progress.ts`, `practice-view.tsx`, `report-dialog.tsx`, test mới. Kỷ lục đã lưu trước đây không được sửa lại (không biết lượt nào là một phần).
