## ADDED Requirements
### Requirement: Trang chủ tương tác
Trang chủ SHALL có bàn phím gõ được, khuông nhạc hiện nốt vừa bấm, và lộ trình dạng dãy phím phân biệt bài đã xong, bài tiếp theo, bài chưa học.

#### Scenario: Gõ phím
- **WHEN** bấm một phím từ bất kỳ nguồn nhập nào
- **THEN** khuông nhạc và tên nốt đổi theo

### Requirement: Ôn trước khi quên
Trang chủ SHALL liệt kê tối đa 3 bài đã chơi, chưa đạt 100 và chưa chơi hôm nay, ưu tiên bài lâu chưa chơi và điểm thấp.

#### Scenario: Chưa có gì để ôn
- **WHEN** không bài nào thoả điều kiện
- **THEN** không hiển thị mục này
