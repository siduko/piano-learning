## ADDED Requirements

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
