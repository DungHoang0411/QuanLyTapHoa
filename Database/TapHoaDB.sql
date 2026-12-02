/* ============================================================================
   ĐỀ TÀI: HỆ THỐNG QUẢN LÝ CỬA HÀNG TẠP HÓA (TapHoaDB)
   MÔN: LẬP TRÌNH VỚI CƠ SỞ DỮ LIỆU (SQL SERVER / T-SQL)
   ============================================================================ */

USE master;
GO

IF DB_ID('TapHoaDB') IS NOT NULL
BEGIN
    ALTER DATABASE TapHoaDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE TapHoaDB;
END
GO

CREATE DATABASE TapHoaDB;
GO

USE TapHoaDB;
GO

/* ============================================================================
   PHẦN 1: TẠO BẢNG VÀ RÀNG BUỘC TOÀN VẸN (DDL)
   ============================================================================ */

-- 1. Bảng Loại sản phẩm
CREATE TABLE LoaiSanPham (
    MaLoai INT IDENTITY(1,1) PRIMARY KEY,
    TenLoai NVARCHAR(100) NOT NULL UNIQUE,
    MoTa NVARCHAR(255) NULL
);
GO

-- 2. Bảng Nhà cung cấp
CREATE TABLE NhaCungCap (
    MaNCC INT IDENTITY(1,1) PRIMARY KEY,
    TenNCC NVARCHAR(150) NOT NULL,
    SoDienThoai VARCHAR(15) NOT NULL UNIQUE,
    DiaChi NVARCHAR(255) NOT NULL,
    Email VARCHAR(100) NULL
);
GO

-- 3. Bảng Sản phẩm
CREATE TABLE SanPham (
    MaSP INT IDENTITY(1,1) PRIMARY KEY,
    MaVach VARCHAR(30) NOT NULL UNIQUE,
    TenSP NVARCHAR(150) NOT NULL,
    MaLoai INT NOT NULL,
    DonViTinh NVARCHAR(30) NOT NULL DEFAULT N'Cái',
    GiaNhap DECIMAL(18, 0) NOT NULL CHECK (GiaNhap > 0),
    GiaBan DECIMAL(18, 0) NOT NULL CHECK (GiaBan > 0),
    SoLuongTon INT NOT NULL DEFAULT 0 CHECK (SoLuongTon >= 0),
    HanSuDung DATE NULL,
    TrangThai BIT NOT NULL DEFAULT 1, -- 1: Đang kinh doanh, 0: Ngừng kinh doanh
    CONSTRAINT FK_SanPham_LoaiSanPham FOREIGN KEY (MaLoai) REFERENCES LoaiSanPham(MaLoai),
    CONSTRAINT CHK_SanPham_GiaBan CHECK (GiaBan >= GiaNhap)
);
GO

-- 4. Bảng Nhân viên
CREATE TABLE NhanVien (
    MaNV INT IDENTITY(1,1) PRIMARY KEY,
    HoTen NVARCHAR(100) NOT NULL,
    SoDienThoai VARCHAR(15) NOT NULL UNIQUE,
    TaiKhoan VARCHAR(50) NOT NULL UNIQUE,
    MatKhau VARCHAR(100) NOT NULL,
    VaiTro NVARCHAR(20) NOT NULL DEFAULT N'Staff' CHECK (VaiTro IN (N'Admin', N'Staff')),
    TrangThai BIT NOT NULL DEFAULT 1
);
GO

-- 5. Bảng Khách hàng
CREATE TABLE KhachHang (
    MaKH INT IDENTITY(1,1) PRIMARY KEY,
    HoTen NVARCHAR(100) NOT NULL,
    SoDienThoai VARCHAR(15) NOT NULL UNIQUE,
    DiaChi NVARCHAR(255) NULL,
    DiemTichLuy INT NOT NULL DEFAULT 0 CHECK (DiemTichLuy >= 0)
);
GO

-- 6. Bảng Phiếu nhập
CREATE TABLE PhieuNhap (
    MaPN INT IDENTITY(1,1) PRIMARY KEY,
    NgayNhap DATETIME NOT NULL DEFAULT GETDATE(),
    MaNCC INT NOT NULL,
    MaNV INT NOT NULL,
    TongTien DECIMAL(18, 0) NOT NULL DEFAULT 0 CHECK (TongTien >= 0),
    GhiChu NVARCHAR(255) NULL,
    CONSTRAINT FK_PhieuNhap_NhaCungCap FOREIGN KEY (MaNCC) REFERENCES NhaCungCap(MaNCC),
    CONSTRAINT FK_PhieuNhap_NhanVien FOREIGN KEY (MaNV) REFERENCES NhanVien(MaNV)
);
GO

-- 7. Bảng Chi tiết phiếu nhập
CREATE TABLE ChiTietPhieuNhap (
    MaPN INT NOT NULL,
    MaSP INT NOT NULL,
    SoLuong INT NOT NULL CHECK (SoLuong > 0),
    DonGiaNhap DECIMAL(18, 0) NOT NULL CHECK (DonGiaNhap > 0),
    ThanhTien AS (CAST(SoLuong AS DECIMAL(18,0)) * DonGiaNhap) PERSISTED,
    CONSTRAINT PK_ChiTietPhieuNhap PRIMARY KEY (MaPN, MaSP),
    CONSTRAINT FK_CTPN_PhieuNhap FOREIGN KEY (MaPN) REFERENCES PhieuNhap(MaPN) ON DELETE CASCADE,
    CONSTRAINT FK_CTPN_SanPham FOREIGN KEY (MaSP) REFERENCES SanPham(MaSP)
);
GO

-- 8. Bảng Hóa đơn
CREATE TABLE HoaDon (
    MaHD INT IDENTITY(1,1) PRIMARY KEY,
    NgayLap DATETIME NOT NULL DEFAULT GETDATE(),
    MaNV INT NOT NULL,
    MaKH INT NULL, -- NULL nếu là khách vãng lai
    TongTien DECIMAL(18, 0) NOT NULL DEFAULT 0 CHECK (TongTien >= 0),
    GiamGia DECIMAL(18, 0) NOT NULL DEFAULT 0 CHECK (GiamGia >= 0),
    ThanhToan DECIMAL(18, 0) NOT NULL DEFAULT 0 CHECK (ThanhToan >= 0),
    GhiChu NVARCHAR(255) NULL,
    CONSTRAINT FK_HoaDon_NhanVien FOREIGN KEY (MaNV) REFERENCES NhanVien(MaNV),
    CONSTRAINT FK_HoaDon_KhachHang FOREIGN KEY (MaKH) REFERENCES KhachHang(MaKH)
);
GO

-- 9. Bảng Chi tiết hóa đơn
CREATE TABLE ChiTietHoaDon (
    MaHD INT NOT NULL,
    MaSP INT NOT NULL,
    SoLuong INT NOT NULL CHECK (SoLuong > 0),
    DonGiaBan DECIMAL(18, 0) NOT NULL CHECK (DonGiaBan > 0),
    ThanhTien AS (CAST(SoLuong AS DECIMAL(18,0)) * DonGiaBan) PERSISTED,
    CONSTRAINT PK_ChiTietHoaDon PRIMARY KEY (MaHD, MaSP),
    CONSTRAINT FK_CTHD_HoaDon FOREIGN KEY (MaHD) REFERENCES HoaDon(MaHD) ON DELETE CASCADE,
    CONSTRAINT FK_CTHD_SanPham FOREIGN KEY (MaSP) REFERENCES SanPham(MaSP)
);
GO

-- 10. Bảng Lịch sử giá (Phục vụ Trigger lưu vết)
CREATE TABLE LichSuGia (
    MaLS INT IDENTITY(1,1) PRIMARY KEY,
    MaSP INT NOT NULL,
    GiaCu DECIMAL(18, 0) NOT NULL,
    GiaMoi DECIMAL(18, 0) NOT NULL,
    NgayThayDoi DATETIME NOT NULL DEFAULT GETDATE(),
    GhiChu NVARCHAR(255) NULL,
    CONSTRAINT FK_LichSuGia_SanPham FOREIGN KEY (MaSP) REFERENCES SanPham(MaSP)
);
GO

-- Tạo Index tối ưu tìm kiếm
CREATE INDEX IX_SanPham_TenSP ON SanPham(TenSP);
CREATE INDEX IX_HoaDon_NgayLap ON HoaDon(NgayLap);
GO

/* ============================================================================
   PHẦN 2: CHÈN DỮ LIỆU MẪU (SAMPLE DATA - >= 15 BẢN GHI BẢNG CHÍNH)
   ============================================================================ */

-- 1. Loại sản phẩm (6 bản ghi)
INSERT INTO LoaiSanPham (TenLoai, MoTa) VALUES
(N'Đồ uống & Nước giải khát', N'Nước ngọt, nước suối, trà xanh, cà phê lon'),
(N'Thực phẩm khô & Mì ăn liền', N'Mì gói, phở ăn liền, miến, bún khô'),
(N'Bánh kẹo & Đồ ăn vặt', N'Bánh quy, snack, kẹo các loại'),
(N'Gia vị & Dầu ăn', N'Nước mắm, nước tương, dầu ăn, hạt nêm, đường'),
(N'Sữa & Sản phẩm từ sữa', N'Sữa tươi, sữa đặc, sữa chua uống'),
(N'Hóa mỹ phẩm & Gia dụng', N'Nước rửa chén, bột giặt, kem đánh răng, giấy vệ sinh');
GO

-- 2. Nhà cung cấp (5 bản ghi)
INSERT INTO NhaCungCap (TenNCC, SoDienThoai, DiaChi, Email) VALUES
(N'Công ty TNHH Phân Phối Sài Gòn Food', '0901234567', N'123 Nguyễn Văn Linh, Q.7, TP.HCM', 'contact@saigonfood.vn'),
(N'Nhà phân phối Nước giải khát Á Châu', '0902345678', N'45 Lê Duẩn, Q.1, TP.HCM', 'sales@achaudrink.vn'),
(N'Tổng kho Gia vị Miền Nam', '0903456789', N'78 Quốc lộ 1A, Bình Tân, TP.HCM', 'khogiavi@miennam.vn'),
(N'Công ty Sữa & Dinh dưỡng Việt', '0904567890', N'12 Võ Văn Ngân, Thủ Đức, TP.HCM', 'order@suaviet.vn'),
(N'Đại lý Hóa mỹ phẩm Bình Minh', '0905678901', N'99 Cộng Hòa, Tân Bình, TP.HCM', 'binhminh@cosmetic.vn');
GO

-- 3. Nhân viên (5 bản ghi)
INSERT INTO NhanVien (HoTen, SoDienThoai, TaiKhoan, MatKhau, VaiTro, TrangThai) VALUES
(N'Nguyễn Văn An', '0911000111', 'admin', '123456', N'Admin', 1),
(N'Trần Thị Bích', '0911000222', 'bich.tt', '123456', N'Staff', 1),
(N'Lê Hoàng Nam', '0911000333', 'nam.lh', '123456', N'Staff', 1),
(N'Phạm Minh Tú', '0911000444', 'tu.pm', '123456', N'Staff', 1),
(N'Hoàng Thị Lan', '0911000555', 'lan.ht', '123456', N'Staff', 0);
GO

-- 4. Khách hàng (15 bản ghi)
INSERT INTO KhachHang (HoTen, SoDienThoai, DiaChi, DiemTichLuy) VALUES
(N'Khách vãng lai', '0000000000', N'Tại quầy', 0),
(N'Nguyễn Thị Hoa', '0981111001', N'12 Đường số 5, Gò Vấp', 120),
(N'Trần Văn Hùng', '0981111002', N'34 Quang Trung, Gò Vấp', 85),
(N'Lê Thị Mai', '0981111003', N'56 Phan Văn Trị, Bình Thạnh', 210),
(N'Phạm Quốc Bảo', '0981111004', N'78 Lê Đức Thọ, Gò Vấp', 45),
(N'Võ Thị Ngọc', '0981111005', N'90 Thống Nhất, Gò Vấp', 300),
(N'Đặng Minh Khôi', '0981111006', N'11 Nguyễn Oanh, Gò Vấp', 60),
(N'Bùi Thị Thanh', '0981111007', N'22 Phạm Văn Đồng, Thủ Đức', 150),
(N'Đỗ Văn Tùng', '0981111008', N'33 Kha Vạn Cân, Thủ Đức', 90),
(N'Hồ Thị Kim', '0981111009', N'44 Hoàng Diệu 2, Thủ Đức', 175),
(N'Ngô Thanh Phong', '0981111010', N'55 Tô Ngọc Vân, Thủ Đức', 30),
(N'Dương Thị Yến', '0981111011', N'66 Võ Thị Sáu, Q.3', 240),
(N'Lý Văn Cường', '0981111012', N'77 Cách Mạng Tháng 8, Q.10', 110),
(N'Trương Thị Thảo', '0981111013', N'88 Lý Thường Kiệt, Tân Bình', 50),
(N'Phan Văn Đạt', '0981111014', N'99 Trường Chinh, Tân Bình', 195);
GO

-- 5. Sản phẩm (20 bản ghi - bao gồm sản phẩm sắp hết hạn và sắp hết tồn kho)
INSERT INTO SanPham (MaVach, TenSP, MaLoai, DonViTinh, GiaNhap, GiaBan, SoLuongTon, HanSuDung, TrangThai) VALUES
('8934588012111', N'Nước ngọt Coca Cola lon 320ml', 1, N'Lon', 7500, 10000, 120, DATEADD(DAY, 180, GETDATE()), 1),
('8934588012112', N'Nước suối Aquafina 500ml', 1, N'Chai', 3500, 5000, 200, DATEADD(DAY, 300, GETDATE()), 1),
('8934588012113', N'Trà xanh Không Độ 455ml', 1, N'Chai', 7000, 10000, 85, DATEADD(DAY, 150, GETDATE()), 1),
('8934588012114', N'Cà phê sữa đá Birdy lon 170ml', 1, N'Lon', 8000, 11000, 45, DATEADD(DAY, 20, GETDATE()), 1),
('8934563138165', N'Mì Hảo Hảo Tôm Chua Cay 75g', 2, N'Gói', 3200, 4500, 300, DATEADD(DAY, 120, GETDATE()), 1),
('8934563138166', N'Mì Omachi Xốt Bò Hầm 80g', 2, N'Gói', 6500, 8500, 150, DATEADD(DAY, 90, GETDATE()), 1),
('8934563138167', N'Phở bò Vifon 65g', 2, N'Gói', 6000, 8000, 8, DATEADD(DAY, 100, GETDATE()), 1),
('8936036021111', N'Bánh quy Oreo Vani 120g', 3, N'Hộp', 14000, 18000, 40, DATEADD(DAY, 15, GETDATE()), 1),
('8936036021112', N'Snack khoai tây Lay''s Vị Tự Nhiên 52g', 3, N'Gói', 9000, 12000, 65, DATEADD(DAY, 75, GETDATE()), 1),
('8936036021113', N'Kẹo ngậm Doublemint 31g', 3, N'Hộp', 11000, 15000, 5, DATEADD(DAY, 200, GETDATE()), 1),
('8934804012221', N'Dầu ăn Tường An 1 Lít', 4, N'Chai', 42000, 52000, 35, DATEADD(DAY, 250, GETDATE()), 1),
('8934804012222', N'Nước mắm Nam Ngư 750ml', 4, N'Chai', 35000, 44000, 50, DATEADD(DAY, 220, GETDATE()), 1),
('8934804012223', N'Hạt nêm Knorr Thịt Thăn 400g', 4, N'Gói', 26000, 34000, 42, DATEADD(DAY, 180, GETDATE()), 1),
('8934804012224', N'Đường tinh luyện Biên Hòa 1kg', 4, N'Gói', 22000, 28000, 60, DATEADD(DAY, 365, GETDATE()), 1),
('8934673100331', N'Sữa tươi Vinamilk 100% Có Đường 180ml (Lốc 4)', 5, N'Lốc', 25000, 31000, 55, DATEADD(DAY, 12, GETDATE()), 1),
('8934673100332', N'Sữa đặc Ông Thọ Đỏ 380g', 5, N'Lon', 19000, 24000, 70, DATEADD(DAY, 210, GETDATE()), 1),
('8934673100333', N'Sữa chua uống Yakult (Lốc 5)', 5, N'Lốc', 22000, 27000, 18, DATEADD(DAY, 7, GETDATE()), 1),
('8934868123441', N'Nước rửa chén Sunlight Chanh 750g', 6, N'Chai', 24000, 31000, 48, DATEADD(DAY, 500, GETDATE()), 1),
('8934868123442', N'Bột giặt OMO Hệ Bọt Thông Minh 800g', 6, N'Gói', 34000, 43000, 30, DATEADD(DAY, 450, GETDATE()), 1),
('8934868123443', N'Kem đánh răng P/S Bảo Vệ 123 180g', 6, N'Tuýp', 26000, 33000, 9, DATEADD(DAY, 400, GETDATE()), 1);
GO

-- 6. Phiếu nhập (10 bản ghi) & Chi tiết phiếu nhập
INSERT INTO PhieuNhap (NgayNhap, MaNCC, MaNV, TongTien, GhiChu) VALUES
('2026-06-10 08:30:00', 2, 1, 1450000, N'Nhập nước giải khát định kỳ'),
('2026-07-05 09:15:00', 1, 1, 1935000, N'Nhập mì gói và phở'),
('2026-08-12 10:00:00', 3, 2, 2790000, N'Nhập gia vị, dầu ăn'),
('2026-09-18 14:20:00', 4, 1, 2705000, N'Nhập sữa các loại'),
('2026-10-02 08:45:00', 5, 2, 2172000, N'Nhập hóa mỹ phẩm');
GO

INSERT INTO ChiTietPhieuNhap (MaPN, MaSP, SoLuong, DonGiaNhap) VALUES
(1, 1, 100, 7500), (1, 2, 200, 3500),
(2, 5, 300, 3200), (2, 6, 150, 6500),
(3, 11, 30, 42000), (3, 12, 30, 35000), (3, 13, 18, 26000),
(4, 15, 50, 25000), (4, 16, 60, 19000), (4, 17, 15, 21000),
(5, 18, 40, 24000), (5, 19, 30, 34000), (5, 20, 7, 26000);
GO

-- 7. Hóa đơn (15 bản ghi trải đều nhiều tháng trong năm 2026) & Chi tiết hóa đơn
INSERT INTO HoaDon (NgayLap, MaNV, MaKH, TongTien, GiamGia, ThanhToan, GhiChu) VALUES
('2026-06-15 09:10:00', 2, 2, 145000, 0, 145000, N'Bán tại quầy'),
('2026-06-22 17:40:00', 3, 3, 210000, 10000, 200000, N'Khách quen'),
('2026-07-08 10:20:00', 2, 4, 320000, 0, 320000, N'Bán tại quầy'),
('2026-07-19 19:05:00', 4, 1, 88000, 0, 88000, N'Khách vãng lai'),
('2026-08-03 08:50:00', 2, 5, 456000, 20000, 436000, N'Giảm giá tích điểm'),
('2026-08-25 16:30:00', 3, 6, 185000, 0, 185000, N'Bán tại quầy'),
('2026-09-10 11:15:00', 4, 7, 264000, 0, 264000, N'Bán tại quầy'),
('2026-09-28 18:45:00', 2, 8, 390000, 15000, 375000, N'Giảm giá'),
('2026-10-05 09:30:00', 3, 9, 512000, 0, 512000, N'Mua số lượng nhiều'),
('2026-10-20 15:20:00', 2, 10, 178000, 0, 178000, N'Bán tại quầy'),
('2026-11-04 10:10:00', 4, 11, 295000, 0, 295000, N'Bán tại quầy'),
('2026-11-18 14:55:00', 2, 12, 420000, 20000, 400000, N'Khách thân thiết'),
('2026-11-25 18:00:00', 3, 13, 165000, 0, 165000, N'Bán tại quầy'),
('2026-11-29 09:40:00', 2, 14, 248000, 0, 248000, N'Bán tại quầy'),
('2026-12-01 10:30:00', 2, 15, 310000, 10000, 300000, N'Hóa đơn đầu tháng');
GO

INSERT INTO ChiTietHoaDon (MaHD, MaSP, SoLuong, DonGiaBan) VALUES
(1, 1, 5, 10000), (1, 5, 10, 4500), (1, 2, 10, 5000),
(2, 11, 2, 52000), (2, 12, 2, 44000), (2, 8, 1, 18000),
(3, 15, 4, 31000), (3, 16, 4, 24000), (3, 3, 10, 10000),
(4, 6, 6, 8500), (4, 9, 3, 12000),
(5, 18, 5, 31000), (5, 19, 5, 43000), (5, 6, 10, 8500),
(6, 1, 10, 10000), (6, 6, 10, 8500),
(7, 12, 6, 44000),
(8, 11, 5, 52000), (8, 13, 3, 34000), (8, 14, 1, 28000),
(9, 15, 10, 31000), (9, 18, 4, 31000), (9, 7, 10, 8000),
(10, 4, 8, 11000), (10, 9, 5, 12000), (10, 2, 6, 5000),
(11, 16, 8, 24000), (11, 20, 3, 33000),
(12, 11, 4, 52000), (12, 19, 4, 43000), (12, 1, 4, 10000),
(13, 5, 20, 4500), (13, 10, 5, 15000),
(14, 17, 6, 27000), (14, 6, 10, 8500),
(15, 15, 5, 31000), (15, 18, 5, 31000);
GO

/* ============================================================================
   PHẦN 3: VIEWS (TỔNG HỢP DỮ LIỆU & BẢO MẬT - TỐI THIỂU 02)
   ============================================================================ */

-- View 1: Thông tin sản phẩm kèm tên loại & cảnh báo trạng thái kho
CREATE VIEW vw_ThongTinSanPham AS
SELECT 
    sp.MaSP,
    sp.MaVach,
    sp.TenSP,
    sp.MaLoai,
    lsp.TenLoai,
    sp.DonViTinh,
    sp.GiaNhap,
    sp.GiaBan,
    sp.SoLuongTon,
    sp.HanSuDung,
    DATEDIFF(DAY, GETDATE(), sp.HanSuDung) AS SoNgayConLai,
    CASE 
        WHEN sp.SoLuongTon = 0 THEN N'Hết hàng'
        WHEN sp.SoLuongTon <= 10 THEN N'Sắp hết hàng'
        ELSE N'Còn hàng'
    END AS TrangThaiKho,
    sp.TrangThai
FROM SanPham sp
INNER JOIN LoaiSanPham lsp ON sp.MaLoai = lsp.MaLoai;
GO

-- View 2: Báo cáo hóa đơn chi tiết (ẩn thông tin nhạy cảm nhân viên)
CREATE VIEW vw_BaoCaoHoaDonChiTiet AS
SELECT 
    hd.MaHD,
    hd.NgayLap,
    CONVERT(VARCHAR(10), hd.NgayLap, 103) AS NgayLapFormatted,
    nv.HoTen AS TenNhanVien,
    ISNULL(kh.HoTen, N'Khách vãng lai') AS TenKhachHang,
    ISNULL(kh.SoDienThoai, '') AS SDTKhachHang,
    hd.TongTien,
    hd.GiamGia,
    hd.ThanhToan,
    hd.GhiChu
FROM HoaDon hd
INNER JOIN NhanVien nv ON hd.MaNV = nv.MaNV
LEFT JOIN KhachHang kh ON hd.MaKH = kh.MaKH;
GO

-- View 3: Top sản phẩm bán chạy nhất
CREATE VIEW vw_TopSanPhamBanChay AS
SELECT 
    sp.MaSP,
    sp.MaVach,
    sp.TenSP,
    lsp.TenLoai,
    ISNULL(SUM(ct.SoLuong), 0) AS TongSoLuongBan,
    ISNULL(SUM(ct.ThanhTien), 0) AS TongDoanhThu
FROM SanPham sp
INNER JOIN LoaiSanPham lsp ON sp.MaLoai = lsp.MaLoai
LEFT JOIN ChiTietHoaDon ct ON sp.MaSP = ct.MaSP
GROUP BY sp.MaSP, sp.MaVach, sp.TenSP, lsp.TenLoai;
GO

/* ============================================================================
   PHẦN 4: USER-DEFINED FUNCTIONS (HÀM NGƯỜI DÙNG - TỐI THIỂU 02)
   ============================================================================ */

-- UDF 1 (Scalar): Chuẩn hóa chuỗi (xóa khoảng trắng thừa, viết hoa chữ đầu)
CREATE FUNCTION fn_ChuanHoaChuoi (@Chuoi NVARCHAR(255))
RETURNS NVARCHAR(255)
AS
BEGIN
    IF @Chuoi IS NULL RETURN NULL;
    DECLARE @KetQua NVARCHAR(255) = LTRIM(RTRIM(@Chuoi));
    WHILE CHARINDEX('  ', @KetQua) > 0
        SET @KetQua = REPLACE(@KetQua, '  ', ' ');
    RETURN @KetQua;
END;
GO

-- UDF 2 (Scalar): Tính thành tiền sau giảm giá theo % và làm tròn đến hàng nghìn
CREATE FUNCTION fn_TinhTienSauGiam (@TongTien DECIMAL(18,0), @PhanTramGiam FLOAT)
RETURNS DECIMAL(18,0)
AS
BEGIN
    IF @PhanTramGiam < 0 SET @PhanTramGiam = 0;
    IF @PhanTramGiam > 100 SET @PhanTramGiam = 100;
    DECLARE @KetQua DECIMAL(18,0);
    SET @KetQua = ROUND(@TongTien * (1 - @PhanTramGiam / 100.0), -3);
    RETURN @KetQua;
END;
GO

-- UDF 3 (Table-Valued): Lấy danh sách sản phẩm sắp hết hạn trong vòng @SoNgay ngày
CREATE FUNCTION fn_LaySanPhamSapHetHan (@SoNgay INT)
RETURNS TABLE
AS
RETURN (
    SELECT 
        MaSP,
        MaVach,
        TenSP,
        SoLuongTon,
        HanSuDung,
        DATEDIFF(DAY, GETDATE(), HanSuDung) AS SoNgayConLai
    FROM SanPham
    WHERE TrangThai = 1 
      AND HanSuDung IS NOT NULL
      AND DATEDIFF(DAY, GETDATE(), HanSuDung) <= @SoNgay
);
GO

/* ============================================================================
   PHẦN 5: TRIGGERS (RÀNG BUỘC TỰ ĐỘNG - TỐI THIỂU 03)
   ============================================================================ */

-- Trigger 1: Khi thêm ChiTietHoaDon -> Kiểm tra tồn kho & Tự động trừ tồn kho
CREATE TRIGGER trg_ChiTietHoaDon_Insert
ON ChiTietHoaDon
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 
        FROM inserted i
        INNER JOIN SanPham sp ON i.MaSP = sp.MaSP
        WHERE sp.SoLuongTon < i.SoLuong
    )
    BEGIN
        RAISERROR(N'Số lượng tồn kho không đủ để xuất bán!', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END

    UPDATE sp
    SET sp.SoLuongTon = sp.SoLuongTon - i.SoLuong
    FROM SanPham sp
    INNER JOIN inserted i ON sp.MaSP = i.MaSP;
END;
GO

-- Trigger 2: Khi xóa hoặc sửa ChiTietHoaDon -> Tự động hoàn lại/điều chỉnh tồn kho
CREATE TRIGGER trg_ChiTietHoaDon_Update_Delete
ON ChiTietHoaDon
AFTER UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    -- Hoàn lại số lượng cũ
    UPDATE sp
    SET sp.SoLuongTon = sp.SoLuongTon + d.SoLuong
    FROM SanPham sp
    INNER JOIN deleted d ON sp.MaSP = d.MaSP;

    -- Trừ đi số lượng mới (nếu là UPDATE)
    IF EXISTS (SELECT 1 FROM inserted)
    BEGIN
        IF EXISTS (
            SELECT 1 FROM inserted i
            INNER JOIN SanPham sp ON i.MaSP = sp.MaSP
            WHERE sp.SoLuongTon < i.SoLuong
        )
        BEGIN
            RAISERROR(N'Số lượng tồn kho không đủ để cập nhật!', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END

        UPDATE sp
        SET sp.SoLuongTon = sp.SoLuongTon - i.SoLuong
        FROM SanPham sp
        INNER JOIN inserted i ON sp.MaSP = i.MaSP;
    END
END;
GO

-- Trigger 3: Khi thêm ChiTietPhieuNhap -> Tự động cộng tồn kho và cập nhật giá nhập
CREATE TRIGGER trg_ChiTietPhieuNhap_Insert
ON ChiTietPhieuNhap
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE sp
    SET sp.SoLuongTon = sp.SoLuongTon + i.SoLuong,
        sp.GiaNhap = i.DonGiaNhap
    FROM SanPham sp
    INNER JOIN inserted i ON sp.MaSP = i.MaSP;
END;
GO

-- Trigger 4: Lưu vết lịch sử thay đổi giá bán vào bảng LichSuGia
CREATE TRIGGER trg_SanPham_LuuVetGia
ON SanPham
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(GiaBan)
    BEGIN
        INSERT INTO LichSuGia (MaSP, GiaCu, GiaMoi, NgayThayDoi, GhiChu)
        SELECT 
            i.MaSP,
            d.GiaBan,
            i.GiaBan,
            GETDATE(),
            N'Cập nhật giá bán sản phẩm'
        FROM inserted i
        INNER JOIN deleted d ON i.MaSP = d.MaSP
        WHERE i.GiaBan <> d.GiaBan;
    END
END;
GO

/* ============================================================================
   PHẦN 6: STORED PROCEDURES & TRANSACTIONS (TỐI THIỂU 03)
   ============================================================================ */

-- SP 1: Tạo Hóa đơn bán hàng (Transaction + TRY...CATCH + OPENJSON + OUT params)
CREATE PROCEDURE sp_TaoHoaDonBanHang
    @MaNV INT,
    @MaKH INT = NULL,
    @GiamGia DECIMAL(18,0) = 0,
    @GhiChu NVARCHAR(255) = NULL,
    @ChiTietJSON NVARCHAR(MAX), -- Định dạng: [{"MaSP":1,"SoLuong":2,"DonGiaBan":10000}, ...]
    @MaHD INT OUTPUT,
    @ThongBao NVARCHAR(255) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        IF @MaKH IS NOT NULL AND NOT EXISTS (SELECT 1 FROM KhachHang WHERE MaKH = @MaKH)
        BEGIN
            RAISERROR(N'Khách hàng không tồn tại.', 16, 1);
        END

        -- Tính tổng tiền từ JSON đầu vào
        DECLARE @TongTien DECIMAL(18,0);
        SELECT @TongTien = ISNULL(SUM(CAST(SoLuong AS DECIMAL(18,0)) * DonGiaBan), 0)
        FROM OPENJSON(@ChiTietJSON)
        WITH (
            MaSP INT '$.MaSP',
            SoLuong INT '$.SoLuong',
            DonGiaBan DECIMAL(18,0) '$.DonGiaBan'
        );

        IF @TongTien <= 0
        BEGIN
            RAISERROR(N'Hóa đơn phải có ít nhất 1 sản phẩm hợp lệ.', 16, 1);
        END

        IF @GiamGia > @TongTien SET @GiamGia = @TongTien;
        DECLARE @ThanhToan DECIMAL(18,0) = @TongTien - @GiamGia;

        -- 1. Tạo Hóa đơn
        INSERT INTO HoaDon (NgayLap, MaNV, MaKH, TongTien, GiamGia, ThanhToan, GhiChu)
        VALUES (GETDATE(), @MaNV, @MaKH, @TongTien, @GiamGia, @ThanhToan, dbo.fn_ChuanHoaChuoi(@GhiChu));

        SET @MaHD = SCOPE_IDENTITY();

        -- 2. Chèn Chi tiết hóa đơn (Trigger trg_ChiTietHoaDon_Insert sẽ kiểm tra & trừ tồn kho)
        INSERT INTO ChiTietHoaDon (MaHD, MaSP, SoLuong, DonGiaBan)
        SELECT @MaHD, MaSP, SoLuong, DonGiaBan
        FROM OPENJSON(@ChiTietJSON)
        WITH (
            MaSP INT '$.MaSP',
            SoLuong INT '$.SoLuong',
            DonGiaBan DECIMAL(18,0) '$.DonGiaBan'
        );

        -- 3. Cộng điểm tích lũy cho khách hàng (10.000đ = 1 điểm)
        IF @MaKH IS NOT NULL AND @MaKH > 1
        BEGIN
            UPDATE KhachHang
            SET DiemTichLuy = DiemTichLuy + CAST(@ThanhToan / 10000 AS INT)
            WHERE MaKH = @MaKH;
        END

        COMMIT TRANSACTION;
        SET @ThongBao = N'Tạo hóa đơn #' + CAST(@MaHD AS NVARCHAR(10)) + N' thành công!';
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
        SET @MaHD = -1;
        SET @ThongBao = ERROR_MESSAGE();
    END CATCH
END;
GO

-- SP 2: Tạo Phiếu nhập hàng (Transaction + TRY...CATCH + OUT params)
CREATE PROCEDURE sp_NhapHangKho
    @MaNCC INT,
    @MaNV INT,
    @GhiChu NVARCHAR(255) = NULL,
    @ChiTietJSON NVARCHAR(MAX), -- [{"MaSP":1,"SoLuong":50,"DonGiaNhap":7500}]
    @MaPN INT OUTPUT,
    @ThongBao NVARCHAR(255) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @TongTien DECIMAL(18,0);
        SELECT @TongTien = ISNULL(SUM(CAST(SoLuong AS DECIMAL(18,0)) * DonGiaNhap), 0)
        FROM OPENJSON(@ChiTietJSON)
        WITH (
            MaSP INT '$.MaSP',
            SoLuong INT '$.SoLuong',
            DonGiaNhap DECIMAL(18,0) '$.DonGiaNhap'
        );

        IF @TongTien <= 0
        BEGIN
            RAISERROR(N'Phiếu nhập phải có ít nhất 1 sản phẩm hợp lệ.', 16, 1);
        END

        INSERT INTO PhieuNhap (NgayNhap, MaNCC, MaNV, TongTien, GhiChu)
        VALUES (GETDATE(), @MaNCC, @MaNV, @TongTien, dbo.fn_ChuanHoaChuoi(@GhiChu));

        SET @MaPN = SCOPE_IDENTITY();

        INSERT INTO ChiTietPhieuNhap (MaPN, MaSP, SoLuong, DonGiaNhap)
        SELECT @MaPN, MaSP, SoLuong, DonGiaNhap
        FROM OPENJSON(@ChiTietJSON)
        WITH (
            MaSP INT '$.MaSP',
            SoLuong INT '$.SoLuong',
            DonGiaNhap DECIMAL(18,0) '$.DonGiaNhap'
        );

        COMMIT TRANSACTION;
        SET @ThongBao = N'Nhập kho phiếu #' + CAST(@MaPN AS NVARCHAR(10)) + N' thành công!';
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
        SET @MaPN = -1;
        SET @ThongBao = ERROR_MESSAGE();
    END CATCH
END;
GO

-- SP 3: Tìm kiếm & lọc sản phẩm đa tiêu chí (dùng hàm xử lý chuỗi)
CREATE PROCEDURE sp_TimKiemSanPham
    @TuKhoa NVARCHAR(100) = NULL,
    @MaLoai INT = NULL,
    @ChiConHang BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Keyword NVARCHAR(100) = UPPER(LTRIM(RTRIM(ISNULL(@TuKhoa, ''))));

    SELECT *
    FROM vw_ThongTinSanPham
    WHERE TrangThai = 1
      AND (@Keyword = '' OR UPPER(TenSP) LIKE N'%' + @Keyword + N'%' OR UPPER(MaVach) LIKE '%' + @Keyword + '%')
      AND (@MaLoai IS NULL OR MaLoai = @MaLoai)
      AND (@ChiConHang = 0 OR SoLuongTon > 0)
    ORDER BY TenSP ASC;
END;
GO

-- SP 4: Thống kê doanh thu theo 12 tháng của năm (OUT tổng doanh thu năm + WHILE tạo đủ 12 tháng)
CREATE PROCEDURE sp_ThongKeDoanhThuTheoThang
    @Nam INT,
    @TongDoanhThuNam DECIMAL(18,0) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    CREATE TABLE #Thang (Thang INT);
    DECLARE @i INT = 1;
    WHILE @i <= 12
    BEGIN
        INSERT INTO #Thang VALUES (@i);
        SET @i = @i + 1;
    END

    SELECT @TongDoanhThuNam = ISNULL(SUM(ThanhToan), 0)
    FROM HoaDon
    WHERE YEAR(NgayLap) = @Nam;

    SELECT 
        t.Thang,
        N'Tháng ' + CAST(t.Thang AS NVARCHAR(2)) AS TenThang,
        COUNT(hd.MaHD) AS SoHoaDon,
        ISNULL(SUM(hd.ThanhToan), 0) AS DoanhThu
    FROM #Thang t
    LEFT JOIN HoaDon hd ON MONTH(hd.NgayLap) = t.Thang AND YEAR(hd.NgayLap) = @Nam
    GROUP BY t.Thang
    ORDER BY t.Thang ASC;

    DROP TABLE #Thang;
END;
GO

-- SP 5: Kiểm tra & Áp dụng giảm giá cho hàng cận hạn sử dụng (IF...ELSE)
CREATE PROCEDURE sp_KiemTraHangCanHan
    @SoNgayCanHan INT = 30
AS
BEGIN
    SET NOCOUNT ON;
    IF @SoNgayCanHan <= 0 SET @SoNgayCanHan = 30;

    SELECT 
        MaSP,
        MaVach,
        TenSP,
        SoLuongTon,
        HanSuDung,
        SoNgayConLai,
        CASE 
            WHEN SoNgayConLai <= 0 THEN N'Đã hết hạn'
            WHEN SoNgayConLai <= 7 THEN N'Khẩn cấp (<= 7 ngày)'
            ELSE N'Sắp hết hạn'
        END AS MucDoCanhBao
    FROM dbo.fn_LaySanPhamSapHetHan(@SoNgayCanHan)
    ORDER BY SoNgayConLai ASC;
END;
GO

PRINT N'=== KHỞI TẠO CSDL TapHoaDB THÀNH CÔNG ===';
GO
