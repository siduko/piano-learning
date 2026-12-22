# Hỗ trợ nhập bản nhạc PDF qua Audiveris

## Why
Nhiều bản nhạc chỉ có dạng PDF. Hiện thả file PDF vào Thư viện chỉ nhận được lỗi "Định dạng không hỗ trợ", không biết làm gì tiếp. PDF không chứa dữ liệu nốt, còn ứng dụng không có máy chủ, nên việc nhận dạng được giao cho Audiveris (phần mềm miễn phí chạy trên máy tính), xuất ra .mxl mà ứng dụng đã đọc được.

## What Changes
- Nhận ra file PDF (theo đuôi hoặc nội dung), cả khi nhập từ file và từ URL.
- Thay vì báo lỗi chung, mở hộp hướng dẫn chuyển PDF sang .mxl bằng Audiveris.
- Tab "Nhập nhạc" có sẵn hướng dẫn đó.
- Ứng dụng không tự nhận dạng nốt từ PDF và không lưu file PDF.

## Capabilities

### New Capabilities

### Modified Capabilities
- `music-library`: xử lý file PDF khi nhập.

## Impact
`src/lib/import/index.ts`, `src/app/library/page.tsx`, component hướng dẫn mới, test, README.
