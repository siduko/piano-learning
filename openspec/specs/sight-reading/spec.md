# sight-reading Specification

## Purpose
Sinh bài đọc nhạc ngẫu nhiên, tái lập được từ URL. Mã nguồn: src/lib/music/generator.ts, src/app/reading/page.tsx.

## Requirements

### Requirement: Thiết lập
Hệ thống SHALL cho chọn độ khó 1–5, tay, hoá biểu từ 3 giáng đến 3 thăng và 2, 4 hoặc 8 ô nhịp 4/4.

#### Scenario: Tạo bài
- **WHEN** nhấn Tạo bài và chơi
- **THEN** mở /practice với id `gen-<level>-<hands>-<fifths>-<bars>-<seed>` ở chế độ play

### Requirement: Tái lập
Cùng một id SHALL luôn sinh ra cùng một bản nhạc.

#### Scenario: Mở lại liên kết
- **WHEN** mở cùng URL lần nữa
- **THEN** nhận đúng bài cũ
