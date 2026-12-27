# event-themes Specification

## Purpose
Trang trí theo sự kiện, phát hành theo đợt. Mã nguồn: src/lib/events.ts, src/components/events, src/app/globals.css.
## Requirements
### Requirement: Chọn theme sự kiện
Người dùng SHALL chọn được Cơ bản hoặc bất kỳ theme sự kiện nào đã phát hành (Noel, Năm mới), qua các thẻ xem trước tên, biểu tượng và màu. Mặc định là theme phát hành mới nhất.

#### Scenario: Người dùng mới
- **WHEN** chưa từng chọn
- **THEN** dùng theme Năm mới

#### Scenario: Chọn lại theme cũ
- **WHEN** đang dùng Năm mới và chọn Noel
- **THEN** dùng Noel, giữ nguyên sau khi tải lại

### Requirement: Chuyển sang theme mới khi phát hành
Khi bản phát hành có theme mới, ứng dụng SHALL chuyển mọi người dùng sang theme đó đúng một lần; sau đó lựa chọn của người dùng SHALL được giữ, kể cả qua các bản phát hành không thêm theme.

#### Scenario: Đổi về
- **WHEN** đã được chuyển sang Noel, chọn Cơ bản rồi tải lại
- **THEN** vẫn là Cơ bản

#### Scenario: Đợt phát hành sau
- **WHEN** bản mới thêm một theme và người dùng đang chọn Cơ bản
- **THEN** chuyển sang theme mới, vẫn đổi về được

### Requirement: Phạm vi trang trí
Theme sự kiện SHALL đổi icon điều hướng, viền cửa sổ và thẻ, hiệu ứng rơi và màu pháo giấy; SHALL NOT đổi màu tay trái/phải hay cách chấm điểm, và SHALL dùng được cả sáng lẫn tối.

#### Scenario: Tắt hiệu ứng
- **WHEN** hiệu ứng đang tắt
- **THEN** không có hạt rơi, icon và viền giữ nguyên

#### Scenario: Đang luyện
- **WHEN** ở /practice
- **THEN** không có hạt rơi

