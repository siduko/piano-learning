---
name: implement
description: Đưa một yêu cầu đi trọn quy trình trong Piano Học — spec (OpenSpec), code, test, xem trên trình duyệt, archive. Chỉ chạy khi người dùng gõ /implement.
argument-hint: <mô tả tính năng hoặc lỗi>
disable-model-invocation: true
---

# /implement

Yêu cầu: `$ARGUMENTS`. Nếu trống, hỏi người dùng muốn làm gì rồi mới tiếp tục.

Skill này chỉ quyết định **thứ tự công việc**. Cách viết code nằm ở skill `piano-implement`, cách viết spec nằm ở `openspec-*`; gọi chúng, đừng chép lại.

## 1. Chọn luồng
- `git status --short` và `openspec list` trước: nếu đang có change dở hoặc thay đổi chưa commit không liên quan, nói cho người dùng biết.
- **Sửa nhỏ** (code đang sai so với `openspec/specs/`): bỏ qua bước 2 và 5.
- **Tính năng mới hoặc đổi hành vi**: đi đủ các bước.
- **Chỉ thêm bản nhạc**: dùng skill `piano-add-piece`, không tạo change.

Nói một câu đã chọn luồng nào và vì sao.

## 2. Đề xuất
Gọi `openspec-propose`. Sau đó tóm tắt phạm vi trong vài dòng và **dừng chờ người dùng đồng ý** trước khi viết code.

Nếu đổi giao diện đáng kể, dựng mẫu trên Claude Design và đưa link cùng lúc với đề xuất.

## 3. Làm
Gọi `openspec-apply-change` (luồng sửa nhỏ thì bỏ qua) và `piano-implement`. Logic thuần viết test trước. Đánh dấu `tasks.md` theo tiến độ thật.

## 4. Kiểm tra
- `pnpm verify` phải qua.
- Có thay đổi nhìn thấy được: chạy server `piano-dev` (`.claude/launch.json`), thử đúng luồng vừa sửa, xem console; giao diện thì xem cả sáng, tối và màn hẹp. Xong thì dừng server.
- Thay đổi liên quan MIDI: nói rõ là chưa thử với đàn thật nếu không có đàn.

## 5. Archive
Chỉ khi mọi task xong và kiểm tra qua: hỏi người dùng rồi gọi `openspec-archive-change` (đồng bộ specs), sau đó `openspec validate --specs --strict`.

## 6. Báo cáo
Đã đổi gì, đã kiểm tra gì, **chưa** kiểm tra gì. Không commit, push hay tag; gợi ý `/release` khi người dùng muốn phát hành.
