## Quyết định

- Tập trung: đánh dấu DOM (`data-focus-root/-sheet/-hide`) và CSS phủ toàn màn hình; logic trang vẫn chạy nguyên, không dựng lại cây React. Kèm Fullscreen API nếu trình duyệt có.
- Thu phóng: đổi khoảng `lo..hi` đang hiện (hàm thuần), nên bàn phím, thác nốt và hiệu ứng luôn thẳng cột.
- Tiếng đàn: vẫn tổng hợp bằng Web Audio (không tải sample). Chuyển giọng, quãng tám, độ nhạy chỉ đổi âm phát ra, không đổi nốt đem chấm.
- P-45 tự phát tiếng của nó; tiếng trong ứng dụng chỉ nghe được từ đàn thật khi bật "phát cả nốt từ đàn".
