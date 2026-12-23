# static-offline-app Specification

## Purpose
Ứng dụng tiếng Việt chạy hoàn toàn phía trình duyệt, xuất tĩnh cho GitHub Pages và dùng được offline. Mã nguồn: next.config.ts, src/lib/base-path.ts, public/sw.js, src/components/app-shell.tsx.
## Requirements
### Requirement: Không có phía máy chủ
Hệ thống SHALL build thành file tĩnh (`output: export`) và lưu mọi dữ liệu người dùng trong trình duyệt.

#### Scenario: Đường dẫn con
- **WHEN** đặt NEXT_PUBLIC_BASE_PATH khi build
- **THEN** trang, tài nguyên, manifest, service worker và danh mục dùng đúng tiền tố

### Requirement: Offline
Ở bản production, hệ thống SHALL đăng ký service worker lưu cache tài nguyên cùng origin.

#### Scenario: Tài nguyên đã cache
- **WHEN** yêu cầu ngoài /library/
- **THEN** trả bản cache và cập nhật nền, nên bản mới hiện ở lần tải sau

#### Scenario: Danh mục
- **WHEN** yêu cầu dưới /library/
- **THEN** ưu tiên mạng, mất mạng thì dùng cache

### Requirement: Giao diện thích ứng
Hệ thống SHALL dùng được trên điện thoại, tablet và máy tính, giao diện tiếng Việt, sáng hoặc tối.

#### Scenario: Màn hình hẹp
- **WHEN** dưới breakpoint lg
- **THEN** sidebar đổi thành thanh đáy năm mục, cửa sổ mở toàn màn hình

#### Scenario: Đang luyện
- **WHEN** route /practice
- **THEN** ẩn điều hướng để dành chỗ cho bản nhạc

