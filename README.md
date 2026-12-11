# iUser — Công cụ tự kiểm tra số liệu cá nhân

Trang web tổng hợp **29 công cụ tính toán & tự kiểm tra số liệu thiết yếu** thuộc 4 lĩnh vực **Sức Khỏe**, **Đời Sống**, **Tài Chính** và **Học Tập**.

- **Trải nghiệm trực tiếp:** https://dung-le-1234.github.io/iuser/

---

## Nguyên tắc thiết kế

- **Riêng tư tuyệt đối:** Không yêu cầu đăng nhập, không thu thập dữ liệu, không dùng cơ sở dữ liệu máy chủ. Mọi phép tính chạy 100% trực tiếp trên trình duyệt của người dùng.
- **Minh bạch & tùy biến thực tế:** Mỗi công cụ đều hiển thị rõ nguồn công thức/ngưỡng tham chiếu, ngày kiểm tra gần nhất và mở sẵn các ô tham số (giá điện, giá nước, mức đóng bảo hiểm, thang điểm 10/4...) để người dùng tự điều chỉnh cho khớp hoàn cảnh thực tế.
- **Lời khuyên động theo kết quả:** Tự động phân tích con số người dùng vừa nhập để đưa ra gợi ý cải thiện hoặc cảnh báo ngưỡng cần lưu ý ngay bên dưới kết quả.
- **Gọn nhẹ, ưu tiên di động:** Xây dựng hoàn toàn bằng HTML, CSS và Vanilla JavaScript thuần, không phụ thuộc thư viện ngoài.

---

## Danh sách 29 công cụ

### Sức Khỏe (5 công cụ)

1. Kiểm tra chỉ số khối cơ thể (BMI — chuẩn WHO quốc tế & Châu Á)
2. Tính nhu cầu năng lượng ngày (BMR & TDEE)
3. Kiểm tra tỷ lệ vòng eo / hông (WHR) & eo / chiều cao (WHtR)
4. Ước tính lượng nước uống tham khảo mỗi ngày
5. Tính khung giờ đi ngủ theo chu kỳ 90 phút

### Đời Sống (9 công cụ)

1. Tính tiền điện sinh hoạt (6 bậc thang EVN hoặc giá khoán phòng trọ)
2. Tính điện năng thiết bị tiêu thụ theo công suất (Watt)
3. Tính tiền nước sinh hoạt theo định mức nhân khẩu
4. Tính chi phí xăng / điện đi lại hằng tháng
5. Chia tiền chung trong nhóm (tối ưu số lượt chuyển khoản)
6. Tính sức mua tiền tệ theo lạm phát
7. Tính điểm hòa vốn bán hàng nhỏ
8. Quy đổi giá món đồ ra giờ lao động
9. Đếm số ngày & ngày làm việc thực tế

### Tài Chính (9 công cụ)

1. Tính lãi kép tích lũy
2. Tính lãi thật khi mua trả góp (APR)
3. Tính lịch trả nợ khoản vay (dư nợ giảm dần & lãi phẳng)
4. Tính tiền cần để dành theo mục tiêu
5. Tính quỹ dự phòng khẩn cấp
6. Phân bổ thu nhập thực nhận hằng tháng (tùy chỉnh tỷ lệ)
7. Tính thời gian trả hết nợ thẻ tín dụng
8. Quy đổi lương Gross sang Net thực nhận
9. So sánh dòng tiền thuê nhà và mua nhà

### Học Tập (6 công cụ)

1. Tính điểm trung bình tích lũy (GPA — hỗ trợ thang điểm 10 & 4)
2. Tính GPA cần đạt ở các kỳ còn lại (hỗ trợ thang điểm 10 & 4)
3. Tính điểm thi cuối kỳ cần đạt (hỗ trợ thang điểm 10 & 4)
4. Quy đổi điểm hệ 10 ↔ điểm chữ & hệ 4
5. Tính giá trị thực một giờ làm thêm
6. Chia kế hoạch ôn thi theo ngày

---

## Cấu trúc thư mục

```text
iUser/
├── index.html              # Trang chủ (10 công cụ phổ biến & tìm kiếm nhanh)
├── 404.html                # Trang thông báo lỗi không tìm thấy đường dẫn
├── README.md               # Tài liệu giới thiệu dự án
├── css/
│   └── style.css           # Hệ thống giao diện thống nhất
├── js/
│   └── common.js           # Xử lý nhập liệu, định dạng số, dựng giao diện & lời khuyên động
├── suckhoe/
│   ├── index.html          # Trang chuyên mục Sức Khỏe
│   └── ct-suckhoe.js       # Công thức nhóm Sức Khỏe
├── doisong/
│   ├── index.html          # Trang chuyên mục Đời Sống
│   └── ct-doisong.js       # Công thức nhóm Đời Sống
├── taichinh/
│   ├── index.html          # Trang chuyên mục Tài Chính
│   └── ct-taichinh.js      # Công thức nhóm Tài Chính
└── hoctap/
    ├── index.html          # Trang chuyên mục Học Tập
    └── ct-hoctap.js        # Công thức nhóm Học Tập
```
