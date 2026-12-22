## Context
`PracticeEngine.notes` đã là danh sách nốt sau khi lọc tay và đoạn lặp.

## Decisions
- `partial = engine.notes.length < piece.notes.length`, tính trong engine lúc kết thúc. Chọn "Tay phải" trên bài chỉ có tay phải, hay đoạn lặp phủ cả bài, vẫn là trọn bài.
- Lượt một phần không tạo hay sửa `pieces[id]` (không chỉ bỏ qua `best`), để không xuất hiện kỷ lục 0%.
- Engine giữ id của hẹn giờ lặp và huỷ trong `stop()` và `configure()`.

## Non-Goals
Điểm theo kỹ năng và biểu đồ vẫn tính mọi lượt. Không sửa dữ liệu đã lưu. Trùng id danh mục không thuộc change này.
