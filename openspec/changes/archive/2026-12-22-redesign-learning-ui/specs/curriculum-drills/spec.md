## ADDED Requirements
### Requirement: Bài học từng bước
Trang bài học SHALL hiển thị mỗi khái niệm thành một bước riêng và bước cuối là phần thực hành. Khái niệm có hình minh hoạ SHALL kèm thử thách trên phím với phản hồi ngay. Thử thách SHALL bỏ qua được và không ảnh hưởng điều kiện hoàn thành bài.

#### Scenario: Trả lời đúng
- **WHEN** bấm đủ các phím được yêu cầu
- **THEN** bước báo đã đúng và có nút sang bước tiếp

#### Scenario: Gợi ý
- **WHEN** bấm sai 2 lần
- **THEN** phím cần bấm sáng lên

#### Scenario: Quay lại từ màn luyện
- **WHEN** mở /learn/<id>/#thuc-hanh
- **THEN** hiện ngay bước thực hành
