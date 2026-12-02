import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { createInitialDatabase } from '../data/mockDatabase';
import { getDaysUntilExpiry, normalizeText } from '../utils/formatters';

const STORAGE_KEY = 'taphoa_mock_db_v1';
const USER_KEY = 'taphoa_current_user_v1';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return createInitialDatabase();
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return null;
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error(e);
    }
  }, [db]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(USER_KEY);
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2800 ? null : prev));
    }, 3000);
  };

  // --- AUTH ---
  const login = (taiKhoan, matKhau) => {
    const user = db.NhanVien.find(
      (nv) => nv.TaiKhoan.toLowerCase() === taiKhoan.trim().toLowerCase() && nv.MatKhau === matKhau
    );
    if (!user) {
      return { ok: false, message: 'Tài khoản hoặc mật khẩu không chính xác!' };
    }
    if (!user.TrangThai) {
      return { ok: false, message: 'Tài khoản này đã ngừng hoạt động!' };
    }
    const safeUser = {
      MaNV: user.MaNV,
      HoTen: user.HoTen,
      TaiKhoan: user.TaiKhoan,
      VaiTro: user.VaiTro,
      SoDienThoai: user.SoDienThoai,
    };
    setCurrentUser(safeUser);
    showToast(`Xin chào ${user.HoTen} (${user.VaiTro === 'Admin' ? 'Chủ cửa hàng' : 'Thu ngân'})!`);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const resetDemoData = () => {
    const fresh = createInitialDatabase();
    setDb(fresh);
    showToast('Đã khôi phục dữ liệu mẫu gốc thành công!');
  };

  // --- COMPUTED VIEWS (Tương ứng SQL Views) ---
  // vw_ThongTinSanPham
  const vwThongTinSanPham = useMemo(() => {
    return db.SanPham.map((sp) => {
      const loai = db.LoaiSanPham.find((l) => l.MaLoai === Number(sp.MaLoai));
      const soNgayConLai = getDaysUntilExpiry(sp.HanSuDung);
      let trangThaiKho = 'Còn hàng';
      if (sp.SoLuongTon === 0) trangThaiKho = 'Hết hàng';
      else if (sp.SoLuongTon <= 10) trangThaiKho = 'Sắp hết hàng';

      return {
        ...sp,
        TenLoai: loai ? loai.TenLoai : 'Chưa phân loại',
        SoNgayConLai: soNgayConLai,
        TrangThaiKho: trangThaiKho,
      };
    });
  }, [db.SanPham, db.LoaiSanPham]);

  // vw_BaoCaoHoaDonChiTiet
  const vwBaoCaoHoaDonChiTiet = useMemo(() => {
    return [...db.HoaDon]
      .sort((a, b) => new Date(b.NgayLap) - new Date(a.NgayLap))
      .map((hd) => {
        const nv = db.NhanVien.find((n) => n.MaNV === hd.MaNV);
        const kh = db.KhachHang.find((k) => k.MaKH === hd.MaKH);
        const chiTiet = db.ChiTietHoaDon.filter((ct) => ct.MaHD === hd.MaHD).map((ct) => {
          const sp = db.SanPham.find((s) => s.MaSP === ct.MaSP);
          return {
            ...ct,
            TenSP: sp ? sp.TenSP : `SP #${ct.MaSP}`,
            DonViTinh: sp ? sp.DonViTinh : '',
          };
        });
        return {
          ...hd,
          TenNhanVien: nv ? nv.HoTen : 'Không rõ',
          TenKhachHang: kh ? kh.HoTen : 'Khách vãng lai',
          SDTKhachHang: kh ? kh.SoDienThoai : '',
          ChiTiet: chiTiet,
        };
      });
  }, [db.HoaDon, db.ChiTietHoaDon, db.NhanVien, db.KhachHang, db.SanPham]);

  // vw_TopSanPhamBanChay
  const vwTopSanPhamBanChay = useMemo(() => {
    return db.SanPham.map((sp) => {
      const loai = db.LoaiSanPham.find((l) => l.MaLoai === sp.MaLoai);
      const soldItems = db.ChiTietHoaDon.filter((ct) => ct.MaSP === sp.MaSP);
      const tongSoLuongBan = soldItems.reduce((sum, i) => sum + Number(i.SoLuong), 0);
      const tongDoanhThu = soldItems.reduce((sum, i) => sum + Number(i.ThanhTien), 0);
      return {
        MaSP: sp.MaSP,
        MaVach: sp.MaVach,
        TenSP: sp.TenSP,
        DonViTinh: sp.DonViTinh,
        TenLoai: loai ? loai.TenLoai : '',
        TongSoLuongBan: tongSoLuongBan,
        TongDoanhThu: tongDoanhThu,
      };
    }).sort((a, b) => b.TongDoanhThu - a.TongDoanhThu);
  }, [db.SanPham, db.LoaiSanPham, db.ChiTietHoaDon]);

  // Danh sách Phiếu nhập chi tiết
  const danhSachPhieuNhap = useMemo(() => {
    return [...db.PhieuNhap]
      .sort((a, b) => new Date(b.NgayNhap) - new Date(a.NgayNhap))
      .map((pn) => {
        const ncc = db.NhaCungCap.find((n) => n.MaNCC === pn.MaNCC);
        const nv = db.NhanVien.find((u) => u.MaNV === pn.MaNV);
        const chiTiet = db.ChiTietPhieuNhap.filter((ct) => ct.MaPN === pn.MaPN).map((ct) => {
          const sp = db.SanPham.find((s) => s.MaSP === ct.MaSP);
          return {
            ...ct,
            TenSP: sp ? sp.TenSP : `SP #${ct.MaSP}`,
            DonViTinh: sp ? sp.DonViTinh : '',
          };
        });
        return {
          ...pn,
          TenNCC: ncc ? ncc.TenNCC : 'Không rõ',
          TenNhanVien: nv ? nv.HoTen : 'Không rõ',
          ChiTiet: chiTiet,
        };
      });
  }, [db.PhieuNhap, db.ChiTietPhieuNhap, db.NhaCungCap, db.NhanVien, db.SanPham]);

  // --- STORED PROCEDURES & TRIGGERS SIMULATION ---

  // SP 1: sp_TaoHoaDonBanHang + trg_ChiTietHoaDon_Insert
  const taoHoaDonBanHang = ({ MaKH, GiamGia = 0, GhiChu = '', ChiTiet = [] }) => {
    if (!ChiTiet.length) {
      showToast('Giỏ hàng trống, vui lòng chọn ít nhất 1 sản phẩm!', 'error');
      return { ok: false };
    }

    // Kiểm tra tồn kho trước (giống Trigger)
    for (const item of ChiTiet) {
      const sp = db.SanPham.find((s) => s.MaSP === item.MaSP);
      if (!sp || sp.SoLuongTon < item.SoLuong) {
        showToast(`Sản phẩm "${sp ? sp.TenSP : item.MaSP}" không đủ tồn kho!`, 'error');
        return { ok: false };
      }
    }

    const tongTien = ChiTiet.reduce((s, i) => s + Number(i.SoLuong) * Number(i.DonGiaBan), 0);
    const giam = Math.min(tongTien, Math.max(0, Number(GiamGia) || 0));
    const thanhToan = tongTien - giam;
    const nextMaHD = db.HoaDon.length ? Math.max(...db.HoaDon.map((h) => h.MaHD)) + 1 : 1;

    const newHoaDon = {
      MaHD: nextMaHD,
      NgayLap: new Date().toISOString(),
      MaNV: currentUser ? currentUser.MaNV : 1,
      MaKH: MaKH ? Number(MaKH) : 1,
      TongTien: tongTien,
      GiamGia: giam,
      ThanhToan: thanhToan,
      GhiChu: normalizeText(GhiChu) || 'Bán tại quầy',
    };

    const newChiTiet = ChiTiet.map((ct) => ({
      MaHD: nextMaHD,
      MaSP: ct.MaSP,
      SoLuong: Number(ct.SoLuong),
      DonGiaBan: Number(ct.DonGiaBan),
      ThanhTien: Number(ct.SoLuong) * Number(ct.DonGiaBan),
    }));

    setDb((prev) => ({
      ...prev,
      HoaDon: [...prev.HoaDon, newHoaDon],
      ChiTietHoaDon: [...prev.ChiTietHoaDon, ...newChiTiet],
      SanPham: prev.SanPham.map((sp) => {
        const sold = newChiTiet.find((c) => c.MaSP === sp.MaSP);
        return sold ? { ...sp, SoLuongTon: sp.SoLuongTon - sold.SoLuong } : sp;
      }),
      KhachHang: prev.KhachHang.map((kh) => {
        if (kh.MaKH === Number(MaKH) && kh.MaKH > 1) {
          return { ...kh, DiemTichLuy: kh.DiemTichLuy + Math.floor(thanhToan / 10000) };
        }
        return kh;
      }),
    }));

    showToast(`Tạo hóa đơn #${nextMaHD} thành công!`);
    return { ok: true, MaHD: nextMaHD, hoaDon: newHoaDon, chiTiet: newChiTiet };
  };

  // Xóa/Hủy hóa đơn -> Trigger hoàn lại tồn kho
  const huyHoaDon = (maHD) => {
    const cts = db.ChiTietHoaDon.filter((c) => c.MaHD === maHD);
    setDb((prev) => ({
      ...prev,
      HoaDon: prev.HoaDon.filter((h) => h.MaHD !== maHD),
      ChiTietHoaDon: prev.ChiTietHoaDon.filter((c) => c.MaHD !== maHD),
      SanPham: prev.SanPham.map((sp) => {
        const item = cts.find((c) => c.MaSP === sp.MaSP);
        return item ? { ...sp, SoLuongTon: sp.SoLuongTon + item.SoLuong } : sp;
      }),
    }));
    showToast(`Đã hủy hóa đơn #${maHD} và hoàn trả tồn kho!`);
  };

  // SP 2: sp_NhapHangKho + trg_ChiTietPhieuNhap_Insert
  const nhapHangKho = ({ MaNCC, GhiChu = '', ChiTiet = [] }) => {
    if (!MaNCC || !ChiTiet.length) {
      showToast('Vui lòng chọn nhà cung cấp và ít nhất 1 mặt hàng!', 'error');
      return { ok: false };
    }
    const nextMaPN = db.PhieuNhap.length ? Math.max(...db.PhieuNhap.map((p) => p.MaPN)) + 1 : 1;
    const tongTien = ChiTiet.reduce((s, i) => s + Number(i.SoLuong) * Number(i.DonGiaNhap), 0);

    const newPN = {
      MaPN: nextMaPN,
      NgayNhap: new Date().toISOString(),
      MaNCC: Number(MaNCC),
      MaNV: currentUser ? currentUser.MaNV : 1,
      TongTien: tongTien,
      GhiChu: normalizeText(GhiChu) || 'Nhập hàng bổ sung',
    };

    const newCT = ChiTiet.map((ct) => ({
      MaPN: nextMaPN,
      MaSP: Number(ct.MaSP),
      SoLuong: Number(ct.SoLuong),
      DonGiaNhap: Number(ct.DonGiaNhap),
      ThanhTien: Number(ct.SoLuong) * Number(ct.DonGiaNhap),
    }));

    setDb((prev) => ({
      ...prev,
      PhieuNhap: [...prev.PhieuNhap, newPN],
      ChiTietPhieuNhap: [...prev.ChiTietPhieuNhap, ...newCT],
      SanPham: prev.SanPham.map((sp) => {
        const imp = newCT.find((c) => c.MaSP === sp.MaSP);
        if (!imp) return sp;
        const nextGiaBan = sp.GiaBan < imp.DonGiaNhap ? imp.DonGiaNhap : sp.GiaBan;
        return {
          ...sp,
          SoLuongTon: sp.SoLuongTon + imp.SoLuong,
          GiaNhap: imp.DonGiaNhap,
          GiaBan: nextGiaBan,
        };
      }),
    }));

    showToast(`Nhập kho phiếu #${nextMaPN} thành công! Đã cộng tồn kho.`);
    return { ok: true, MaPN: nextMaPN };
  };

  // CRUD Sản phẩm + trg_SanPham_LuuVetGia
  const saveSanPham = (payload) => {
    const giaNhap = Number(payload.GiaNhap);
    const giaBan = Number(payload.GiaBan);
    if (giaBan < giaNhap) {
      showToast('Ràng buộc CHECK: Giá bán phải lớn hơn hoặc bằng Giá nhập!', 'error');
      return { ok: false };
    }
    const dupBarcode = db.SanPham.find(
      (s) => s.MaVach === payload.MaVach.trim() && s.MaSP !== payload.MaSP
    );
    if (dupBarcode) {
      showToast('Mã vạch đã tồn tại trên sản phẩm khác (Ràng buộc UNIQUE)!', 'error');
      return { ok: false };
    }

    if (payload.MaSP) {
      // Update
      const old = db.SanPham.find((s) => s.MaSP === payload.MaSP);
      setDb((prev) => {
        const nextLichSu = [...prev.LichSuGia];
        if (old && Number(old.GiaBan) !== giaBan) {
          const nextLS = nextLichSu.length ? Math.max(...nextLichSu.map((l) => l.MaLS)) + 1 : 1;
          nextLichSu.unshift({
            MaLS: nextLS,
            MaSP: old.MaSP,
            GiaCu: Number(old.GiaBan),
            GiaMoi: giaBan,
            NgayThayDoi: new Date().toISOString(),
            GhiChu: 'Trigger tự động lưu vết khi cập nhật giá bán',
          });
        }
        return {
          ...prev,
          LichSuGia: nextLichSu,
          SanPham: prev.SanPham.map((s) =>
            s.MaSP === payload.MaSP
              ? {
                  ...s,
                  ...payload,
                  TenSP: normalizeText(payload.TenSP),
                  MaLoai: Number(payload.MaLoai),
                  GiaNhap: giaNhap,
                  GiaBan: giaBan,
                  SoLuongTon: Number(payload.SoLuongTon),
                }
              : s
          ),
        };
      });
      showToast('Cập nhật sản phẩm thành công!');
    } else {
      // Insert
      const nextId = db.SanPham.length ? Math.max(...db.SanPham.map((s) => s.MaSP)) + 1 : 1;
      setDb((prev) => ({
        ...prev,
        SanPham: [
          ...prev.SanPham,
          {
            ...payload,
            MaSP: nextId,
            TenSP: normalizeText(payload.TenSP),
            MaLoai: Number(payload.MaLoai),
            GiaNhap: giaNhap,
            GiaBan: giaBan,
            SoLuongTon: Number(payload.SoLuongTon) || 0,
            TrangThai: payload.TrangThai ?? true,
          },
        ],
      }));
      showToast('Thêm sản phẩm mới thành công!');
    }
    return { ok: true };
  };

  const deleteSanPham = (maSP) => {
    const used =
      db.ChiTietHoaDon.some((c) => c.MaSP === maSP) ||
      db.ChiTietPhieuNhap.some((c) => c.MaSP === maSP);
    if (used) {
      setDb((prev) => ({
        ...prev,
        SanPham: prev.SanPham.map((s) => (s.MaSP === maSP ? { ...s, TrangThai: false } : s)),
      }));
      showToast('Sản phẩm đã có giao dịch phát sinh -> Đã chuyển sang Ngừng kinh doanh!', 'info');
      return;
    }
    setDb((prev) => ({
      ...prev,
      SanPham: prev.SanPham.filter((s) => s.MaSP !== maSP),
    }));
    showToast('Đã xóa sản phẩm!');
  };

  // CRUD Loại sản phẩm
  const saveLoaiSanPham = (payload) => {
    if (payload.MaLoai) {
      setDb((prev) => ({
        ...prev,
        LoaiSanPham: prev.LoaiSanPham.map((l) =>
          l.MaLoai === payload.MaLoai ? { ...l, TenLoai: normalizeText(payload.TenLoai), MoTa: payload.MoTa } : l
        ),
      }));
      showToast('Cập nhật loại sản phẩm thành công!');
    } else {
      const nextId = db.LoaiSanPham.length ? Math.max(...db.LoaiSanPham.map((l) => l.MaLoai)) + 1 : 1;
      setDb((prev) => ({
        ...prev,
        LoaiSanPham: [...prev.LoaiSanPham, { MaLoai: nextId, TenLoai: normalizeText(payload.TenLoai), MoTa: payload.MoTa }],
      }));
      showToast('Thêm loại sản phẩm thành công!');
    }
    return { ok: true };
  };

  // CRUD Khách hàng
  const saveKhachHang = (payload) => {
    const dup = db.KhachHang.find(
      (k) => k.SoDienThoai === payload.SoDienThoai.trim() && k.MaKH !== payload.MaKH
    );
    if (dup) {
      showToast('Số điện thoại khách hàng đã tồn tại!', 'error');
      return { ok: false };
    }
    if (payload.MaKH) {
      setDb((prev) => ({
        ...prev,
        KhachHang: prev.KhachHang.map((k) =>
          k.MaKH === payload.MaKH
            ? { ...k, ...payload, HoTen: normalizeText(payload.HoTen), DiemTichLuy: Number(payload.DiemTichLuy) || 0 }
            : k
        ),
      }));
      showToast('Cập nhật khách hàng thành công!');
    } else {
      const nextId = db.KhachHang.length ? Math.max(...db.KhachHang.map((k) => k.MaKH)) + 1 : 1;
      setDb((prev) => ({
        ...prev,
        KhachHang: [
          ...prev.KhachHang,
          { ...payload, MaKH: nextId, HoTen: normalizeText(payload.HoTen), DiemTichLuy: Number(payload.DiemTichLuy) || 0 },
        ],
      }));
      showToast('Thêm khách hàng mới thành công!');
    }
    return { ok: true };
  };

  // CRUD Nhà cung cấp
  const saveNhaCungCap = (payload) => {
    if (payload.MaNCC) {
      setDb((prev) => ({
        ...prev,
        NhaCungCap: prev.NhaCungCap.map((n) =>
          n.MaNCC === payload.MaNCC ? { ...n, ...payload, TenNCC: normalizeText(payload.TenNCC) } : n
        ),
      }));
      showToast('Cập nhật nhà cung cấp thành công!');
    } else {
      const nextId = db.NhaCungCap.length ? Math.max(...db.NhaCungCap.map((n) => n.MaNCC)) + 1 : 1;
      setDb((prev) => ({
        ...prev,
        NhaCungCap: [...prev.NhaCungCap, { ...payload, MaNCC: nextId, TenNCC: normalizeText(payload.TenNCC) }],
      }));
      showToast('Thêm nhà cung cấp mới thành công!');
    }
    return { ok: true };
  };

  // CRUD Nhân viên
  const saveNhanVien = (payload) => {
    const dupAcc = db.NhanVien.find(
      (u) => u.TaiKhoan.toLowerCase() === payload.TaiKhoan.trim().toLowerCase() && u.MaNV !== payload.MaNV
    );
    if (dupAcc) {
      showToast('Tên tài khoản đã tồn tại!', 'error');
      return { ok: false };
    }
    if (payload.MaNV) {
      setDb((prev) => ({
        ...prev,
        NhanVien: prev.NhanVien.map((u) =>
          u.MaNV === payload.MaNV ? { ...u, ...payload, HoTen: normalizeText(payload.HoTen) } : u
        ),
      }));
      showToast('Cập nhật nhân viên thành công!');
    } else {
      const nextId = db.NhanVien.length ? Math.max(...db.NhanVien.map((u) => u.MaNV)) + 1 : 1;
      setDb((prev) => ({
        ...prev,
        NhanVien: [
          ...prev.NhanVien,
          { ...payload, MaNV: nextId, HoTen: normalizeText(payload.HoTen), TrangThai: payload.TrangThai ?? true },
        ],
      }));
      showToast('Thêm nhân viên mới thành công!');
    }
    return { ok: true };
  };

  // SP 4: sp_ThongKeDoanhThuTheoThang
  const thongKeDoanhThuTheoThang = (nam) => {
    const yearNum = Number(nam);
    const months = Array.from({ length: 12 }, (_, idx) => {
      const thang = idx + 1;
      const hdThang = db.HoaDon.filter((hd) => {
        const d = new Date(hd.NgayLap);
        return d.getFullYear() === yearNum && d.getMonth() + 1 === thang;
      });
      return {
        Thang: thang,
        TenThang: `T${thang}`,
        SoHoaDon: hdThang.length,
        DoanhThu: hdThang.reduce((s, h) => s + Number(h.ThanhToan), 0),
      };
    });
    const tongDoanhThuNam = months.reduce((s, m) => s + m.DoanhThu, 0);
    return { months, tongDoanhThuNam };
  };

  return (
    <StoreContext.Provider
      value={{
        db,
        currentUser,
        toast,
        login,
        logout,
        resetDemoData,
        showToast,
        vwThongTinSanPham,
        vwBaoCaoHoaDonChiTiet,
        vwTopSanPhamBanChay,
        danhSachPhieuNhap,
        taoHoaDonBanHang,
        huyHoaDon,
        nhapHangKho,
        saveSanPham,
        deleteSanPham,
        saveLoaiSanPham,
        saveKhachHang,
        saveNhaCungCap,
        saveNhanVien,
        thongKeDoanhThuTheoThang,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
