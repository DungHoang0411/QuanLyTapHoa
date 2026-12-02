import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import Modal from '../components/Modal';

export default function ImportsPage() {
  const { db, danhSachPhieuNhap, nhapHangKho } = useStore();

  const [detailModal, setDetailModal] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [maNCC, setMaNCC] = useState(db.NhaCungCap[0]?.MaNCC || 1);
  const [ghiChu, setGhiChu] = useState('');
  const [items, setItems] = useState([
    {
      MaSP: db.SanPham[0]?.MaSP || 1,
      SoLuong: 20,
      DonGiaNhap: db.SanPham[0]?.GiaNhap || 7500,
    },
  ]);

  const addLine = () => {
    const unused = db.SanPham.find((s) => !items.some((i) => Number(i.MaSP) === s.MaSP));
    const pick = unused || db.SanPham[0];
    setItems([...items, { MaSP: pick.MaSP, SoLuong: 10, DonGiaNhap: pick.GiaNhap }]);
  };

  const updateLine = (idx, field, val) => {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (field === 'MaSP') {
          const sp = db.SanPham.find((s) => s.MaSP === Number(val));
          return {
            ...row,
            MaSP: Number(val),
            DonGiaNhap: sp ? sp.GiaNhap : row.DonGiaNhap,
          };
        }
        return { ...row, [field]: val };
      })
    );
  };

  const removeLine = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const totalImport = items.reduce(
    (s, r) => s + (Number(r.SoLuong) || 0) * (Number(r.DonGiaNhap) || 0),
    0
  );

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const res = nhapHangKho({
      MaNCC: maNCC,
      GhiChu: ghiChu,
      ChiTiet: items,
    });
    if (res.ok) {
      setCreateOpen(false);
      setGhiChu('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3 className="text-2xl sm:text-3xl font-bold mb-1">Quản lý Nhập kho Hàng hóa</h3>
          <p className="text-sm m-0" style={{ color: 'var(--ink-light)' }}>
            Thực thi sp_NhapHangKho & Trigger tự động cộng tồn kho, cập nhật giá nhập
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="neo-btn neo-btn-primary rounded-full px-5 py-2.5 text-xs"
        >
          <i className="bx bx-plus text-base" /> Lập phiếu nhập mới
        </button>
      </div>

      <div className="widget">
        <div className="overflow-x-auto">
          <table className="learnm-table text-sm">
            <thead>
              <tr>
                <th className="text-left">Mã Phiếu</th>
                <th className="text-left">Thời gian nhập</th>
                <th className="text-left">Nhà cung cấp</th>
                <th className="text-left">Người lập</th>
                <th className="text-center">Số mặt hàng</th>
                <th className="text-right">Tổng tiền nhập</th>
                <th className="text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {danhSachPhieuNhap.map((pn) => (
                <tr key={pn.MaPN}>
                  <td>
                    <span className="code-badge">PN#{pn.MaPN}</span>
                  </td>
                  <td className="text-xs tabular-nums" style={{ color: 'var(--ink-light)' }}>
                    {formatDateTime(pn.NgayNhap)}
                  </td>
                  <td className="font-bold">{pn.TenNCC}</td>
                  <td style={{ color: 'var(--ink-light)' }}>{pn.TenNhanVien}</td>
                  <td className="text-center font-bold">{pn.ChiTiet.length} SP</td>
                  <td
                    className="text-right font-extrabold tabular-nums"
                    style={{ color: 'var(--accent-red)' }}
                  >
                    {formatCurrency(pn.TongTien)}
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => setDetailModal(pn)}
                      className="neo-btn rounded-full py-1 px-3.5 text-xs"
                    >
                      <i className="bx bx-show" style={{ color: 'var(--accent-red)' }} />
                      Chi tiết
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Import Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Lập Phiếu Nhập Kho Mới"
        subtitle="Tự động cộng tồn kho và cập nhật đơn giá nhập mới nhất"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Nhà cung cấp *</label>
              <select
                value={maNCC}
                onChange={(e) => setMaNCC(Number(e.target.value))}
                className="learnm-input"
              >
                {db.NhaCungCap.map((n) => (
                  <option key={n.MaNCC} value={n.MaNCC}>
                    {n.TenNCC}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Ghi chú phiếu nhập</label>
              <input
                type="text"
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
                placeholder="VD: Nhập hàng định kỳ..."
                className="learnm-input"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase" style={{ color: 'var(--ink-light)' }}>
                Danh sách mặt hàng nhập
              </span>
              <button
                type="button"
                onClick={addLine}
                className="neo-btn rounded-full py-1 px-3 text-xs"
              >
                <i className="bx bx-plus" /> Thêm dòng
              </button>
            </div>

            <div className="space-y-2">
              {items.map((row, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'var(--wood-light)',
                    border: '1px solid var(--border-color)',
                  }}
                  className="p-3 rounded-2xl grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  <div className="sm:col-span-6">
                    <select
                      value={row.MaSP}
                      onChange={(e) => updateLine(idx, 'MaSP', e.target.value)}
                      className="learnm-input py-2 text-xs font-semibold"
                    >
                      {db.SanPham.map((sp) => (
                        <option key={sp.MaSP} value={sp.MaSP}>
                          {sp.TenSP} (Tồn: {sp.SoLuongTon} {sp.DonViTinh})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      min={1}
                      required
                      value={row.SoLuong}
                      onChange={(e) => updateLine(idx, 'SoLuong', e.target.value)}
                      className="learnm-input py-2 text-center font-bold tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="number"
                      min={100}
                      step={100}
                      required
                      value={row.DonGiaNhap}
                      onChange={(e) => updateLine(idx, 'DonGiaNhap', e.target.value)}
                      className="learnm-input py-2 text-right font-bold tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-1 text-right">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLine(idx)}
                        className="circle-btn"
                        style={{ width: 32, height: 32 }}
                      >
                        <i className="bx bx-trash" style={{ color: 'var(--accent-red)' }} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="flex items-center justify-between pt-4"
            style={{ borderTop: '1px dashed var(--border-color)' }}
          >
            <div>
              <span className="text-xs block" style={{ color: 'var(--ink-light)' }}>
                Tổng giá trị phiếu nhập:
              </span>
              <span
                className="text-xl font-extrabold tabular-nums"
                style={{ color: 'var(--accent-red)' }}
              >
                {formatCurrency(totalImport)}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="neo-btn rounded-full px-5 py-2 text-xs"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="neo-btn neo-btn-primary rounded-full px-5 py-2 text-xs"
              >
                Xác nhận Nhập kho
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailModal)}
        onClose={() => setDetailModal(null)}
        title={`Chi tiết Phiếu nhập #PN${detailModal?.MaPN}`}
        subtitle={detailModal ? `${detailModal.TenNCC} • ${formatDateTime(detailModal.NgayNhap)}` : ''}
      >
        {detailModal && (
          <div className="space-y-4 text-sm">
            <div
              className="p-3.5 rounded-2xl text-xs space-y-1"
              style={{
                background: 'var(--wood-light)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-light)' }}>Người lập phiếu:</span>
                <span className="font-bold">{detailModal.TenNhanVien}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-light)' }}>Ghi chú:</span>
                <span className="font-semibold">{detailModal.GhiChu || '—'}</span>
              </div>
            </div>

            <table className="learnm-table text-xs sm:text-sm tabular-nums">
              <thead>
                <tr>
                  <th className="text-left">Mặt hàng</th>
                  <th className="text-center">SL</th>
                  <th className="text-right">Giá nhập</th>
                  <th className="text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {detailModal.ChiTiet.map((ct) => (
                  <tr key={ct.MaSP}>
                    <td className="font-bold">{ct.TenSP}</td>
                    <td className="text-center font-semibold">
                      {ct.SoLuong} {ct.DonViTinh}
                    </td>
                    <td className="text-right" style={{ color: 'var(--ink-light)' }}>
                      {formatCurrency(ct.DonGiaNhap)}
                    </td>
                    <td className="text-right font-bold">{formatCurrency(ct.ThanhTien)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between items-center pt-2 font-extrabold text-base tabular-nums">
              <span>Tổng cộng:</span>
              <span style={{ color: 'var(--accent-red)' }}>
                {formatCurrency(detailModal.TongTien)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
