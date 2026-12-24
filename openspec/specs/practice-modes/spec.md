# practice-modes Specification

## Purpose
Phiên luyện một bản nhạc: ba chế độ xem mẫu, học từng nốt, chấm điểm và các công cụ tốc độ, chọn tay, lặp đoạn, metronome. Mã nguồn: src/lib/engine/practice-engine.ts, src/components/practice/practice-view.tsx.
## Requirements
### Requirement: Mở bài theo URL
Hệ thống SHALL mở trang /practice theo tham số `piece` (bắt buộc), `mode` (watch|wait|play) và `lesson`, tìm bản nhạc theo thứ tự: dựng sẵn, id sinh ngẫu nhiên, thư viện cá nhân.

#### Scenario: Không tìm thấy
- **WHEN** `piece` không khớp nguồn nào
- **THEN** hiển thị thông báo không tìm thấy và nút về thư viện

#### Scenario: Không chỉ định chế độ
- **WHEN** `mode` trống hoặc không hợp lệ
- **THEN** dùng `play` nếu bài đã có kỷ lục, ngược lại `wait`

### Requirement: Chế độ xem mẫu
Ở chế độ `watch`, hệ thống SHALL tự phát các nốt đúng nhịp và SHALL NOT chấm điểm hay ghi lượt luyện.

#### Scenario: Gửi ra đàn
- **WHEN** bật `demoToPiano` và cổng MIDI OUT đã chọn đang khả dụng
- **THEN** nốt mẫu phát qua MIDI OUT thay cho synth

#### Scenario: Chạy nền
- **WHEN** đang phát mẫu mà chuyển tab, mất focus hoặc tắt màn hình
- **THEN** tiếp tục phát đúng nhịp nếu trình duyệt còn cho trang chạy

#### Scenario: Trang bị treo
- **WHEN** hệ thống treo trang hoặc âm thanh rồi chạy lại
- **THEN** bỏ các nốt đã lỡ, SHALL NOT phát bù dồn một lúc

### Requirement: Chế độ học từng nốt
Ở chế độ `wait`, hệ thống SHALL đứng tại cụm nốt cùng thời điểm cho tới khi người chơi bấm đủ mọi nốt của cụm; tốc độ và metronome không áp dụng.

#### Scenario: Bấm đúng đủ cụm
- **WHEN** người chơi đã bấm mọi cao độ của cụm (không cần giữ đồng thời)
- **THEN** chuyển sang cụm kế

#### Scenario: Bấm sai
- **WHEN** cao độ không thuộc cụm
- **THEN** tính một lần sai và giữ nguyên vị trí

#### Scenario: Điểm
- **WHEN** hết bài với G cụm và W lần sai
- **THEN** điểm bằng round(100*G/(G+0.6*W))

### Requirement: Chế độ chấm điểm
Ở chế độ `play`, hệ thống SHALL đếm vào một ô nhịp trước khi chạy và chấm từng nốt theo thời gian thực, có trừ độ trễ `latencyMs`.

#### Scenario: Đếm vào
- **WHEN** nhấn Bắt đầu
- **THEN** hiện số đếm ngược và click metronome, kể cả khi metronome đang tắt

#### Scenario: Kết thúc
- **WHEN** con trỏ qua hết đoạn luyện thêm 0.25 phách
- **THEN** hiện báo cáo và ghi lượt luyện

### Requirement: Công cụ luyện
Hệ thống SHALL cho chọn tốc độ 30–120% (bước 5), tay phải, trái hoặc cả hai, metronome, và đoạn lặp theo ô nhịp.

#### Scenario: Chọn đoạn
- **WHEN** đang dừng và chạm một ô nhịp
- **THEN** ô đó thành đoạn lặp; chạm ô ngoài đoạn thì nới rộng; chạm ô trong đoạn thì bỏ

#### Scenario: Đổi cấu hình khi đang chạy
- **WHEN** đổi bất kỳ tuỳ chọn nào
- **THEN** phiên đang chạy bị dừng và cấu hình mới được áp dụng

#### Scenario: Tự lặp
- **WHEN** bật Lặp ở chế độ watch hoặc wait
- **THEN** bài tự bắt đầu lại sau khoảng 400ms; chế độ play không cho bật

#### Scenario: Tay không có nốt
- **WHEN** bài chỉ có một tay
- **THEN** lựa chọn tay còn lại bị vô hiệu

### Requirement: Tốc độ mặc định
Hệ thống SHALL chọn tốc độ ban đầu là tốc độ tốt nhất đã đạt nếu dưới 100%, nếu không thì 70% cho bài cấp 3 trở lên chưa từng chơi, còn lại 100%.

#### Scenario: Bài khó chưa chơi
- **WHEN** mở bài cấp 3 lần đầu
- **THEN** tốc độ là 70%

### Requirement: Huỷ lượt lặp đang chờ
Hệ thống SHALL huỷ lượt tự lặp chưa bắt đầu khi phiên bị dừng, cấu hình thay đổi hoặc người dùng rời trang luyện.

#### Scenario: Tắt Lặp giữa hai lượt
- **WHEN** tắt Lặp trong khoảng chờ trước lượt kế
- **THEN** bài không tự chạy lại

#### Scenario: Rời trang giữa hai lượt
- **WHEN** rời trang luyện trong khoảng chờ
- **THEN** không có lượt mới nào được bắt đầu

### Requirement: Dải ô nhịp
Màn luyện SHALL có dải ô nhịp: bấm để chọn hoặc bỏ đoạn lặp, không bấm được khi đang chạy. Ô bị sai trong lượt gần nhất SHALL được đánh dấu cả bằng màu lẫn ký hiệu.

#### Scenario: Bấm sai khi học từng nốt
- **WHEN** bấm sai một phím
- **THEN** ô đang chơi được đánh dấu

#### Scenario: Sau lượt chấm điểm
- **WHEN** đóng hộp kết quả
- **THEN** các ô dưới 85 điểm vẫn được đánh dấu cho đến lượt sau
