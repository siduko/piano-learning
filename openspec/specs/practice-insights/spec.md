# practice-insights Specification

## Purpose
Bản đồ nhiệt ô nhịp, biểu đồ lượt chơi và bóng ma. Mã nguồn: src/lib/insights.ts, src/lib/store/insights.ts, src/components/practice.
## Requirements
### Requirement: Bản đồ nhiệt ô nhịp
Hệ thống SHALL tích luỹ điểm từng ô nhịp qua các lượt chấm điểm (trung bình nghiêng về lượt mới) và tô dải ô nhịp theo đó, kèm nút chọn ô yếu nhất để lặp.

#### Scenario: Mở lại bài
- **WHEN** mở bài đã từng chấm điểm
- **THEN** ô dưới 85 điểm được tô và có ký hiệu

### Requirement: Biểu đồ lượt chơi
Báo cáo lượt play SHALL có biểu đồ lệch nhịp từng nốt; khi có nốt từ đàn MIDI SHALL có thêm biểu đồ lực phím.

#### Scenario: Không có đàn
- **WHEN** chơi bằng bàn phím máy tính
- **THEN** không hiện biểu đồ lực phím

### Requirement: Bóng ma
Hệ thống SHALL lưu lượt play trọn bài tốt nhất và, khi bật Bóng ma, hiện các lần bấm của lượt đó trên thác nốt cùng số nốt đúng so kè.

#### Scenario: Lượt một phần
- **WHEN** tập một tay hoặc một đoạn
- **THEN** không lưu và không hiện bóng ma

