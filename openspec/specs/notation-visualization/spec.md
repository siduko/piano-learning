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

### Requirement: Thu phóng bàn phím
Người học SHALL chọn được mức hiện phím: tự động, vừa bài, đủ 88 phím, hoặc 1 đến 4 quãng tám, và lướt được sang hai bên. Thác nốt và hiệu ứng SHALL thẳng cột với phím ở mọi mức.

#### Scenario: Màn nhỏ
- **WHEN** ở mức tự động mà phím trắng sẽ hẹp hơn 28px
- **THEN** chỉ hiện một khoảng phím đủ rộng

#### Scenario: Nốt ngoài khoảng
- **WHEN** nốt cần bấm nằm ngoài khoảng đang hiện
- **THEN** bàn phím tự lướt tới nốt đó

### Requirement: Bản đồ 88 phím
Mọi màn có đàn SHALL hiện được dải 88 phím đánh dấu khoảng đang hiện, phím cần bấm, phím đang bấm và Đô giữa, kèm chỉ dẫn vị trí bằng lời. Người học SHALL tắt được.

#### Scenario: Có phím cần bấm
- **WHEN** một phím được gợi ý
- **THEN** bản đồ đánh dấu phím đó và mô tả vị trí theo nhóm phím đen và quãng tám

#### Scenario: Bấm lệch
- **WHEN** vừa bấm một phím khác phím cần bấm
- **THEN** chỉ dẫn nói phải sang trái hay phải bao nhiêu phím

#### Scenario: Đang đố tên nốt
- **WHEN** bàn phím không ghi tên nốt
- **THEN** bản đồ cũng không ghi tên và không mô tả bằng lời

