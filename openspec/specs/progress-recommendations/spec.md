# progress-recommendations Specification

## Purpose
Lưu tiến độ luyện tập trong trình duyệt, hiển thị thống kê và gợi ý việc nên làm tiếp. Mã nguồn: src/lib/store/progress.ts, src/lib/recommend.ts, src/app/page.tsx, src/app/progress/page.tsx.
## Requirements
### Requirement: Ghi lượt luyện
Mỗi lượt wait, play hoặc drill hoàn tất SHALL được ghi vào lịch sử (giữ 200 lượt gần nhất) và thời gian luyện trong ngày. Chỉ lượt trọn bài SHALL cập nhật kỷ lục, số lượt, sao và tốc độ tốt nhất; lượt một phần (số nốt cần chơi ít hơn cả bài do chọn một tay hoặc đoạn lặp) SHALL NOT thay đổi các giá trị này.

#### Scenario: Tốc độ tốt nhất
- **WHEN** lượt trọn bài đạt ≥ 75
- **THEN** tốc độ tốt nhất được cập nhật nếu cao hơn

#### Scenario: Lượt một phần
- **WHEN** chỉ tập một đoạn lặp hoặc một tay của bài hai tay
- **THEN** kỷ lục của bài giữ nguyên, lượt vẫn có trong lịch sử và báo cáo ghi rõ không tính kỷ lục

#### Scenario: Xem mẫu
- **WHEN** lượt watch kết thúc
- **THEN** không ghi gì

### Requirement: Thống kê
Hệ thống SHALL hiển thị chuỗi ngày, phút luyện 14 ngày, điểm 30 lượt gần nhất, điểm theo kỹ năng (lượt mới nặng hơn) và 12 bài gần đây.

#### Scenario: Chuỗi ngày
- **WHEN** hôm nay chưa luyện
- **THEN** chuỗi vẫn tính đến hôm qua

### Requirement: Gợi ý trang chủ
Hệ thống SHALL đưa tối đa 5 gợi ý: kết nối đàn, bài học tiếp theo, kỹ năng yếu nhất, ôn bài chưa chắc, tăng tốc bài đã giỏi, đọc nhạc nhanh.

#### Scenario: Chưa nối đàn
- **WHEN** không có cổng MIDI vào
- **THEN** có gợi ý kết nối đàn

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
