import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import Modal from '../components/Modal';

export default function InvoicesPage() {
  const { currentUser, vwBaoCaoHoaDonChiTiet, huyHoaDon } = useStore();
  const isAdmin = currentUser?.VaiTro === 'Admin';

  const [search, setSearch] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return vwBaoCaoHoaDonChiTiet.filter((hd) => {
      if (!kw) return true;
      return (
        `hd${hd.MaHD}`.includes(kw) ||
        String(hd.MaHD).includes(kw) ||
        hd.TenKhachHang.toLowerCase().includes(kw) ||
        hd.SDTKhachHang.includes(kw) ||
        hd.TenNhanVien.toLowerCase().includes(kw)
      );
    });
  }, [vwBaoCaoHoaDonChiTiet, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3 className="text-2xl sm:text-3xl font-bold mb-1">Lịch sử Hóa đơn Bán hàng</h3>
          <p className="text-sm m-0" style={{ color: 'var(--ink-light)' }}>
            Truy vấn từ View vw_BaoCaoHoaDonChiTiet • Hỗ trợ hủy đơn hoàn trả tồn kho
          </p>
        </div>

        <div className="search-pill w-full sm:w-88">
          <i className="bx bx-search text-xl" style={{ color: 'var(--ink-light)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã HĐ, khách hàng, thu ngân..."
          />
        </div>
      </div>

      <div className="widget">
        <div className="overflow-x-auto">
          <table className="learnm-table text-sm tabular-nums">
            <thead>
              <tr>
                <th className="text-left">Mã HĐ</th>
                <th className="text-left">Ngày lập</th>
                <th className="text-left">Khách hàng</th>
                <th className="text-left">Thu ngân</th>
                <th className="text-right">Tiền hàng</th>
                <th className="text-right">Giảm giá</th>
                <th className="text-right">Thực thu</th>
                <th className="text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((hd) => (
                <tr key={hd.MaHD}>
                  <td>
                    <span className="code-badge">HD#{hd.MaHD}</span>
                  </td>
                  <td className="text-xs" style={{ color: 'var(--ink-light)' }}>
                    {formatDateTime(hd.NgayLap)}
                  </td>
                  <td>
                    <div className="font-bold">{hd.TenKhachHang}</div>
                    {hd.SDTKhachHang && hd.SDTKhachHang !== '0000000000' && (
                      <small style={{ color: 'var(--ink-light)' }}>{hd.SDTKhachHang}</small>
                    )}
                  </td>
                  <td style={{ color: 'var(--ink-light)' }}>{hd.TenNhanVien}</td>
                  <td className="text-right">{formatCurrency(hd.TongTien)}</td>
                  <td className="text-right" style={{ color: 'var(--accent-orange)' }}>
                    {hd.GiamGia > 0 ? `-${formatCurrency(hd.GiamGia)}` : '0 ₫'}
                  </td>
                  <td
                    className="text-right font-extrabold"
                    style={{ color: 'var(--accent-red)' }}
                  >
                    {formatCurrency(hd.ThanhToan)}
                  </td>
                  <td className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedInvoice(hd)}
                        className="neo-btn rounded-full py-1 px-3 text-xs"
                      >
                        <i className="bx bx-show" style={{ color: 'var(--accent-red)' }} />
                        Xem
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => huyHoaDon(hd.MaHD)}
                          className="circle-btn"
                          style={{ width: 32, height: 32, fontSize: '0.95rem' }}
                          title="Hủy hóa đơn & hoàn trả tồn kho"
                        >
                          <i className="bx bx-undo" style={{ color: 'var(--accent-red)' }} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Modal */}
      <Modal
        open={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title={`Chi tiết Hóa đơn #HD${selectedInvoice?.MaHD}`}
        subtitle={selectedInvoice ? formatDateTime(selectedInvoice.NgayLap) : ''}
      >
        {selectedInvoice && (
          <div className="space-y-4 text-sm">
            <div
              className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl text-xs"
              style={{
                background: 'var(--wood-light)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div>
                <span className="block" style={{ color: 'var(--ink-light)' }}>
                  Khách hàng:
                </span>
                <span className="font-bold">{selectedInvoice.TenKhachHang}</span>
              </div>
              <div>
                <span className="block" style={{ color: 'var(--ink-light)' }}>
                  Nhân viên thu ngân:
                </span>
                <span className="font-bold">{selectedInvoice.TenNhanVien}</span>
              </div>
              <div className="col-span-2">
                <span className="block" style={{ color: 'var(--ink-light)' }}>
                  Ghi chú:
                </span>
                <span>{selectedInvoice.GhiChu || '—'}</span>
              </div>
            </div>

            <table className="learnm-table text-xs sm:text-sm tabular-nums">
              <thead>
                <tr>
                  <th className="text-left">Sản phẩm</th>
                  <th className="text-center">SL</th>
                  <th className="text-right">Đơn giá</th>
                  <th className="text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.ChiTiet.map((ct) => (
                  <tr key={ct.MaSP}>
                    <td className="font-bold">{ct.TenSP}</td>
                    <td className="text-center font-semibold">
                      {ct.SoLuong} {ct.DonViTinh}
                    </td>
                    <td className="text-right" style={{ color: 'var(--ink-light)' }}>
                      {formatCurrency(ct.DonGiaBan)}
                    </td>
                    <td className="text-right font-bold">{formatCurrency(ct.ThanhTien)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pt-2 space-y-1 tabular-nums">
              <div className="flex justify-between text-xs" style={{ color: 'var(--ink-light)' }}>
                <span>Tổng tiền hàng:</span>
                <span>{formatCurrency(selectedInvoice.TongTien)}</span>
              </div>
              <div className="flex justify-between text-xs" style={{ color: 'var(--accent-red)' }}>
                <span>Giảm giá:</span>
                <span>-{formatCurrency(selectedInvoice.GiamGia)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold pt-1">
                <span>Thanh toán:</span>
                <span style={{ color: 'var(--accent-red)' }}>
                  {formatCurrency(selectedInvoice.ThanhToan)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="neo-btn rounded-full px-4 py-2 text-xs"
              >
                <i className="bx bx-printer text-base" /> In lại phiếu
              </button>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="neo-btn neo-btn-primary rounded-full px-5 py-2 text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
