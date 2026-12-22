# achievements Specification

## Purpose
Bản đồ lộ trình, huy hiệu và mục tiêu ngày. Mã nguồn: src/lib/achievements.ts, src/components/learn.
## Requirements
### Requirement: Bản đồ lộ trình
Trang lộ trình SHALL có bản đồ các bài: đã xong, đang mở (bài trước đã xong), chưa mở. Bài chưa mở SHALL vẫn bấm vào được.

#### Scenario: Xong một bài
- **WHEN** hoàn thành bài
- **THEN** bài kế chuyển sang đang mở

### Requirement: Huy hiệu
Hệ thống SHALL tính huy hiệu từ tiến độ, chuỗi ngày, thời gian luyện và điểm trò chơi.

#### Scenario: Chuỗi ngày
- **WHEN** luyện 3 ngày liền
- **THEN** mở huy hiệu chuỗi 3 ngày

### Requirement: Mục tiêu ngày
Người học SHALL đặt được số phút mỗi ngày (mặc định 15) và thấy vòng tiến độ ở trang chủ và lộ trình.

#### Scenario: Đạt mục tiêu
- **WHEN** số phút hôm nay đạt mục tiêu
- **THEN** vòng đầy và ghi đã đạt

