# APEX MOTORS 2026 — Luxury & Performance Car Showroom

> **Website showroom ô tô hạng sang & hiệu năng cao** thiết kế tối giản theo phong cách trưng bày hiện đại, hỗ trợ **chuyển đổi giao diện Sáng/Tối**, **song ngữ Việt/Anh (`VI / EN`)**, **bóc tách 6 cụm linh kiện chi tiết cho từng dòng xe**, **phòng sơn thân xe trực tiếp theo từng điểm ảnh (`<canvas>` shader)** và **dự toán lăn bánh & trả góp** — chạy thuần **HTML5 / CSS3 / Vanilla JavaScript** không cần build hay cài đặt thư viện ngoài.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-119C72?style=flat-square)
![Responsive](https://img.shields.io/badge/Responsive-Desktop%20%26%20Mobile-6A57F2?style=flat-square)

---

## Tính năng nổi bật

### 1. Danh mục 8 dòng xe trưng bày & Logo chuẩn 7 hãng
- Hiển thị **8 mẫu xe thực tế** kèm biểu tượng vector riêng của 7 thương hiệu (**Porsche, Mercedes-AMG, Bugatti, Ferrari, Audi, BMW, Range Rover**).
- Lọc nhanh theo phân khúc (*Xe Điện EV, Thể Thao, Siêu Xe, Sedan Sang, SUV Sang*), lọc theo hãng, tìm kiếm tức thì và sắp xếp theo giá niêm yết, công suất hoặc tăng tốc `0–100 km/h`.
- **Menu thả `Các Dòng Xe ▾`** trên thanh điều hướng giúp mở chi tiết từng mẫu trong 1 cú nhấp.
- **Lưu xe yêu thích (`♥`)** đồng bộ qua `localStorage` và **So sánh trực tiếp tối đa 3 mẫu (`⇄`)** với bảng tự động tô xanh thông số tốt nhất (*Giá, Công suất, Mô-men xoắn, 0–100 km/h, Tốc độ tối đa*).

### 2. Bóc tách & Tháo rời linh kiện chi tiết (`#exploded`)
- Hỗ trợ **đủ cả 8 mẫu xe** với 3 chế độ hiển thị:
  - **Bóc tách trên xe thực tế**: hiển thị ảnh thật của chính mẫu xe đang chọn với tọa độ 6 cụm linh kiện đặt đúng vị trí giải phẫu trên thân xe.
  - **Tách lớp 3D** (`assets/car-exploded.jpg`) & **Mặt cắt kỹ thuật** (`assets/car-cutaway.jpg`).
- **Thu phóng cận cảnh chuẩn CAD (`100% – 260%`)**: nút `−` / `+`, `Soi Cận Cảnh (200%)`, cuộn chuột để phóng to/thu nhỏ, kéo chuột để di chuyển (pan), tự động căn giữa cụm đang chọn không hở viền và giữ nguyên kích thước nhãn (`--inv-zoom`) khi phóng to.
- **Thẻ kỹ thuật chuyên sâu cho từng cụm (`01`–`06`)**: sơ đồ vector kỹ thuật, mã linh kiện OEM riêng (VD: `POR-E800-TS`, `BUG-W16-80QT`, `FER-F140-FE`...), vật liệu, trọng lượng cụm, 3 thông số chính và 3 chi tiết con bên trong cụm.

### 3. Bảng màu xe & Phòng sơn trực tiếp trên thân xe (`#configurator`)
- Thiết kế theo bố cục **gallery showroom trực quan**: ảnh xe lớn phía trên + **dải 8 ảnh thu nhỏ của chính chiếc xe đó ở từng màu sơn** + hàng 8 chấm tròn điều hướng + phóng to toàn màn hình (**Lightbox `⤢`**).
- **8 tông sơn ánh kim chuẩn xe Đức** (*Nguyên Bản Hãng, Đỏ Rượu Ametrin Metallic, Đỏ Fiorano, Xanh Gentian Navy, Xanh Lục Bảo BRG, Vàng Champagne, Bạc Bạch Kim, Đen Obsidian*) kèm tùy chọn bề mặt **Bóng Kim Loại (Gloss)** hoặc **Sơn Mờ (Satin Matte)** và 2 gói mâm xe (`20"` / `21"`).
- **Xử lý sơn theo điểm ảnh (`<canvas>` 3-Zone Metallic Clearcoat Shader)**: sử dụng mặt nạ cắt lỗ kính/đèn/lưới tản nhiệt và vòm bánh xe hình elip (`destination-out`) kết hợp lớp bóng clearcoat giữ nguyên nền studio, lốp, mâm và ánh sáng phản chiếu tự nhiên.

### 4. Dự toán Lăn Bánh & Trả Góp (`#finance`)
- Hiển thị giá đầy đủ theo định dạng **`VNĐ`** (VD: `8.600.000.000 VNĐ`).
- Tự động áp dụng chính sách **miễn lệ phí trước bạ cho xe điện EV**, hỗ trợ chọn khu vực đăng ký (*TP. Hồ Chí Minh, Hà Nội, Tỉnh/TP khác*) và kéo thanh trượt (*Trả trước 20%–70%*, *Kỳ hạn 12–84 tháng*, *Lãi suất 5%–12%/năm*) để tính ngay khoản trả hàng tháng.
- Chuyển trực tiếp cấu hình từ **Phòng Sơn** hoặc **Chi Tiết Xe** sang bảng dự toán chỉ với 1 nút bấm.

### 5. Giao diện Sáng/Tối, Song ngữ `VI / EN` & Đặt lịch lái thử
- **Công tắc bầu trời Ngày/Đêm động** (mặt trời & mây trôi ↔ trăng khuyết & bầu trời sao lấp lánh, dựa trên Lucian UX/UI #447 — MIT License) tự động lưu vào `localStorage`.
- **Chuyển đổi ngôn ngữ `VI / EN`** toàn trang tức thì không cần tải lại.
- **Đặt lịch lái thử** tự động điền mẫu xe/cấu hình đang xem và cấp mã hẹn `APX-xxxxxx`.
- Tối ưu **Responsive** trọn vẹn cho cả Desktop (`1440px+`), Tablet và Mobile (`390px`).

---

## Danh sách 8 dòng xe trong hệ thống

| # | Hãng | Mẫu xe | Phân khúc | Công suất | 0–100 km/h | Giá niêm yết (VNĐ) |
| :-: | :--- | :--- | :--- | :---: | :---: | ---: |
| 1 | **Porsche** | Taycan Turbo S (2026) | Xe Điện EV | 938 hp | 2.4 s | `8.600.000.000 VNĐ` |
| 2 | **Porsche** | Panamera Turbo S (2026) | Sedan Sang | 771 hp | 2.9 s | `13.400.000.000 VNĐ` |
| 3 | **Mercedes-AMG** | AMG GT R Coupe (2026) | Thể Thao | 585 hp | 3.6 s | `11.800.000.000 VNĐ` |
| 4 | **Bugatti** | Chiron Pur Sport (2026) | Siêu Xe | 1.500 hp | 2.3 s | `95.000.000.000 VNĐ` |
| 5 | **Ferrari** | LaFerrari V12 Hybrid (2025) | Siêu Xe | 950 hp | 2.6 s | `78.000.000.000 VNĐ` |
| 6 | **Audi** | RS e-tron GT Performance (2026) | Xe Điện EV | 912 hp | 2.5 s | `6.200.000.000 VNĐ` |
| 7 | **BMW** | M5 Competition (2026) | Thể Thao | 625 hp | 3.1 s | `12.900.000.000 VNĐ` |
| 8 | **Range Rover** | SV Autobiography LWB (2026) | SUV Hạng Sang | 615 hp | 4.5 s | `16.900.000.000 VNĐ` |

---

## Cấu trúc dự án

```text
apex-motors-showroom/
├── index.html                 # Khung HTML5 ngữ nghĩa, các section & modal
├── styles.css                 # Hệ thống thiết kế Sáng/Tối, responsive & animation
├── data.js                    # Dữ liệu 8 mẫu xe, 7 logo SVG, 8 màu sơn, thông số 6 cụm & từ điển VI/EN
├── app.js                     # Logic lọc/so sánh, shader sơn <canvas>, zoom/pan cận cảnh, tài chính & i18n
├── .gitignore                 # Quy tắc loại trừ file tạm và file nhạy cảm
├── README.md                  # Tài liệu mô tả dự án
└── assets/
    ├── car-exploded.jpg       # Bản vẽ kỹ thuật tách lớp 3D góc 3/4
    ├── car-cutaway.jpg        # Bản vẽ mặt cắt kỹ thuật góc 3/4
    └── cars/
        ├── taycan.jpg         # Porsche Taycan Turbo S
        ├── gt3.jpg            # Porsche Panamera Turbo S
        ├── amg.jpg            # Mercedes-AMG GT R Coupe
        ├── huracan.jpg        # Bugatti Chiron Pur Sport
        ├── ferrari.jpg        # Ferrari LaFerrari V12 Hybrid
        ├── etron.jpg          # Audi RS e-tron GT Performance
        ├── m8.jpg             # BMW M5 Competition
        └── rangerover.jpg     # Range Rover SV Autobiography LWB
```

---

## Hướng dẫn chạy cục bộ (Quick Start)

> **Lưu ý:** Vì bộ xử lý sơn màu dùng `<canvas>` (`getImageData`) để đọc điểm ảnh cục bộ, hãy mở website qua một **local HTTP server** (thay vì mở trực tiếp `file://`) để trình duyệt không chặn quyền đọc canvas.

### Cách 1: Chạy bằng Python (khuyên dùng)
```bash
git clone https://github.com/newbie-lab12/apex-motors-showroom.git
cd apex-motors-showroom
python -m http.server 5500 --bind 127.0.0.1
```
Sau đó mở trình duyệt tại: **http://127.0.0.1:5500/**

### Cách 2: Chạy bằng VS Code Live Server
1. Mở thư mục dự án trong VS Code.
2. Nhấp chuột phải vào `index.html` → chọn **Open with Live Server**.

### Cách 3: Triển khai online miễn phí với GitHub Pages
1. Vào **Settings → Pages** trong repository này.
2. Ở mục **Source**, chọn **Deploy from a branch** → nhánh `main` → thư mục `/ (root)` → bấm **Save**.

---

## Tùy biến & Mở rộng

- **Thêm dòng xe mới:** Thêm object mới vào mảng `CARS` trong `data.js` (bao gồm đường dẫn ảnh trong `assets/cars/`, thông số `paintConfig`, tọa độ `pins` cho 6 cụm và mô tả kỹ thuật `parts`).
- **Thêm màu sơn mới:** Thêm khóa màu vào `PAINTS` trong `data.js` với giá trị `rgb`, `tintHi`, `satFactor` và phụ phí `deltaVND`.
- **Cập nhật bản dịch:** Chỉnh sửa trực tiếp trong `I18N.vi` và `I18N.en` ở đầu file `data.js`.

---

## Bản quyền & Ghi công

- Công tắc chuyển chế độ Ngày/Đêm động được phát triển từ mẫu **Lucian UX/UI Prompt #447** (*MIT License © 2026 Seokwoooo*).
- Mã nguồn dự án được phát hành công khai cho mục đích học tập, trình diễn UI/UX và tham khảo kỹ thuật frontend thuần.
