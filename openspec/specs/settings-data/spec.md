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

