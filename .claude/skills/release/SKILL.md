---
name: release
description: Phát hành Piano Học từ trạng thái hiện tại — dọn change, commit, nâng version, tag, push, theo dõi GitHub Actions. Chỉ chạy khi người dùng gõ /release.
argument-hint: "[patch|minor|major|x.y.z]"
disable-model-invocation: true
---

# /release

Mức nâng version: `$ARGUMENTS`.

Skill này lo phần **trước khi phát hành**, còn các bước phát hành và cách xử lý lỗi nằm ở skill `piano-release`; gọi nó, đừng chép lại.

Push lên `main` là deploy ngay lên GitHub Pages, và tag đã đẩy thì không dời. Gõ `/release` chưa phải là đồng ý commit hay push: hỏi ở bước 2 và 4.

## 1. Soát trạng thái
```bash
git status --short
git fetch && git status -sb
openspec list
```
- Change đã xong nhưng chưa archive: đề nghị archive trước. Change dở dang: hỏi có phát hành khi chưa xong không.
- Nhánh không phải `main` hoặc đi sau remote: dừng và báo.
- `public/library/` có thay đổi: `pnpm library:build`.

## 2. Commit phần chưa commit
`scripts/release.mjs` từ chối cây làm việc chưa sạch. Nếu có thay đổi, liệt kê file, đề xuất commit message kiểu `feat:` / `fix:` (changelog lấy từ tiêu đề commit) và **chờ người dùng đồng ý**. Không gộp file lạ hoặc file có thể chứa bí mật.

## 3. Chốt version
Nếu `$ARGUMENTS` trống, đề xuất mức theo các commit từ tag gần nhất (`fix` → patch, `feat` → minor, phá tương thích → major) rồi hỏi.

## 4. Phát hành
Gọi `piano-release`: chạy thử `--dry-run` và cho người dùng xem changelog, chạy thật (không `--push`), rồi **hỏi trước khi** `git push origin HEAD vX.Y.Z`.

## 5. Theo dõi và báo cáo
Chờ workflow deploy và release kết thúc, mở trang đã deploy để kiểm tra. Báo đúng trạng thái: link release, link trang, workflow nào lỗi (nếu có). Service worker trả bản cache trước, nên bản mới hiện ở lần tải thứ hai.
