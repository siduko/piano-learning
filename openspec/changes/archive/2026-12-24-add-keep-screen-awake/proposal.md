## Why
Khi tập bằng đàn MIDI, người học không chạm vào màn hình nên tablet tự tắt màn giữa chừng.

## What Changes
- Thêm cài đặt "Giữ màn hình sáng", mặc định bật.
- Dùng Screen Wake Lock API khi ứng dụng đang hiển thị; trình duyệt không hỗ trợ thì công tắc bị khoá kèm giải thích.

## Capabilities
### New Capabilities

### Modified Capabilities
- `settings-data`: thêm yêu cầu giữ màn hình sáng.

## Impact
`src/lib/wake-lock.ts`, `src/lib/store/settings.ts`, `app-shell.tsx`, `settings-panel.tsx`.
