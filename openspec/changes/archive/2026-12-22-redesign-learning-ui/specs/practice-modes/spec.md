## ADDED Requirements
### Requirement: Dải ô nhịp
Màn luyện SHALL có dải ô nhịp: bấm để chọn hoặc bỏ đoạn lặp, không bấm được khi đang chạy. Ô bị sai trong lượt gần nhất SHALL được đánh dấu cả bằng màu lẫn ký hiệu.

#### Scenario: Bấm sai khi học từng nốt
- **WHEN** bấm sai một phím
- **THEN** ô đang chơi được đánh dấu

#### Scenario: Sau lượt chấm điểm
- **WHEN** đóng hộp kết quả
- **THEN** các ô dưới 85 điểm vẫn được đánh dấu cho đến lượt sau
