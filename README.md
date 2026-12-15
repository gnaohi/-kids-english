# Happy English – Bé vui học tiếng Anh 🦉

Trang học tiếng Anh cho trẻ nhỏ (Next.js 13 App Router + Framer Motion + Tailwind).

## Chạy thử
```bash
npm install
npm run dev     # mở http://localhost:3000
```

## Dùng trên điện thoại
Máy tính và điện thoại cùng mạng Wi‑Fi:
```bash
npm run dev:phone        # hoặc bản build: npm run build && npm run preview
ipconfig getifaddr en0   # lấy IP của máy, ví dụ 192.168.1.10
```
Mở `http://<IP>:3000` trên điện thoại. Có thể "Thêm vào Màn hình chính" để dùng như app.

## Có gì bên trong
- **Bản đồ phiêu lưu** (trang chủ): 9 đảo, 34 bài, rương quà và bài ôn cuối mỗi đảo; bài sau mở khoá khi xong bài trước
- **Bài học xen kẽ**: thẻ từ mới, nghe chọn hình, xem hình chọn chữ, nối cặp, nói vào micro, xếp chữ cái; câu sai được hỏi lại cuối bài
- **Góc luyện tập** (`/practice`): 9 chủ đề, mỗi chủ đề 3 trò
  - 📖 *Học từ*: thẻ hình lật/vuốt, chữ nhảy từng ký tự, tự đọc phát âm
  - 🎯 *Đố vui*: nghe câu hỏi, chọn đúng hình (8 câu, chấm 1–3 sao)
  - 🃏 *Lật thẻ*: ghép cặp hình ↔ chữ
- Linh vật **cú Ollie** (SVG, biết chớp mắt, vẫy cánh), hình khối/màu sắc có mặt cười kawaii
- Phát âm bằng Web Speech API, hiệu ứng âm thanh tổng hợp bằng Web Audio (không cần file âm thanh)
- Pháo giấy (canvas-confetti), sao thưởng lưu trong `localStorage`, nút tắt tiếng
- Tôn trọng `prefers-reduced-motion`

## Thêm từ / chủ đề
Sửa `lib/data.ts`. Mỗi từ chỉ cần `word`, `vi`, `emoji`
(hoặc `color` / `shape` / `count` / `letter` cho hình vẽ đặc biệt).

## Deploy lên Vercel (miễn phí)
Dự án xuất ra web tĩnh (`output: 'export'` → thư mục `out/`), không cần server.
1. Đẩy code lên GitHub.
2. vercel.com → Sign up bằng GitHub (gói Hobby) → **Add New → Project** → Import repo → **Deploy**.
3. Không cần biến môi trường. Muốn ảnh chia sẻ dùng tên miền riêng thì đặt `NEXT_PUBLIC_SITE_URL`.

Gói Hobby chỉ dành cho dùng cá nhân, phi thương mại. Micro (bài nói) cần HTTPS nên chỉ chạy đầy đủ sau khi deploy.

> Ghi chú: máy đang dùng Node 18.16 nên dự án dùng Next 13.5.
> Nâng Node ≥ 18.18 (hoặc 20+) nếu muốn lên Next 14/15.
