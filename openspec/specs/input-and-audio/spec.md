# input-and-audio Specification

## Purpose
Nhận nốt từ đàn MIDI, bàn phím màn hình và bàn phím máy tính; phát tiếng bằng synth Web Audio. Mã nguồn: src/lib/input, src/lib/audio/synth.ts, src/components/input-bridge.tsx, midi-panel.tsx.

## Requirements

### Requirement: Một đầu vào chung
Mọi nguồn nhập SHALL đi qua cùng một hub (`pianoInput`) với mốc thời gian `performance.now()`.

#### Scenario: Bàn phím máy tính
- **WHEN** bấm A S D F… ngoài ô nhập liệu
- **THEN** phát nốt quanh C4; Z/X đổi quãng tám

### Requirement: Kết nối Web MIDI
Hệ thống SHALL kết nối đàn khi người dùng yêu cầu, tự nối lại nếu quyền đã cấp, cập nhật khi cắm rút thiết bị và báo trạng thái không hỗ trợ, bị từ chối hoặc lỗi.

#### Scenario: Trình duyệt không hỗ trợ
- **WHEN** không có `requestMIDIAccess`
- **THEN** hiển thị hướng dẫn dùng Chrome/Edge hoặc Bluefy, Web MIDI Browser

#### Scenario: Thông điệp đàn
- **WHEN** note on/off, pedal sustain (CC64), all notes off
- **THEN** được chuyển vào hub tương ứng

### Requirement: Không phát chồng tiếng đàn
Hệ thống SHALL mặc định (`soundOnInput` = auto) chỉ phát tiếng synth cho nốt không đến từ MIDI.

#### Scenario: Bấm trên đàn thật
- **WHEN** nguồn là midi và chế độ auto
- **THEN** synth im lặng

#### Scenario: Luôn bật
- **WHEN** `soundOnInput` = on
- **THEN** synth phát cả nốt từ đàn

### Requirement: Mở khoá âm thanh
Hệ thống SHALL mở AudioContext ở thao tác chạm hoặc phím đầu tiên.

#### Scenario: Lần chạm đầu
- **WHEN** người dùng chạm vào trang
- **THEN** audio được resume
