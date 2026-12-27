## ADDED Requirements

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
