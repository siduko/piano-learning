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
Hệ thống SHALL có sáu loại: đọc nốt trên khuông, tìm phím theo tên, tìm phím theo chữ cái, đổi giữa Đô Rê Mi và C D E, quãng, hợp âm ba; điểm là tỉ lệ câu đúng ngay lần đầu.

#### Scenario: Sai hai lần
- **WHEN** một câu bị bấm sai 2 lần
- **THEN** phím hoặc đáp án đúng sáng lên

#### Scenario: Hợp âm
- **WHEN** đang giữ đủ ba lớp cao độ
- **THEN** câu được tính xong

#### Scenario: Ghi kết quả
- **WHEN** hết số câu
- **THEN** lưu lượt luyện với khoá `drill:<id>`

#### Scenario: Tìm phím theo chữ cái
- **WHEN** đang làm bài theo chữ cái
- **THEN** phím trên màn hình không ghi tên nốt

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

### Requirement: Mỗi lúc một bài kiểm tra
Bước thực hành SHALL chỉ mở một bài kiểm tra; các bài còn lại chọn bằng nút.

#### Scenario: Bài học có nhiều bài kiểm tra
- **WHEN** bấm một phím
- **THEN** chỉ bài đang mở nhận và chấm phím đó

### Requirement: Học tiếp
Hệ thống SHALL nhớ bài mở gần nhất, bước của từng bài, bài kiểm tra đang chọn và câu đang làm dở.

#### Scenario: Mở lại bài
- **WHEN** rời bài rồi mở lại
- **THEN** hiện đúng bước đã dừng và bài kiểm tra làm tiếp từ câu đang dở

#### Scenario: Trang chủ
- **WHEN** bài mở gần nhất chưa hoàn thành
- **THEN** trang chủ đề xuất học tiếp bài đó

