# scoring-feedback Specification

## Purpose
Chấm điểm một lượt chơi theo nhịp, tổng hợp báo cáo và đưa ra gợi ý cải thiện có thể áp dụng ngay. Mã nguồn: src/lib/scoring/judge.ts, coach.ts, src/components/practice/report-dialog.tsx.

## Requirements

### Requirement: Cửa sổ chấm nốt
Hệ thống SHALL ghép mỗi lần bấm với nốt chưa chơi cùng cao độ gần nhất trong ±250ms và xếp hạng perfect (≤70ms), good (≤140ms) hoặc ok (≤250ms).

#### Scenario: Bấm sớm nốt đầu
- **WHEN** đang đếm nhịp vào mà bấm trong 250ms trước nốt đầu
- **THEN** lần bấm được chấm như sau khi hết đếm nhịp; bấm sớm hơn thì bỏ qua

#### Scenario: Quá hạn
- **WHEN** đã qua 250ms sau thời điểm của nốt mà chưa bấm
- **THEN** nốt bị tính miss

#### Scenario: Nốt thừa
- **WHEN** không có nốt nào khớp
- **THEN** tính extra; nếu có nốt chưa chơi lệch tối đa 3 nửa cung trong cửa sổ thì tính thêm là nhầm phím

### Requirement: Điểm và sao
Điểm SHALL tính từ trọng số perfect 1, good 0.8, ok 0.55, miss 0, trừ 0.3 cho mỗi nốt thừa (tối đa 40% số nốt), quy về 0–100; 3 sao từ 90, 2 sao từ 75, 1 sao từ 50.

#### Scenario: Chơi hoàn hảo
- **WHEN** mọi nốt perfect và không có nốt thừa
- **THEN** điểm 100 và 3 sao

### Requirement: Báo cáo
Hệ thống SHALL báo số nốt theo hạng, nốt thừa, độ lệch nhịp trung bình (ms, dương là trễ), độ lệch chuẩn, điểm theo ô nhịp và theo tay, và các cao độ hay bị sót.

#### Scenario: Sau lượt chơi
- **WHEN** lượt play kết thúc
- **THEN** hộp báo cáo hiện các số liệu và ô nhịp trên bản nhạc được tô màu theo điểm

### Requirement: Gợi ý cải thiện
Hệ thống SHALL đưa tối đa 5 gợi ý từ báo cáo lượt play, mỗi gợi ý có thể kèm hành động (lặp đoạn, tốc độ, chế độ, tay, bù độ trễ).

#### Scenario: Lệch đều
- **WHEN** |trung bình| ≥ 45ms và độ lệch chuẩn < 70ms
- **THEN** gợi ý bù độ trễ

#### Scenario: Nhịp không đều
- **WHEN** không lệch đều và độ lệch chuẩn ≥ 90ms
- **THEN** gợi ý giảm tốc độ 15%, không dưới 40%

#### Scenario: Một tay yếu
- **WHEN** mỗi tay có ít nhất 4 nốt và chênh ≥ 20 điểm
- **THEN** gợi ý tập riêng tay yếu

#### Scenario: Đoạn yếu
- **WHEN** có hơn 2 ô nhịp và cặp ô liên tiếp yếu nhất dưới 75%
- **THEN** gợi ý lặp đoạn đó

#### Scenario: Áp dụng gợi ý
- **WHEN** bấm nút hành động
- **THEN** cấu hình được đổi, người chơi tự nhấn Bắt đầu lại
