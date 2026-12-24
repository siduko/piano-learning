## ADDED Requirements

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
