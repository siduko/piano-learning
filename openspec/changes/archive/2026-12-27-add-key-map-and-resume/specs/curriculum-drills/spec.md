## MODIFIED Requirements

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

## ADDED Requirements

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
