## MODIFIED Requirements

### Requirement: Hiệu ứng khi đánh
Khi bấm đúng trong phiên luyện, màn luyện SHALL hiện tia sáng tại phím theo màu tay và cột sáng khi giữ phím. Combo và nhận xét (Hoàn hảo, Tốt, Sớm, Muộn, Trượt, Sai phím) SHALL nằm ở góc sân khấu dưới dạng thanh năng lượng, không che giữa bản nhạc; nhận xét SHALL bay lên và biến mất trong khoảng một giây. Hiệu ứng SHALL chỉ là hình ảnh.

#### Scenario: Combo
- **WHEN** đánh đúng liên tiếp
- **THEN** combo tăng và thanh năng lượng dâng; sót hoặc thừa nốt thì về 0

#### Scenario: Ngừng đánh
- **WHEN** hơn một giây không có nốt mới
- **THEN** không còn chữ nhận xét trên màn hình
