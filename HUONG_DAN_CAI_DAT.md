# HƯỚNG DẪN CÀI ĐẶT VÀ CHẠY THỬ HỆ THỐNG
## Dự án: Shop Management — Hệ thống Quản lý Cửa hàng Tạp hóa
**Môn học:** Lập trình với Cơ sở dữ liệu  
**Công nghệ:** Microsoft SQL Server (T-SQL) • Node.js (Express + `mssql`) • React (Vite + Tailwind CSS + Recharts)

---

## 1. Yêu cầu môi trường (Prerequisites)

Trước khi cài đặt, máy tính cần có sẵn các phần mềm sau:
1. **Node.js** (phiên bản `18.x` trở lên, khuyến nghị `20.x` hoặc `24.x` LTS) — Kiểm tra bằng lệnh:
   ```powershell
   node -v
   npm -v
   ```
2. **Microsoft SQL Server** (2019 / 2022 / SQL Server Express) và công cụ **SQL Server Management Studio (SSMS)**.
3. **Trình duyệt Web:** Google Chrome, Microsoft Edge hoặc Firefox phiên bản mới nhất.

---

## 2. Cấu trúc thư mục dự án

```text
TapHoa/
├── Database/
│   └── TapHoaDB.sql              # Kịch bản tạo CSDL, Bảng, Ràng buộc, Dữ liệu mẫu, SP, UDF, Trigger, View
├── Frontend/                     # Mã nguồn giao diện Web (Shop Management - React + Vite)
│   ├── src/                      # Các trang giao diện (POS, Dashboard, Hàng hóa, Nhập kho, Hóa đơn...)
│   └── package.json              # Khai báo thư viện Frontend
├── Backend/                      # (Giai đoạn kết nối DB) API Node.js + Express kết nối SQL Server
├── Docs/
│   └── Thiet_Ke_CSDL.md          # Sơ đồ ERD và Mô hình quan hệ chuẩn 3NF
├── Tai_Lieu_Phat_Trien.md        # Tài liệu đặc tả & kế hoạch phát triển dự án
└── HUONG_DAN_CAI_DAT.md          # Tài liệu hướng dẫn cài đặt & cấu hình
```

---

## 3. Hướng dẫn cài đặt chi tiết

### Bước 1: Khởi tạo Cơ sở dữ liệu trên SQL Server
1. Mở phần mềm **SQL Server Management Studio (SSMS)** và đăng nhập vào Server của bạn (ví dụ: `localhost` hoặc `.\SQLEXPRESS`).
2. Vào menu **File $\rightarrow$ Open $\rightarrow$ File...**, chọn tệp:
   ```text
   d:\TapHoa\Database\TapHoaDB.sql
   ```
3. Nhấn nút **Execute** (hoặc phím **`F5`**).
4. Kiểm tra cửa sổ *Messages* hiện thông báo:
   `=== KHỞI TẠO CSDL TapHoaDB THÀNH CÔNG ===` (không có dòng báo lỗi đỏ).
   * Lúc này CSDL `TapHoaDB` đã có sẵn 10 bảng chuẩn 3NF, dữ liệu mẫu, 3 Views, 3 Functions, 4 Triggers và 5 Stored Procedures.

---

### Bước 2: Cài đặt và chạy Giao diện Web (Frontend)

1. Mở **Terminal / PowerShell** và di chuyển vào thư mục `Frontend`:
   ```powershell
   cd d:\TapHoa\Frontend
   ```
2. Cài đặt các gói thư viện cần thiết (chỉ cần chạy lần đầu):
   ```powershell
   npm install
   ```
3. Khởi chạy máy chủ phát triển (Dev Server):
   ```powershell
   npm run dev
   ```
4. Mở trình duyệt Web và truy cập địa chỉ hiển thị trên màn hình (mặc định):
   * **URL:** `http://localhost:5173`

> **Lưu ý chế độ chạy:** Khi chưa bật Backend, giao diện tự động hoạt động mượt mà ở chế độ **UI Preview (Mock Store lưu trên trình duyệt)** với đầy đủ dữ liệu mẫu để kiểm thử toàn bộ luồng nghiệp vụ và giao diện Sáng/Tối. Bạn có thể bấm nút **Khôi phục mẫu** (<kbd>↻</kbd>) trên thanh điều hướng bất cứ lúc nào để đưa dữ liệu về trạng thái ban đầu.

---

### Bước 3: Cấu hình Chuỗi kết nối CSDL (`ConnectionString`) cho Backend *(Giai đoạn tích hợp DB)*

Khi chạy thư mục `Backend` (Node.js + Express kết nối trực tiếp tới SQL Server):

1. Tạo file `.env` trong thư mục `d:\TapHoa\Backend` (sao chép từ `.env.example`) với thông tin máy chủ SQL Server của bạn:
   ```env
   PORT=5000

   # Cấu hình kết nối SQL Server (ConnectionString)
   DB_SERVER=localhost
   DB_PORT=1433
   DB_DATABASE=TapHoaDB
   DB_USER=sa
   DB_PASSWORD=MatKhauCuaBan
   DB_ENCRYPT=false
   DB_TRUST_SERVER_CERT=true
   ```
   *(Nếu sử dụng SQL Server Express, đổi `DB_SERVER=localhost\SQLEXPRESS`)*

2. Cài đặt và khởi chạy Backend API:
   ```powershell
   cd d:\TapHoa\Backend
   npm install
   npm run dev
   ```

---

## 4. Tài khoản đăng nhập dùng thử

| Vai trò | Tên đăng nhập | Mật khẩu | Quyền hạn trong hệ thống |
| :--- | :---: | :---: | :--- |
| **Quản trị viên (Chủ cửa hàng)** | `admin` | `123456` | Toàn quyền: Tổng quan & Biểu đồ doanh thu, Bán hàng POS, Quản lý Hàng hóa, Nhập kho, Hủy hóa đơn, Lịch sử giá, Nhà cung cấp & Nhân sự. |
| **Nhân viên thu ngân** | `bich.tt` | `123456` | Bán hàng tại quầy (POS), Tra cứu hàng hóa & tồn kho, Quản lý khách hàng tích điểm, Xem lịch sử hóa đơn. |
| **Nhân viên thu ngân 2** | `nam.lh` | `123456` | Quyền tương tự nhân viên thu ngân. |

---

## 5. Xử lý một số lỗi thường gặp (Troubleshooting)

1. **Lỗi PowerShell chặn lệnh `npm` (`running scripts is disabled on this system`):**
   * Mở PowerShell và chạy lệnh sau rồi thử lại `npm run dev`:
     ```powershell
     Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
     ```
2. **Lỗi cổng `5173` đang được sử dụng:**
   * Vite sẽ tự động chuyển sang cổng tiếp theo (`5174`, `5175`...). Hãy mở đúng đường dẫn `http://localhost:...` được in ra trong Terminal.
3. **Lỗi không kết nối được SQL Server từ ứng dụng Backend:**
   * Mở **SQL Server Configuration Manager** $\rightarrow$ **SQL Server Network Configuration** $\rightarrow$ Bật (**Enable**) giao thức **TCP/IP** (Port `1433`), sau đó khởi động lại dịch vụ **SQL Server (MSSQLSERVER)**.
   * Đảm bảo SQL Server đã bật chế độ **SQL Server and Windows Authentication mode** nếu đăng nhập bằng tài khoản `sa`.
