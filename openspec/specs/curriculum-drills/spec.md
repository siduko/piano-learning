# curriculum-drills Specification

## Purpose
Lộ trình 6 cấp gồm bài học trực quan, bài nhạc thực hành và bài kiểm tra nhận biết. Mã nguồn: src/lib/curriculum.ts, src/components/lesson, lesson-visual.tsx, note-drill.tsx.
## Requirements
### Requirement: Lộ trình
Hệ thống SHALL trình bày các bài học theo 6 cấp, không khoá thứ tự, mỗi bài có mục tiêu, khái niệm kèm hình minh hoạ và bài tập.

#### Scenario: Trang bài học tĩnh
- **WHEN** build
- **THEN** mỗi bài có một route /learn/<id>/

### Requirement: Bài kiểm tra
Hệ thống SHALL có bốn loại: đọc nốt trên khuông, tìm phím theo tên, quãng, hợp âm ba; điểm là tỉ lệ câu đúng ngay lần đầu.

#### Scenario: Sai hai lần
- **WHEN** một câu bị bấm sai 2 lần
- **THEN** phím đúng sáng lên

#### Scenario: Hợp âm
- **WHEN** đang giữ đủ ba lớp cao độ
- **THEN** câu được tính xong

#### Scenario: Ghi kết quả
- **WHEN** hết số câu
- **THEN** lưu lượt luyện với khoá `drill:<id>`

### Requirement: Điều kiện hoàn thành bài
Một bài SHALL được coi là hoàn thành khi mọi bài nhạc đạt kỷ lục ≥ 70 và mọi bài kiểm tra ≥ 80, hoặc người học đánh dấu thủ công.

#### Scenario: Kỷ lục từ lượt trọn bài
- **WHEN** đạt ≥ 70 ở một lượt wait hoặc play trọn bài
- **THEN** bài nhạc đó được tính là đạt

#### Scenario: Lượt một phần
- **WHEN** đạt ≥ 70 khi chỉ tập một tay hoặc một đoạn lặp
- **THEN** bài nhạc chưa được tính là đạt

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
