# mini-games Specification

## Purpose
Hai trò chơi luyện đọc nốt và luyện tai. Mã nguồn: src/app/games, src/lib/games.
## Requirements
### Requirement: Bắn nốt
Nốt SHALL trôi trên khuông về phía khoá nhạc; bấm đúng phím thì nốt nổ và được điểm, nốt chạm khoá thì mất một mạng (3 mạng), tốc độ tăng theo điểm, điểm cao nhất được lưu.

#### Scenario: Hai nốt cùng cao độ
- **WHEN** bấm phím
- **THEN** nốt gần khoá nhất bị bắn

### Requirement: Luyện tai
Ứng dụng SHALL chơi một chuỗi nốt để người học đánh lại; đúng thì chuỗi dài thêm một nốt, sai thì mất một mạng và nghe lại chuỗi đó.

#### Scenario: Đang phát mẫu
- **WHEN** bấm phím lúc mẫu đang phát
- **THEN** không tính

