# delivery-pipeline Specification

## Purpose
Kiểm tra, triển khai GitHub Pages và phát hành bản đóng gói qua GitHub Actions. Mã nguồn: .github/workflows, scripts/release.mjs.

## Requirements

### Requirement: CI
Workflow CI SHALL chạy typecheck, lint, test, kiểm tra danh mục và build cho pull request và push ngoài main.

#### Scenario: Mở pull request
- **WHEN** có PR
- **THEN** CI chạy đủ các bước

### Requirement: Triển khai
Mỗi push lên main SHALL chạy typecheck, lint, test, build với basePath theo tên repo rồi triển khai GitHub Pages.

#### Scenario: Test lỗi
- **WHEN** một bước kiểm tra thất bại
- **THEN** không triển khai

### Requirement: Phát hành
`scripts/release.mjs` SHALL từ chối cây làm việc bẩn hoặc tag đã tồn tại, chạy verify, nâng version, cập nhật CHANGELOG, commit và tag.

#### Scenario: Đẩy tag vX.Y.Z
- **WHEN** tag khớp version trong package.json
- **THEN** tạo GitHub Release kèm zip github-pages, selfhost và library

#### Scenario: Tag lệch version
- **WHEN** tag khác package.json
- **THEN** workflow Release thất bại
