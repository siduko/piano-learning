# focus-mode Specification

## Purpose
Ẩn giao diện để chỉ còn bản nhạc và phím. Mã nguồn: src/lib/store/focus.ts, src/components/piano, src/app/globals.css.
## Requirements
### Requirement: Chế độ tập trung
Mọi màn có đàn (tập, Studio, trò chơi, bài học, bài nốt, trang chủ) SHALL có nút vào chế độ tập trung, ẩn menu, tiêu đề và điều khiển. Người học SHALL chọn được "bản nhạc + phím" hoặc "chỉ phím".

#### Scenario: Bản nhạc và phím
- **WHEN** vào chế độ tập trung
- **THEN** chỉ còn phần bản nhạc (hoặc sân chơi), bàn phím và cụm nút nhỏ

#### Scenario: Thoát
- **WHEN** bấm nút thoát, phím Esc hoặc rời trang
- **THEN** giao diện trở lại như cũ, lượt đang tập không bị dừng

#### Scenario: Điều khiển lượt tập
- **WHEN** đang tập trung ở màn luyện
- **THEN** vẫn bắt đầu và dừng lượt được

