# notation-visualization Specification

## Purpose
Hiển thị trực quan bản nhạc: khuông nhạc có con trỏ, thác nốt và bàn phím gợi ý phím, ngón tay. Mã nguồn: src/lib/notation, src/components/sheet-music.tsx, falling-notes.tsx, piano-keyboard.tsx.

## Requirements

### Requirement: Khuông nhạc
Hệ thống SHALL vẽ khuông bằng VexFlow với hoá biểu, số chỉ nhịp, dấu lặng, dấu luyến trong ô nhịp, tự chọn khuông đôi, khoá Sol hoặc khoá Fa theo các tay có nốt.

#### Scenario: Bài hai tay
- **WHEN** có nốt cả tay phải và trái
- **THEN** vẽ khuông đôi

#### Scenario: Giới hạn đã biết
- **WHEN** nốt ngân qua vạch nhịp hoặc đè lên nốt kế cùng tay
- **THEN** trường độ hiển thị bị cắt tại nốt kế hoặc vạch nhịp

#### Scenario: Lưới trường độ
- **WHEN** dựng ô nhịp
- **THEN** trường độ được làm tròn theo móc kép, không hỗ trợ chùm ba

### Requirement: Con trỏ và cuộn
Trong khi chạy, hệ thống SHALL di chuyển con trỏ theo phách và cuộn tới dòng nhạc đang chơi.

#### Scenario: Sang dòng mới
- **WHEN** con trỏ xuống dòng kế
- **THEN** khung nhạc cuộn mượt tới dòng đó

### Requirement: Thác nốt và bàn phím
Hệ thống SHALL hiển thị nốt rơi thẳng cột với phím, tô màu theo tay, sáng phím cần bấm kèm số ngón (nếu bài có và `showFingers` bật).

#### Scenario: Chọn khung nhìn
- **WHEN** màn hình từ md trở lên
- **THEN** chọn được cả hai, chỉ bản nhạc hoặc chỉ thác nốt

#### Scenario: Phạm vi tự động
- **WHEN** `keyboardRange` là auto
- **THEN** bàn phím ôm sát bản nhạc, tối thiểu 3 quãng tám

### Requirement: Màu theo tay
Thác nốt và bàn phím SHALL dùng xanh dương cho tay phải và cam cho tay trái.

#### Scenario: Bài hai tay
- **WHEN** có nốt cả hai tay
- **THEN** hai tay phân biệt được bằng xanh và cam
