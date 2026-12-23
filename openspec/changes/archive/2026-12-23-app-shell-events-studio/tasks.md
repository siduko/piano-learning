## 1. Khung ứng dụng
- [x] 1.1 Sidebar 5 mục (thu gọn được), thanh đáy, đưa Đọc nhạc vào trang Học
- [x] 1.2 `AppWindow` (kéo, phóng to, toàn màn hình khi hẹp)
- [x] 1.3 Tách nội dung Tiến độ, Cài đặt; mở bằng cửa sổ, giữ route cũ

## 2. Cập nhật
- [x] 2.1 So sánh phiên bản (hàm thuần + test)
- [x] 2.2 Script sinh `version.json`, SW không cache file này, tăng `CACHE`
- [x] 2.3 Popup có bản mới, popup bắt buộc, mục Phiên bản trong Cài đặt

## 3. Theme sự kiện
- [x] 3.1 `lib/events.ts`: danh sách theme và chuyển sang theme mới khi phát hành (test)
- [x] 3.2 Cài đặt `eventTheme`, `data-event`, viền, icon
- [x] 3.3 Hạt rơi và màu pháo giấy theo theme

## 4. Studio
- [x] 4.1 `lib/studio`: gõ nốt, hoàn tác, lượng tử hoá (test trước)
- [x] 4.2 Trang `/studio`: hai chế độ, khuông nhạc, nghe lại, bản nháp, sóng màu và tên hợp âm
- [x] 4.3 Lưu và mở lại từ thư viện (`source: "studio"`)
- [x] 4.4 Bỏ Chơi tự do, chuyển hướng `/games/free`

## 5. Kiểm tra
- [x] 5.1 Cập nhật README/CLAUDE.md nếu kiến trúc đổi
- [x] 5.2 Chạy `pnpm verify`; kiểm tra trên trình duyệt (sáng, tối, màn hẹp)
