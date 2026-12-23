# app-updates Specification

## Purpose
Phiên bản, kiểm tra và ép cập nhật. Mã nguồn: src/lib/version.ts, src/lib/store/updates.ts, scripts/write-version.mjs, public/sw.js.
## Requirements
### Requirement: Kiểm tra cập nhật
Ứng dụng SHALL hiện phiên bản đang chạy và so với version.json trên máy chủ (không qua cache) khi mở, khi quay lại tab và khi người dùng bấm kiểm tra.

#### Scenario: Có bản mới
- **WHEN** build trên máy chủ khác build đang chạy
- **THEN** hiện popup mời cập nhật, có thể để sau

#### Scenario: Mất mạng
- **WHEN** bấm kiểm tra mà không tải được
- **THEN** báo không kiểm tra được, ứng dụng chạy tiếp

### Requirement: Cập nhật ép
Người dùng SHALL bấm được "Cập nhật ngay" để xoá cache và tải lại, không mất tiến độ, cài đặt hay bản nhạc.

#### Scenario: Cập nhật ngay
- **WHEN** xác nhận khi đang có mạng
- **THEN** cache và service worker bị xoá, trang tải lại

### Requirement: Bắt buộc cập nhật
Khi phiên bản đang chạy thấp hơn minVersion trên máy chủ, ứng dụng SHALL chặn bằng popup không đóng được, chỉ có nút cập nhật.

#### Scenario: Bản quá cũ
- **WHEN** đang chạy 0.4.0 và minVersion là 0.5.0
- **THEN** không dùng tiếp được cho đến khi cập nhật

