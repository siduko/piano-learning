## MODIFIED Requirements

### Requirement: Chọn theme sự kiện
Người dùng SHALL chọn được Cơ bản hoặc bất kỳ theme sự kiện nào đã phát hành (Noel, Năm mới), qua các thẻ xem trước tên, biểu tượng và màu. Mặc định là theme phát hành mới nhất.

#### Scenario: Người dùng mới
- **WHEN** chưa từng chọn
- **THEN** dùng theme Năm mới

#### Scenario: Chọn lại theme cũ
- **WHEN** đang dùng Năm mới và chọn Noel
- **THEN** dùng Noel, giữ nguyên sau khi tải lại
