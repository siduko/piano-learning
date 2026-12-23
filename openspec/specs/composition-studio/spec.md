# composition-studio Specification

## Purpose
Soạn nhạc bằng cách gõ nốt hoặc đàn theo nhịp rồi lưu vào thư viện. Mã nguồn: src/app/studio, src/components/studio, src/lib/studio.
## Requirements
### Requirement: Gõ nốt thành bản nhạc
Ở chế độ Gõ nốt, mỗi phím (đàn, bàn phím máy tính, phím màn hình) SHALL thêm một nốt với trường độ đang chọn vào bản nhạc; các phím giữ cùng lúc thành một hợp âm. Người dùng SHALL thêm được dấu lặng, xoá nốt cuối và xoá hết.

#### Scenario: Ba nốt đen
- **WHEN** chọn nốt đen rồi gõ Đô, Rê, Mi
- **THEN** khuông nhạc hiện ba nốt đen nối tiếp

#### Scenario: Hợp âm
- **WHEN** giữ Đô, Mi, Sol rồi nhả
- **THEN** ba nốt nằm cùng một phách

### Requirement: Ghi theo nhịp
Ở chế độ Ghi, hệ thống SHALL đếm vào theo tempo, ghi nốt và lượng tử hoá theo lưới đã chọn (1/8 hoặc 1/16).

#### Scenario: Đàn hơi lệch
- **WHEN** nốt đến trễ ít hơn nửa ô lưới
- **THEN** nốt nằm đúng vạch lưới

### Requirement: Nghe lại và lưu thư viện
Người dùng SHALL đặt tên, tempo, số chỉ nhịp, hoá biểu, nghe lại, và lưu bản nhạc vào thư viện; bản đã lưu SHALL luyện được và mở lại trong Studio để sửa.

#### Scenario: Lưu rồi sửa
- **WHEN** lưu, mở lại từ thư viện, thêm nốt và lưu
- **THEN** cập nhật đúng bản đó, không tạo bản trùng

#### Scenario: Bản rỗng
- **WHEN** chưa có nốt nào
- **THEN** nút lưu bị khoá

#### Scenario: Rời trang khi chưa lưu
- **WHEN** quay lại Studio
- **THEN** bản nháp vẫn còn

