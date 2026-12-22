# practice-effects Specification

## Purpose
Phản hồi hình ảnh khi luyện. Mã nguồn: src/components/fx-canvas.tsx, src/components/practice, src/lib/scoring/combo.ts.
## Requirements
### Requirement: Hiệu ứng khi đánh
Khi bấm đúng trong phiên luyện, màn luyện SHALL hiện tia sáng tại phím theo màu tay, cột sáng khi giữ phím, combo và nhận xét (Hoàn hảo, Tốt, Sớm, Muộn, Trượt, Sai phím). Hiệu ứng SHALL chỉ là hình ảnh.

#### Scenario: Combo
- **WHEN** đánh đúng liên tiếp
- **THEN** combo tăng; sót hoặc thừa nốt thì về 0

### Requirement: Tắt hiệu ứng
Người học SHALL bật, tắt được hiệu ứng. Khi chưa chọn, hiệu ứng SHALL tắt nếu hệ điều hành yêu cầu giảm chuyển động.

#### Scenario: Đã tắt
- **WHEN** tắt hiệu ứng
- **THEN** không có tia sáng, pháo giấy, hoạt ảnh điểm

### Requirement: Kết quả có hoạt ảnh
Hộp kết quả SHALL hiện sao lần lượt và điểm chạy số; lượt trọn bài vượt kỷ lục cũ SHALL được báo "Kỷ lục mới".

#### Scenario: Phá kỷ lục
- **WHEN** điểm lượt trọn bài cao hơn kỷ lục trước
- **THEN** hiện "Kỷ lục mới" kèm pháo giấy

