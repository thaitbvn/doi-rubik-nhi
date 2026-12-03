# Đội Rubik Nhí

App giúp các bé học giải khối Rubik 3x3 từng bước trên iPad, cùng bạn dẫn đường là quả bóng **Tròn**.

- Mỗi lần chỉ một nước xoay. Khối 3D trên màn hình xoay chậm cho bé xem, bé xoay khối thật xong thì bấm **"Con xong rồi"**.
- Bài học bắt đầu từ khối như mới, nên hình trên màn hình luôn giống khối trong tay bé.
- Có giọng đọc tiếng Việt, sao và cúp cho mỗi trận.
- **Cứu bóng**: khi khối bị lệch, bố mẹ tô màu khối thật lên màn hình, Tròn chỉ cách đưa khối về như mới.
- Mọi dữ liệu chỉ lưu trên iPad. App không có quảng cáo, không đăng nhập.

Bản hiện tại có đủ 7 trận, từ Bông hoa trắng tới Góc vàng, kèm mini game tập điệu và tủ cúp. "Trận đấu thật" (giải trọn khối bị xáo) sẽ có ở bản tiếp theo.

## Cài lên iPad

1. Mở Safari, vào địa chỉ của app (GitHub Pages, dạng `https://<tài-khoản>.github.io/<tên-repo>/`).
2. Bấm nút **Chia sẻ** (ô vuông có mũi tên lên), chọn **Thêm vào Màn hình chính**.
3. Mở app từ biểu tượng Tròn trên Màn hình chính. Sau lần mở đầu tiên, app chạy được cả khi không có mạng.

## Giọng đọc tiếng Việt

Nếu không nghe thấy Tròn nói, vào **Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Việt** và tải giọng **Linh**. Bật/tắt giọng đọc trong **Góc bố mẹ** (bấm biểu tượng bánh răng, rồi trả lời một phép nhân).

## Cập nhật app

Mỗi lần đẩy code lên nhánh `main`, GitHub Actions tự chạy test, build rồi đưa bản mới lên GitHub Pages. iPad tự nhận bản mới ở lần mở app tiếp theo, khi có mạng.

## Dành cho người phát triển

```bash
npm install
npm run dev          # chạy thử ở http://localhost:5173
npm test             # test nhanh
npm run test:stress  # bộ giải trên 10.000 khối ngẫu nhiên
npm run build
```

- Phần lõi giải Rubik: `src/engine/`
- Giao diện: `src/screens/`, `src/ui/`, `src/cube3d/`
