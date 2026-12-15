# Banner Studio · AI Agent 3D Office (bản chạy online, key nằm trên server)

## Có gì trong gói
- `index.html` – văn phòng 3D (đã bật chế độ online qua `/api`)
- `api/agent.js` – Master Agent: gọi **Claude (Anthropic)** hoặc OpenAI, trả lời + lệnh (tạo task, chuyển bước, phân công, tạo ảnh, tuyển agent)
- `api/image.js` – tạo ảnh banner (cần OpenAI key; **Claude không tạo ảnh**)
- `api/health.js` – kiểm tra nhanh: key, mã truy cập, model có dùng được không
- `api/_guard.js`, `api/_cfg.js`, `vercel.json`, `.env.example`, `.gitignore`

## Bước 1 · Đưa lên GitHub (Cách A: kéo thả trên web)
1. Giải nén file zip này ra một thư mục.
2. Vào github.com → **New repository** → đặt tên `banner-studio` → chọn **Private** → Create repository.
3. Bấm **uploading an existing file** → kéo **toàn bộ nội dung bên trong** thư mục đã giải nén vào (`index.html` và thư mục `api` phải nằm ngay ở gốc repo, không nằm trong thư mục con).
4. Bấm **Commit changes**.

## Bước 2 · Chạy online bằng Vercel (miễn phí)
1. vercel.com → Add New → Project → chọn repo `banner-studio` → Deploy.
2. Project → Settings → Environment Variables, thêm:

| Tên | Giá trị | Ghi chú |
|---|---|---|
| `PROVIDER` | `anthropic` | dùng Claude làm bộ não (đặt `openai` nếu dùng OpenAI) |
| `ANTHROPIC_API_KEY` | `sk-ant-...` | Developer API key tạo ở Claude Console (không phải Admin key) |
| `CLAUDE_MODEL` | `claude-haiku-5-5` | rẻ và nhanh; có thể đổi `claude-sonnet-5-5` |
| `OPENAI_API_KEY` | `sk-...` | tuỳ chọn, chỉ cần để tạo ảnh banner |
| `ACCESS_CODE` | mã bạn tự đặt | trang sẽ hỏi mã này lần đầu |

3. Bấm **Redeploy**.
4. Mở `https://<tên-site>.vercel.app/api/health?code=MÃ_CỦA_BẠN`. Phải thấy `"claude":"ok"` và `"claudeModelAvailable":true`. Nếu `claudeModelAvailable` là `false`, danh sách `claudeModelsFound` cho biết tên model dùng được; đặt lại `CLAUDE_MODEL`.
5. Mở trang chính, nhập mã truy cập, gõ thử "tạo banner Summer Sale".

## An toàn
- Không đưa API key hay `ACCESS_CODE` vào file nào trong repo; chỉ nhập ở Environment Variables của Vercel.
- Nếu tự tạo file `.env`, `.gitignore` đã loại nó khỏi Git.
- Lỡ đẩy key lên GitHub: thu hồi và tạo key mới ngay (xoá file chưa đủ vì lịch sử commit vẫn còn).
- Cần chạy thử trên máy: Node 18+, `npx vercel dev`, tạo `.env` từ `.env.example`.

## Lưu ý về chi phí
Claude API và OpenAI API đều tính tiền theo lượng dùng và cần nạp credit/thẻ trước. Đặt giới hạn chi tiêu trong trang quản lý của từng nhà cung cấp.
