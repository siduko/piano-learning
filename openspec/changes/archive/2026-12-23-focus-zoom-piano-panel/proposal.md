## Why

Nhận xét "Hoàn hảo" nằm giữa sân khấu, không tự ẩn và che bản nhạc. Khi đàn, người học không ẩn được giao diện; trên màn nhỏ phím quá bé; và không chỉnh được tiếng đàn như trên piano điện.

## What Changes

- Combo và nhận xét chuyển thành thanh năng lượng ở góc sân khấu, chữ bay lên rồi mất.
- Chế độ tập trung: chỉ còn bản nhạc và phím, hoặc chỉ phím, ở mọi màn có đàn.
- Thu phóng bàn phím: tự động, vừa bài, đủ 88 phím hoặc một khoảng vài quãng tám, lướt được.
- Cửa sổ "Âm thanh đàn" kiểu piano điện cao cấp: tiếng, ghép/chia phím, hiệu ứng, độ nhạy, pedal, cao độ, âm luật, metronome, gửi sang đàn qua MIDI.

## Capabilities

### New Capabilities
- `focus-mode`: ẩn giao diện khi đàn
- `piano-sound`: bảng điều khiển tiếng đàn

### Modified Capabilities
- `practice-effects`: chỗ hiện combo và nhận xét
- `notation-visualization`: thu phóng bàn phím

## Impact

`synth.ts`, `input-bridge.tsx`, `midi.ts`, các màn có bàn phím (tập, Studio, trò chơi, bài học, trang chủ), `app-shell.tsx`, `globals.css`. Không thêm thư viện ngoài.
