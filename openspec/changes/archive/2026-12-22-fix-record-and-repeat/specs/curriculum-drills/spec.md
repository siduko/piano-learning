## REMOVED Requirements

### Requirement: Hoàn thành bài
**Reason**: Cho phép lượt tập một phần hoàn thành bài; được thay bằng "Điều kiện hoàn thành bài".
**Migration**: Không cần; kỷ lục đã lưu giữ nguyên.

## ADDED Requirements

### Requirement: Điều kiện hoàn thành bài
Một bài SHALL được coi là hoàn thành khi mọi bài nhạc đạt kỷ lục ≥ 70 và mọi bài kiểm tra ≥ 80, hoặc người học đánh dấu thủ công.

#### Scenario: Kỷ lục từ lượt trọn bài
- **WHEN** đạt ≥ 70 ở một lượt wait hoặc play trọn bài
- **THEN** bài nhạc đó được tính là đạt

#### Scenario: Lượt một phần
- **WHEN** đạt ≥ 70 khi chỉ tập một tay hoặc một đoạn lặp
- **THEN** bài nhạc chưa được tính là đạt
