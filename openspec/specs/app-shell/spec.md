# app-shell Specification

## Purpose
Khung giao diện kiểu ứng dụng: menu và cửa sổ. Mã nguồn: src/components/app-shell.tsx, src/components/app, src/components/panels.
## Requirements
### Requirement: Menu gọn
Điều hướng chính SHALL có đúng năm mục: Trang chủ, Học, Thư viện, Studio, Trò chơi. Đọc nhạc SHALL vào được từ Học.

#### Scenario: Màn rộng
- **WHEN** từ breakpoint lg trở lên
- **THEN** năm mục nằm trong sidebar bên trái, thu gọn được thành chỉ icon

#### Scenario: Đang ở Đọc nhạc
- **WHEN** mở /reading
- **THEN** mục Học được đánh dấu

### Requirement: Cửa sổ ứng dụng
Tiến độ, Cài đặt và Kết nối đàn SHALL mở thành cửa sổ đè lên trang hiện tại, đóng bằng nút hoặc Esc; trên màn rộng kéo và phóng to được.

#### Scenario: Mở cài đặt giữa chừng
- **WHEN** mở Cài đặt khi đang ở Thư viện rồi đóng
- **THEN** vẫn ở Thư viện, trạng thái trang giữ nguyên

#### Scenario: Liên kết cũ
- **WHEN** mở thẳng /settings hoặc /progress
- **THEN** nội dung hiện như một trang

