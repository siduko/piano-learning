## ADDED Requirements

### Requirement: Thu phóng bàn phím
Người học SHALL chọn được mức hiện phím: tự động, vừa bài, đủ 88 phím, hoặc 1 đến 4 quãng tám, và lướt được sang hai bên. Thác nốt và hiệu ứng SHALL thẳng cột với phím ở mọi mức.

#### Scenario: Màn nhỏ
- **WHEN** ở mức tự động mà phím trắng sẽ hẹp hơn 28px
- **THEN** chỉ hiện một khoảng phím đủ rộng

#### Scenario: Nốt ngoài khoảng
- **WHEN** nốt cần bấm nằm ngoài khoảng đang hiện
- **THEN** bàn phím tự lướt tới nốt đó
