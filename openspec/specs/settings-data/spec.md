# settings-data Specification

## Purpose
Cài đặt của người học và sao lưu, khôi phục dữ liệu cục bộ. Mã nguồn: src/lib/store/settings.ts, src/app/settings/page.tsx.
## Requirements
### Requirement: Cài đặt được lưu
Hệ thống SHALL lưu giao diện, theme sự kiện, âm lượng, chế độ phát tiếng, nhãn phím, phạm vi bàn phím, bù độ trễ (-150..250ms), cổng MIDI OUT và nguồn danh mục vào localStorage.

#### Scenario: Tải lại trang
- **WHEN** mở lại ứng dụng
- **THEN** cài đặt giữ nguyên

### Requirement: Sao lưu và khôi phục
Hệ thống SHALL xuất tiến độ và cài đặt ra một file JSON và nạp lại được; bản sao lưu SHALL NOT bao gồm bản nhạc đã nhập.

#### Scenario: File không phải JSON
- **WHEN** khôi phục
- **THEN** báo file không hợp lệ

#### Scenario: Xoá tiến độ
- **WHEN** người dùng xác nhận
- **THEN** tiến độ bị xoá, cài đặt và bản nhạc giữ nguyên

### Requirement: Giữ màn hình sáng
Hệ thống SHALL có cài đặt giữ màn hình sáng, mặc định bật. Khi bật và ứng dụng đang hiển thị, hệ thống SHALL yêu cầu khoá thức màn hình (Screen Wake Lock) và xin lại khi người dùng quay lại ứng dụng.

#### Scenario: Không chạm màn hình
- **WHEN** cài đặt đang bật và người học chỉ chơi trên đàn
- **THEN** màn hình không tự tắt

#### Scenario: Quay lại ứng dụng
- **WHEN** chuyển sang ứng dụng khác rồi quay lại
- **THEN** khoá thức được xin lại

#### Scenario: Tắt cài đặt
- **WHEN** người dùng tắt cài đặt
- **THEN** khoá thức được nhả

#### Scenario: Trình duyệt không hỗ trợ
- **WHEN** không có `navigator.wakeLock`
- **THEN** công tắc bị khoá và có dòng giải thích

### Requirement: Cài đặt chia nhóm
Trang Cài đặt SHALL chia thành các tab: Kết nối đàn, Âm thanh, Hiển thị, Theme, Luyện tập, Dữ liệu; tab nằm ở cột bên, màn hẹp thì thành hàng ngang.

#### Scenario: Chuyển nhóm
- **WHEN** chọn một tab
- **THEN** chỉ hiện cài đặt của nhóm đó

