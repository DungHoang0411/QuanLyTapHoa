# THIẾT KẾ CƠ SỞ DỮ LIỆU - QUẢN LÝ CỬA HÀNG TẠP HÓA

## 1. Sơ đồ Thực thể - Liên kết (ERD)

```mermaid
erDiagram
    LOAISANPHAM ||--o{ SANPHAM : "phan_loai"
    NHACUNGCAP ||--o{ PHIEUNHAP : "cung_cap"
    NHANVIEN ||--o{ PHIEUNHAP : "lap_phieu"
    PHIEUNHAP ||--|{ CHITIETPHIEUNHAP : "gom"
    SANPHAM ||--o{ CHITIETPHIEUNHAP : "duoc_nhap"
    NHANVIEN ||--o{ HOADON : "lap_hoa_don"
    KHACHHANG ||--o{ HOADON : "mua_hang"
    HOADON ||--|{ CHITIETHOADON : "gom"
    SANPHAM ||--o{ CHITIETHOADON : "duoc_ban"
    SANPHAM ||--o{ LICHSUGIA : "ghi_nhan"

    LOAISANPHAM {
        int MaLoai PK
        nvarchar TenLoai
        nvarchar MoTa
    }
    NHACUNGCAP {
        int MaNCC PK
        nvarchar TenNCC
        varchar SoDienThoai UK
        nvarchar DiaChi
        varchar Email
    }
    SANPHAM {
        int MaSP PK
        varchar MaVach UK
        nvarchar TenSP
        int MaLoai FK
        nvarchar DonViTinh
        decimal GiaNhap
        decimal GiaBan
        int SoLuongTon
        date HanSuDung
        bit TrangThai
    }
    NHANVIEN {
        int MaNV PK
        nvarchar HoTen
        varchar SoDienThoai UK
        varchar TaiKhoan UK
        varchar MatKhau
        nvarchar VaiTro
        bit TrangThai
    }
    KHACHHANG {
        int MaKH PK
        nvarchar HoTen
        varchar SoDienThoai UK
        nvarchar DiaChi
        int DiemTichLuy
    }
    PHIEUNHAP {
        int MaPN PK
        datetime NgayNhap
        int MaNCC FK
        int MaNV FK
        decimal TongTien
        nvarchar GhiChu
    }
    CHITIETPHIEUNHAP {
        int MaPN PK,FK
        int MaSP PK,FK
        int SoLuong
        decimal DonGiaNhap
        decimal ThanhTien
    }
    HOADON {
        int MaHD PK
        datetime NgayLap
        int MaNV FK
        int MaKH FK
        decimal TongTien
        decimal GiamGia
        decimal ThanhToan
        nvarchar GhiChu
    }
    CHITIETHOADON {
        int MaHD PK,FK
        int MaSP PK,FK
        int SoLuong
        decimal DonGiaBan
        decimal ThanhTien
    }
    LICHSUGIA {
        int MaLS PK
        int MaSP FK
        decimal GiaCu
        decimal GiaMoi
        datetime NgayThayDoi
        nvarchar GhiChu
    }
```

---

## 2. Mô hình Quan hệ & Chuẩn hóa 3NF

1. **LoaiSanPham** (<u>MaLoai</u>, TenLoai, MoTa)
2. **NhaCungCap** (<u>MaNCC</u>, TenNCC, SoDienThoai, DiaChi, Email)
3. **SanPham** (<u>MaSP</u>, MaVach, TenSP, *MaLoai*, DonViTinh, GiaNhap, GiaBan, SoLuongTon, HanSuDung, TrangThai)
4. **NhanVien** (<u>MaNV</u>, HoTen, SoDienThoai, TaiKhoan, MatKhau, VaiTro, TrangThai)
5. **KhachHang** (<u>MaKH</u>, HoTen, SoDienThoai, DiaChi, DiemTichLuy)
6. **PhieuNhap** (<u>MaPN</u>, NgayNhap, *MaNCC*, *MaNV*, TongTien, GhiChu)
7. **ChiTietPhieuNhap** (<u>*MaPN*</u>, <u>*MaSP*</u>, SoLuong, DonGiaNhap, ThanhTien)
8. **HoaDon** (<u>MaHD</u>, NgayLap, *MaNV*, *MaKH*, TongTien, GiamGia, ThanhToan, GhiChu)
9. **ChiTietHoaDon** (<u>*MaHD*</u>, <u>*MaSP*</u>, SoLuong, DonGiaBan, ThanhTien)
10. **LichSuGia** (<u>MaLS</u>, *MaSP*, GiaCu, GiaMoi, NgayThayDoi, GhiChu)

### Giải thích đạt chuẩn 3NF:
* **1NF:** Tất cả các thuộc tính đều mang giá trị đơn (nguyên tử), không có thuộc tính đa trị hay lặp nhóm.
* **2NF:** Mọi thuộc tính không khóa trong các bảng có khóa chính phức hợp (`ChiTietHoaDon`, `ChiTietPhieuNhap`) đều phụ thuộc hàm đầy đủ vào toàn bộ khóa chính (`(MaHD, MaSP)` và `(MaPN, MaSP)`).
* **3NF:** Không có phụ thuộc bắc cầu giữa các thuộc tính không khóa. Thông tin mô tả loại sản phẩm tách sang `LoaiSanPham`, thông tin nhà cung cấp tách sang `NhaCungCap`, thông tin khách hàng tách sang `KhachHang`. Giá tại thời điểm bán (`DonGiaBan`) và nhập (`DonGiaNhap`) được lưu riêng trong bảng chi tiết để giữ lịch sử giao dịch chính xác khi giá sản phẩm thay đổi về sau.
