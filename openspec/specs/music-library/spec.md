# music-library Specification

## Purpose
Thư viện gồm bài dựng sẵn, bài người dùng nhập và danh mục công khai phát hành cùng trang. Mã nguồn: src/lib/music, src/lib/import, src/app/library/page.tsx, scripts/build-catalog.mjs.
## Requirements
### Requirement: Bài dựng sẵn
Mỗi bài dựng sẵn SHALL có id duy nhất và lấp đầy trọn từng ô nhịp.

#### Scenario: Kiểm tra tự động
- **WHEN** chạy pnpm test
- **THEN** ô nhịp thiếu hoặc id trùng làm test thất bại

### Requirement: Nhập file và URL
Hệ thống SHALL nhập .mid/.midi/.kar, .musicxml/.xml/.mxl và .json (piece v1), lưu vào IndexedDB của trình duyệt.

#### Scenario: Nhập một file
- **WHEN** nhập thành công đúng một file
- **THEN** mở ngay bài đó

#### Scenario: File lỗi
- **WHEN** định dạng không hỗ trợ hoặc không có nốt
- **THEN** báo lỗi và không lưu

#### Scenario: Chia tay khi nhập MIDI
- **WHEN** có đúng 2 track có nốt
- **THEN** track thấp hơn là tay trái; nếu không thì chia tại C4

#### Scenario: Làm tròn
- **WHEN** nhập MIDI hoặc MusicXML
- **THEN** thời điểm và trường độ được làm tròn theo móc kép

### Requirement: Danh mục công khai
Hệ thống SHALL tải `library/index.json` của chính trang và các nguồn người dùng thêm; bài thêm từ danh mục có id `cat-<id>` để không nhân bản.

#### Scenario: Một nguồn lỗi
- **WHEN** tải danh mục thất bại
- **THEN** hiện lỗi của nguồn đó, các nguồn khác vẫn dùng được

#### Scenario: Trùng id giữa hai nguồn
- **WHEN** hai mục cùng id
- **THEN** mục thêm sau mở bản đã lưu trước đó

### Requirement: Quản lý bài đã nhập
Hệ thống SHALL cho tìm kiếm, xoá và xuất bài đã nhập ra JSON piece v1.

#### Scenario: Xuất
- **WHEN** bấm nút xuất
- **THEN** tải về file .json nhập lại được

### Requirement: Dựng danh mục
`pnpm library:build` SHALL sinh index.json từ các file trong public/library/pieces, có thể ghi đè metadata bằng public/library/overrides.json.

#### Scenario: Danh mục cũ
- **WHEN** CI thấy index.json khác bản sinh lại
- **THEN** CI thất bại

### Requirement: Nhập PDF qua Audiveris
Khi nguồn nhập là PDF (đuôi .pdf hoặc nội dung bắt đầu bằng `%PDF`), hệ thống SHALL NOT lưu bài nào và SHALL hiện hướng dẫn chuyển PDF sang .mxl bằng Audiveris. Hướng dẫn này SHALL có sẵn ở tab nhập nhạc.

#### Scenario: Thả file PDF
- **WHEN** chọn hoặc thả một file PDF
- **THEN** mở hộp hướng dẫn chuyển đổi, nêu tên file, và thư viện không đổi

#### Scenario: PDF lẫn với file khác
- **WHEN** nhập cùng lúc PDF và file được hỗ trợ
- **THEN** file được hỗ trợ vẫn được nhập, hộp hướng dẫn nêu tên file PDF

#### Scenario: URL trỏ tới PDF
- **WHEN** nhập từ URL trả về PDF
- **THEN** mở hộp hướng dẫn chuyển đổi

