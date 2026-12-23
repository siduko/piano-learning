## Why

Điều hướng đang có 7 mục ngang hàng nên rối, giao diện giống trang web hơn là ứng dụng. Người học cũng không biết mình đang chạy bản nào (service worker trả cache trước), không đổi được không khí theo mùa lễ, và đoạn đàn ở "Chơi tự do" mất khi rời trang.

## What Changes

- Gộp menu còn 5 mục trong sidebar: Trang chủ, Học, Thư viện, Studio, Trò chơi. "Đọc nhạc" vào trong Học.
- Tiến độ, Cài đặt, Kết nối đàn mở dạng cửa sổ (window) đè lên trang đang xem; route cũ vẫn dùng được.
- Thêm kiểm tra phiên bản mới, cập nhật ngay (xoá cache) và bắt buộc cập nhật khi bản đang chạy quá cũ.
- Thêm theme sự kiện (icon, viền, hiệu ứng): đợt này Cơ bản và Noel. Phát hành theme mới thì chuyển người dùng sang một lần, đổi lại được.
- **BREAKING**: thay "Chơi tự do" bằng "Studio sáng tác" (`/studio`): gõ nốt hoặc ghi theo nhịp ra bản nhạc, lưu vào thư viện, mở lại để sửa.

## Capabilities

### New Capabilities
- `app-shell`: sidebar, thanh đáy, cửa sổ ứng dụng
- `app-updates`: phiên bản, kiểm tra và ép cập nhật
- `event-themes`: theme theo sự kiện
- `composition-studio`: soạn nhạc và lưu thư viện

### Modified Capabilities
- `mini-games`: bỏ "Chơi tự do", còn hai trò chơi
- `static-offline-app`: cách điều hướng theo màn hình
- `settings-data`: lưu thêm lựa chọn theme sự kiện

## Impact

`src/components/app-shell.tsx`, trang `progress`/`settings`/`games`/`library`, `globals.css`, `fx-canvas`/`confetti`, `public/sw.js`, script build (sinh `version.json`), `Piece.source`. Không thêm thư viện ngoài.
