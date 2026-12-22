## ADDED Requirements

### Requirement: Huỷ lượt lặp đang chờ
Hệ thống SHALL huỷ lượt tự lặp chưa bắt đầu khi phiên bị dừng, cấu hình thay đổi hoặc người dùng rời trang luyện.

#### Scenario: Tắt Lặp giữa hai lượt
- **WHEN** tắt Lặp trong khoảng chờ trước lượt kế
- **THEN** bài không tự chạy lại

#### Scenario: Rời trang giữa hai lượt
- **WHEN** rời trang luyện trong khoảng chờ
- **THEN** không có lượt mới nào được bắt đầu
