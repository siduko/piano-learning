# piano-sound Specification

## Purpose
Bảng chỉnh tiếng đàn. Mã nguồn: src/components/piano/sound-panel.tsx, src/lib/audio, src/lib/store/piano.ts.
## Requirements
### Requirement: Bảng tiếng đàn
Hệ thống SHALL có cửa sổ "Âm thanh đàn" chỉnh được: tiếng đàn, ghép hai tiếng, chia bàn phím, vang, chorus, độ sáng, EQ, độ nhạy phím, pedal (vang, giữ, giảm), chuyển giọng, quãng tám, chuẩn âm, âm luật và metronome. Cài đặt SHALL được lưu và nằm trong bản sao lưu; SHALL khôi phục được mặc định.

#### Scenario: Đổi tiếng
- **WHEN** chọn tiếng khác rồi bấm phím
- **THEN** synth phát bằng tiếng đó

#### Scenario: Chuyển giọng
- **WHEN** đặt chuyển giọng khác 0 trong lúc tập
- **THEN** âm thanh đổi cao độ, việc chấm điểm không đổi

### Requirement: Đàn thật
Bảng SHALL nói rõ tiếng chọn ở đây là của ứng dụng, cho bật phát cả nốt từ đàn, và khi có cổng MIDI OUT thì gửi được tiếng, âm lượng, độ vang, chorus sang đàn.

#### Scenario: Chưa kết nối
- **WHEN** không có cổng ra
- **THEN** nút gửi bị tắt

