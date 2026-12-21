# Bộ 24 Đề Ôn Tập HK1 Toán 12 (Phiên bản Độc lập)

Ứng dụng web ôn tập và thi thử Học kỳ I môn Toán lớp 12 gồm **24 mã đề độc lập (`101`–`124`)**, cấu trúc chuẩn 90 phút (Phần I Trắc nghiệm, Phần II Đúng/Sai, Phần III Trả lời ngắn, Phần IV Tự luận).

## Tính năng nổi bật
- **Không cần Trường / Mã mở đề**: Học sinh chỉ cần nhập Họ tên và Lớp để vào thi ngay.
- **Chọn mã đề linh hoạt**: Chọn thi ngẫu nhiên 1/24 đề hoặc chọn đích danh mã đề `101`–`124`.
- **Giao diện Sáng / Tối (Light / Dark mode)** & sửa hoàn toàn lỗi chồng nút cài đặt trên di động.
- **Tự động lưu nháp (`localStorage`)**: Lỡ tải lại trang vẫn khôi phục được bài đang làm và thời gian còn lại.
- **Chế độ thi nghiêm túc**: Tùy chọn cảnh báo rời tab, đếm số lần chuyển tab, chống copy đề và nút Toàn màn hình.
- **Lưu trữ độc lập 100%**: Mặc định chạy bằng `localStorage` (không phụ thuộc server ngoài), đồng thời hỗ trợ cắm **Supabase** hoặc **Firebase** của riêng bạn chỉ bằng cách điền key trong `js/config.js`.
- **Quản trị & Báo cáo**: Bảng thống kê xếp hạng, đánh giá Rubric và xuất file Excel (`.xlsx`).

## Cấu trúc thư mục
```text
toan12-24-de-hk1/
├── index.html             # Giao diện chính
├── css/
│   └── style.css          # Giao diện Dark/Light & Responsive
├── js/
│   ├── config.js          # Cấu hình tên app, mật mã Admin, chế độ lưu trữ
│   ├── storage.js         # Lớp lưu trữ (LocalStorage / Supabase / Firebase) + Auto-save
│   ├── exam-generator.js  # Bộ sinh 24 mã đề (101-124) & vẽ SVG động
│   └── app.js             # Logic làm bài, chống gian lận, chấm điểm, xuất Excel
└── README.md
```

## Cấu hình Supabase (Tùy chọn)
Nếu muốn đồng bộ điểm của học sinh về Supabase của riêng bạn, tạo bảng sau trong **SQL Editor** của Supabase rồi đổi `storageMode: "supabase"` trong `js/config.js`:

```sql
create table if not exists public.toan12_hk1_results (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  class_name text not null,
  exam_code text not null,
  attempt int default 1,
  duration_sec int default 0,
  score numeric(4,2) default 0,
  tab_switches int default 0,
  start_time bigint default 0,
  timestamp bigint not null
);
```

## Đưa lên GitHub & Bật GitHub Pages
```powershell
cd toan12-24-de-hk1
git init
git add .
git commit -m "Initial commit: Bo 24 de on tap HK1 Toan 12"
git branch -M main
git remote add origin https://github.com/<username>/toan12-24-de-hk1.git
git push -u origin main
```
Sau đó vào **Settings → Pages → Source: `main` / `/ (root)` → Save** để nhận link web công khai.
