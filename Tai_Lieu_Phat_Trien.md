# TÀI LIỆU PHÁT TRIỂN DỰ ÁN
## Đề tài: Hệ thống Quản lý Cửa hàng Tạp hóa (TapHoa Management System)
**Môn học:** Lập trình với Cơ sở dữ liệu  
**Thời gian thực hiện:** Tuần 12 – Tuần 18  
**Quy mô nhóm:** 02 – 03 sinh viên  

---

## 1. TỔNG QUAN DỰ ÁN & KHẢO SÁT NGHIỆP VỤ

### 1.1. Bối cảnh và Mục tiêu
Các cửa hàng tạp hóa bán lẻ truyền thống thường có số lượng mặt hàng lớn (hàng trăm đến hàng nghìn mã sản phẩm thuộc nhiều nhóm: đồ uống, thực phẩm khô, gia vị, hóa mỹ phẩm...) với tần suất nhập – xuất diễn ra liên tục mỗi ngày. Việc quản lý thủ công bằng sổ sách dễ dẫn đến sai sót khi tính tiền, thất thoát hàng hóa, không kiểm soát được tồn kho và hạn sử dụng.

**Mục tiêu của hệ thống:**
* Tin học hóa quy trình bán hàng tại quầy (POS) và quản lý nhập kho từ nhà cung cấp.
* Kiểm soát chặt chẽ số lượng tồn kho, giá nhập/giá bán và cảnh báo hàng sắp hết hàng hoặc cận hạn sử dụng.
* Áp dụng triệt để các kỹ thuật **Lập trình T-SQL nâng cao** trên SQL Server (Stored Procedures, UDF, Triggers, Views, Transactions) để đảm bảo tính toàn vẹn dữ liệu (ACID) và tối ưu xử lý ở tầng CSDL.
* Cung cấp giao diện trực quan cho nhân viên thu ngân và công cụ thống kê doanh thu/lợi nhuận cho chủ cửa hàng.

### 1.2. Quy trình nghiệp vụ cốt lõi
1. **Quản lý Danh mục:** Thiết lập và cập nhật thông tin Loại sản phẩm, Sản phẩm (mã vạch/SKU, đơn vị tính, giá nhập, giá bán, hạn sử dụng), Nhà cung cấp, Khách hàng và Nhân viên.
2. **Nghiệp vụ Nhập hàng:** Nhân viên lập Phiếu nhập từ Nhà cung cấp $\rightarrow$ Ghi nhận Chi tiết phiếu nhập $\rightarrow$ Hệ thống tự động cộng dồn số lượng tồn kho, cập nhật tổng tiền phiếu nhập.
3. **Nghiệp vụ Bán hàng:** Thu ngân chọn Khách hàng (hoặc khách lẻ) $\rightarrow$ Thêm sản phẩm vào Hóa đơn $\rightarrow$ Hệ thống kiểm tra tồn kho, tự động trừ tồn kho, áp dụng giảm giá/tích điểm (nếu có) và xuất hóa đơn trong một giao dịch an toàn (Transaction).
4. **Kiểm soát & Thống kê:** Theo dõi lịch sử biến động giá, tra cứu sản phẩm sắp hết tồn kho/cận hạn, thống kê doanh thu theo ngày/tháng và Top sản phẩm bán chạy.

---

## 2. ĐỊNH HƯỚNG CÔNG NGHỆ (TECH STACK - ĐÃ CHỐT)

| Thành phần | Công nghệ lựa chọn | Lý do |
| :--- | :--- | :--- |
| **Hệ quản trị CSDL** | **Microsoft SQL Server** | Đáp ứng đúng yêu cầu lập trình T-SQL nâng cao (SP, Trigger, UDF, View, Transaction). |
| **Backend API** | **Node.js + Express + `mssql`** | Nhẹ, dễ cấu hình; thư viện `mssql` gọi trực tiếp Stored Procedure (`IN`/`OUT`) và View rất tự nhiên. |
| **Frontend Web** | **React (Vite) + Tailwind CSS + Lucide Icons** | Giao diện hiện đại, tốc độ phát triển nhanh, dễ chia component cho POS bán hàng và CRUD. |
| **Biểu đồ thống kê** | **Recharts** | Trực quan hóa doanh thu theo tháng, top sản phẩm bán chạy trên Dashboard. |
| **Công cụ thiết kế & Báo cáo** | Draw.io / SSMS / Postman | Vẽ sơ đồ ERD, chạy & kiểm thử script `.sql`, kiểm thử API. |

---

## 3. PHÂN TÍCH YÊU CẦU HỆ THỐNG

### 3.1. Phân quyền người dùng
* **Chủ cửa hàng / Quản lý (Admin):** Toàn quyền quản lý nhân viên, sản phẩm, nhà cung cấp, nhập hàng, xem báo cáo doanh thu/lợi nhuận và lịch sử thay đổi giá.
* **Nhân viên bán hàng / Thu ngân (Staff):** Đăng nhập, tra cứu sản phẩm, lập hóa đơn bán hàng, quản lý thông tin khách hàng, xem hóa đơn cá nhân.

### 3.2. Yêu cầu chức năng (Functional Requirements)
1. **Hệ thống & Phân quyền:** Đăng nhập, đổi mật khẩu, phân quyền giao diện theo vai trò (`Admin` / `Staff`).
2. **Quản lý Danh mục (CRUD + Tìm kiếm & Lọc):**
   * Sản phẩm (lọc theo loại, tìm theo tên/mã vạch, trạng thái còn bán/ngừng bán).
   * Loại sản phẩm, Nhà cung cấp, Khách hàng, Nhân viên.
3. **Quản lý Nhập kho:** Tạo phiếu nhập, thêm nhiều mặt hàng vào phiếu nhập, tự động tính thành tiền và tổng tiền, cập nhật tồn kho.
4. **Quản lý Bán hàng (POS):** Tạo hóa đơn bán hàng, kiểm tra tồn kho theo thời gian thực, hỗ trợ giảm giá, lưu giao dịch hoàn chỉnh.
5. **Báo cáo & Thống kê (Bảng & Biểu đồ):**
   * Doanh thu theo ngày / tháng / năm.
   * Top sản phẩm bán chạy nhất.
   * Báo cáo tồn kho & cảnh báo sản phẩm sắp hết hàng / sắp hết hạn sử dụng.

### 3.3. Yêu cầu phi chức năng (Non-Functional Requirements)
* **Toàn vẹn dữ liệu:** Mọi thao tác cập nhật nhiều bảng (lập hóa đơn, nhập hàng) phải bọc trong `TRANSACTION` (`BEGIN TRAN ... COMMIT/ROLLBACK`) để không xảy ra lỗi lệch tồn kho hoặc hóa đơn rỗng.
* **Bảo mật:** Mật khẩu nhân viên lưu dạng mã hóa (Hash); hạn chế truy cập trực tiếp bảng nhạy cảm bằng cách sử dụng `View` và `Stored Procedure`.
* **Hiệu năng:** Đánh chỉ mục (`INDEX`) cho các cột thường xuyên tìm kiếm như `TenSP`, `MaVach`, `NgayLap`, `SoDienThoai`.

---

## 4. THIẾT KẾ CƠ SỞ DỮ LIỆU (CHUẨN 3NF)

### 4.1. Danh sách các bảng dữ liệu dự kiến (10 bảng)
1. `LoaiSanPham` (`MaLoai`, `TenLoai`, `MoTa`)
2. `NhaCungCap` (`MaNCC`, `TenNCC`, `SoDienThoai`, `DiaChi`, `Email`)
3. `SanPham` (`MaSP`, `MaVach`, `TenSP`, `MaLoai`, `DonViTinh`, `GiaNhap`, `GiaBan`, `SoLuongTon`, `HanSuDung`, `TrangThai`)
4. `NhanVien` (`MaNV`, `HoTen`, `SoDienThoai`, `TaiKhoan`, `MatKhau`, `VaiTro`, `TrangThai`)
5. `KhachHang` (`MaKH`, `HoTen`, `SoDienThoai`, `DiaChi`, `DiemTichLuy`)
6. `PhieuNhap` (`MaPN`, `NgayNhap`, `MaNCC`, `MaNV`, `TongTien`, `GhiChu`)
7. `ChiTietPhieuNhap` (`MaPN`, `MaSP`, `SoLuong`, `DonGiaNhap`, `ThanhTien`) — *Khóa chính phức hợp (`MaPN`, `MaSP`)*
8. `HoaDon` (`MaHD`, `NgayLap`, `MaNV`, `MaKH`, `TongTien`, `GiamGia`, `ThanhToan`, `GhiChu`)
9. `ChiTietHoaDon` (`MaHD`, `MaSP`, `SoLuong`, `DonGiaBan`, `ThanhTien`) — *Khóa chính phức hợp (`MaHD`, `MaSP`)*
10. `LichSuGia` (`MaLS`, `MaSP`, `GiaCu`, `GiaMoi`, `NgayThayDoi`, `NguoiThayDoi`) — *Phục vụ Trigger lưu vết lịch sử*

### 4.2. Đảm bảo chuẩn hóa 3NF
* **1NF:** Mọi thuộc tính đều mang giá trị nguyên tử (không đa trị).
* **2NF:** Các bảng có khóa chính phức hợp (`ChiTietHoaDon`, `ChiTietPhieuNhap`) có các thuộc tính không khóa phụ thuộc hoàn toàn vào toàn bộ khóa chính.
* **3NF:** Không có phụ thuộc bắc cầu giữa các thuộc tính không khóa (ví dụ: thông tin `TenLoai` tách sang `LoaiSanPham`, thông tin `TenNCC` tách sang `NhaCungCap`).

---

## 5. KẾ HOẠCH TRIỂN KHAI T-SQL NÂNG CAO (TRỌNG TÂM 3.0 ĐIỂM)

Bám sát mục 2.2 của đề bài, script CSDL (`TapHoaDB.sql`) sẽ triển khai đầy đủ các thành phần sau:

### 5.1. Ràng buộc toàn vẹn & Dữ liệu mẫu
* **Ràng buộc:** `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE` (`MaVach`, `TaiKhoan`, `SoDienThoai`), `CHECK` (`GiaBan >= GiaNhap`, `SoLuongTon >= 0`, `SoLuong > 0`), `DEFAULT` (`GETDATE()`, `TrangThai = 1`, `DiemTichLuy = 0`).
* **Dữ liệu mẫu:** Tối thiểu **15 – 20 bản ghi** hợp lệ cho mỗi bảng chính (`SanPham`, `KhachHang`, `HoaDon`, `ChiTietHoaDon`, `PhieuNhap`...) để phục vụ demo và thống kê có số liệu thực tế.

### 5.2. Sử dụng Biến & Hàm hệ thống
Lồng ghép tự nhiên trong các SP, UDF và View:
* **Hàm chuỗi:** `LEN`, `LTRIM`, `RTRIM`, `UPPER`, `LOWER`, `LEFT`, `RIGHT`, `CHARINDEX` (chuẩn hóa tên sản phẩm, tìm kiếm, tạo mã định danh).
* **Hàm thời gian:** `GETDATE`, `DATEDIFF`, `DATEPART`, `DAY`, `MONTH`, `YEAR` (tính số ngày còn lại trước hạn sử dụng, thống kê doanh thu theo tháng/năm).
* **Hàm toán học & Chuyển đổi:** `ROUND`, `CAST`, `CONVERT` (làm tròn tiền tệ/chiết khấu, định dạng hiển thị).

### 5.3. Stored Procedures (Đề xuất 05 SP — Yêu cầu tối thiểu 03)
1. `sp_TaoHoaDonBanHang`: Nhận `MaNV`, `MaKH`, `GiamGia`, danh sách sản phẩm; trả về `OUT @MaHD` và `OUT @ThongBao`. Sử dụng `BEGIN TRAN`, `TRY...CATCH`, `IF...ELSE` để kiểm tra tồn kho và lưu hóa đơn an toàn.
2. `sp_NhapHangKho`: Nhập hàng từ nhà cung cấp, dùng Transaction cập nhật `PhieuNhap`, `ChiTietPhieuNhap` và cập nhật giá nhập mới nhất.
3. `sp_TimKiemSanPham`: Tìm kiếm sản phẩm đa tiêu chí (từ khóa, mã loại, khoảng giá) kết hợp các hàm xử lý chuỗi.
4. `sp_ThongKeDoanhThuTheoThang`: Đầu vào `@Nam`, đầu ra `OUT @TongDoanhThuNam`, trả về bảng doanh thu 12 tháng.
5. `sp_ApDungKhuyenMaiHangCanHan`: Dùng vòng lặp `WHILE` hoặc xử lý theo lô + `DATEDIFF` để tự động giảm giá hoặc đánh dấu cảnh báo các sản phẩm sắp hết hạn.

### 5.4. User-Defined Functions - UDF (Đề xuất 03 UDF — Yêu cầu tối thiểu 02)
1. `fn_TinhThanhTienSauGiamGia` *(Scalar Function)*: Tính tiền khách phải trả dựa trên tổng tiền và điểm tích lũy / % giảm giá.
2. `fn_ChuanHoaChuoi` *(Scalar Function)*: Loại bỏ khoảng trắng thừa, chuẩn hóa chữ hoa/thường cho tên sản phẩm hoặc tên khách hàng.
3. `fn_DanhSachSanPhamSapHetHan` *(Table-Valued Function)*: Nhận vào `@SoNgay` (ví dụ 30 ngày), trả về bảng các sản phẩm còn hạn sử dụng $\le$ `@SoNgay`.

### 5.5. Triggers (Đề xuất 04 Trigger — Yêu cầu tối thiểu 03)
1. `trg_ChiTietHoaDon_Insert`: Tự động kiểm tra `SoLuongTon`; nếu không đủ thì báo lỗi và `ROLLBACK`; nếu đủ thì trừ `SoLuongTon` trong `SanPham` và cộng dồn `TongTien` vào `HoaDon`.
2. `trg_ChiTietHoaDon_Update_Delete`: Tự động hoàn trả hoặc điều chỉnh lại `SoLuongTon` và `TongTien` khi sửa/xóa chi tiết hóa đơn.
3. `trg_ChiTietPhieuNhap_Insert`: Tự động cộng `SoLuongTon` trong `SanPham` và cập nhật `TongTien` trong `PhieuNhap`.
4. `trg_SanPham_LuuVetGia`: Trigger `AFTER UPDATE` ghi nhận lịch sử vào bảng `LichSuGia` mỗi khi `GiaBan` bị thay đổi.

### 5.6. Views (Đề xuất 03 View — Yêu cầu tối thiểu 02)
1. `vw_ThongTinSanPham`: Kết hợp `SanPham` và `LoaiSanPham`, kèm trạng thái tồn kho (`Còn hàng` / `Sắp hết` / `Hết hàng`).
2. `vw_BaoCaoHoaDonChiTiet`: Tổng hợp thông tin `HoaDon`, `NhanVien` lập và `KhachHang` để ứng dụng hiển thị nhanh.
3. `vw_TopSanPhamBanChay`: Tổng hợp số lượng bán và doanh thu theo từng sản phẩm.

---

## 6. LỘ TRÌNH THỰC HIỆN (TUẦN 12 – TUẦN 18)

| Giai đoạn | Thời gian | Nội dung công việc chính | Kết quả bàn giao |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1: Phân tích & Thiết kế** | Tuần 12 – 13 | Chốt công nghệ; khảo sát nghiệp vụ tạp hóa; vẽ sơ đồ **ERD**; chuyển đổi mô hình quan hệ chuẩn **3NF**. | Tài liệu phân tích + Sơ đồ ERD |
| **Giai đoạn 2: Xây dựng CSDL & T-SQL** | Tuần 14 – 15 | Viết script tạo bảng, ràng buộc; chèn dữ liệu mẫu (15–20 dòng/bảng); lập trình SP, UDF, Trigger, View, Transaction; chạy test trên SSMS. | File `TapHoaDB.sql` chạy sạch không lỗi |
| **Giai đoạn 3: Phát triển Ứng dụng** | Tuần 16 – 17 | Thiết kế UI; kết nối SQL Server; gọi SP & View từ giao diện cho các chức năng CRUD, Bán hàng, Nhập kho, Thống kê biểu đồ. | Source Code ứng dụng hoàn chỉnh + `README.md` hướng dẫn |
| **Giai đoạn 4: Kiểm thử & Hồ sơ** | Tuần 18 | Kiểm thử tích hợp toàn hệ thống; viết **Báo cáo `.docx`** (có bảng phân công % đóng góp); làm **Slide `.pptx`** (15–20 slide); tổng duyệt demo. | Gói hồ sơ nộp LMS (`.docx`, `.sql`, Source Code, `.pptx`) |

---

## 7. CẤU TRÚC THƯ MỤC BÀN GIAO DỰ KIẾN

```text
TapHoa/
├── Database/
│   └── TapHoaDB.sql              # Script đầy đủ: DDL, Sample Data, SP, UDF, Trigger, View
├── Backend/                      # Node.js + Express + mssql API
│   ├── .env.example              # Mẫu cấu hình ConnectionString SQL Server
│   └── README.md                 # Hướng dẫn cài đặt & chạy Backend
├── Frontend/                     # React (Vite) + Tailwind CSS + Recharts
├── Docs/
│   ├── Thiet_Ke_CSDL.md          # Sơ đồ ERD & Mô hình quan hệ 3NF
│   ├── BaoCao_BTL_TapHoa.docx    # Báo cáo thuyết minh chuẩn quy định
│   └── Slide_BaoVe_TapHoa.pptx   # Slide thuyết trình (15 - 20 slides)
└── Tai_Lieu_Phat_Trien.md        # Tài liệu định hướng phát triển dự án
```

---

## 8. GỢI Ý PHÂN CÔNG NHIỆM VỤ (NHÓM 2 – 3 SINH VIÊN)

* **Thành viên 1 (Trưởng nhóm / Backend & CSDL):** Thiết kế ERD, chuẩn hóa 3NF, viết script DDL, Triggers, Transactions và các Stored Procedures nghiệp vụ chính (Bán hàng, Nhập hàng); tổng hợp Slide thuyết trình.
* **Thành viên 2 (CSDL & Giao diện):** Nhập dữ liệu mẫu, viết UDF, Views, Stored Procedures thống kê/tìm kiếm; xây dựng giao diện Quản lý danh mục (CRUD) & Báo cáo thống kê.
* **Thành viên 3 (Ứng dụng & Kiểm thử - nếu nhóm 3 người):** Xây dựng giao diện Đăng nhập, Bán hàng (POS), Nhập kho; kiểm thử tích hợp App–SQL Server; hoàn thiện Báo cáo Word và hướng dẫn cài đặt.
