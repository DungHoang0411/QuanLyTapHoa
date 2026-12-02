import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDate, formatDateTime, addDaysToTodayISO } from '../utils/formatters';
import Modal from '../components/Modal';

export default function ProductsPage() {
  const {
    db,
    currentUser,
    vwThongTinSanPham,
    saveSanPham,
    deleteSanPham,
    saveLoaiSanPham,
  } = useStore();

  const isAdmin = currentUser?.VaiTro === 'Admin';
  const [activeSubTab, setActiveSubTab] = useState('products');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [stockFilter, setStockFilter] = useState('ALL');

  const [productModal, setProductModal] = useState(null);
  const [categoryModal, setCategoryModal] = useState(null);

  const filteredProducts = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return vwThongTinSanPham.filter((sp) => {
      if (
        kw &&
        !sp.TenSP.toLowerCase().includes(kw) &&
        !sp.MaVach.toLowerCase().includes(kw)
      ) {
        return false;
      }
      if (categoryFilter !== 'ALL' && sp.MaLoai !== Number(categoryFilter)) return false;
      if (stockFilter === 'LOW' && sp.SoLuongTon > 10) return false;
      if (
        stockFilter === 'EXPIRING' &&
        (sp.SoNgayConLai === null || sp.SoNgayConLai > 30)
      ) {
        return false;
      }
      return true;
    });
  }, [vwThongTinSanPham, search, categoryFilter, stockFilter]);

  const openNewProduct = () => {
    setProductModal({
      MaSP: null,
      MaVach: '893' + Math.floor(1000000000 + Math.random() * 9000000000),
      TenSP: '',
      MaLoai: db.LoaiSanPham[0]?.MaLoai || 1,
      DonViTinh: 'Gói',
      GiaNhap: 10000,
      GiaBan: 14000,
      SoLuongTon: 20,
      HanSuDung: addDaysToTodayISO(180),
      TrangThai: true,
    });
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const res = saveSanPham(productModal);
    if (res.ok) setProductModal(null);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    const res = saveLoaiSanPham(categoryModal);
    if (res.ok) setCategoryModal(null);
  };

  return (
    <div className="space-y-5">
      {/* Page Header (Exact QuanLyLopHoc admin/class_management.blade.php style) */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3 className="text-2xl sm:text-3xl font-bold mb-1">Quản lý Hàng hóa & Danh mục</h3>
          <p className="text-sm m-0" style={{ color: 'var(--ink-light)' }}>
            Kiểm soát danh mục mặt hàng, tồn kho, hạn sử dụng và nhật ký biến động giá
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && activeSubTab === 'products' && (
            <button
              onClick={openNewProduct}
              className="neo-btn neo-btn-primary rounded-full px-5 py-2.5 text-xs"
            >
              <i className="bx bx-plus text-base" /> Thêm mặt hàng
            </button>
          )}
          {isAdmin && activeSubTab === 'categories' && (
            <button
              onClick={() => setCategoryModal({ MaLoai: null, TenLoai: '', MoTa: '' })}
              className="neo-btn neo-btn-primary rounded-full px-5 py-2.5 text-xs"
            >
              <i className="bx bx-plus text-base" /> Thêm loại hàng
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveSubTab('products')}
          className={`neo-btn rounded-full py-2 px-4 text-xs ${
            activeSubTab === 'products' ? 'neo-btn-primary' : ''
          }`}
        >
          <i className="bx bx-package text-base" /> Sản phẩm ({vwThongTinSanPham.length})
        </button>
        <button
          onClick={() => setActiveSubTab('categories')}
          className={`neo-btn rounded-full py-2 px-4 text-xs ${
            activeSubTab === 'categories' ? 'neo-btn-primary' : ''
          }`}
        >
          <i className="bx bx-category text-base" /> Nhóm hàng ({db.LoaiSanPham.length})
        </button>
        <button
          onClick={() => setActiveSubTab('priceHistory')}
          className={`neo-btn rounded-full py-2 px-4 text-xs ${
            activeSubTab === 'priceHistory' ? 'neo-btn-primary' : ''
          }`}
        >
          <i className="bx bx-history text-base" /> Lịch sử Giá ({db.LichSuGia.length})
        </button>
      </div>

      {/* TAB 1: PRODUCTS */}
      {activeSubTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="search-pill flex-1 min-w-[260px]">
              <i className="bx bx-search text-xl" style={{ color: 'var(--ink-light)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm mã vạch, tên sản phẩm (sp_TimKiemSanPham)..."
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="learnm-input w-auto rounded-full px-4 py-2.5 text-xs font-bold"
            >
              <option value="ALL">Tất cả nhóm hàng</option>
              {db.LoaiSanPham.map((c) => (
                <option key={c.MaLoai} value={c.MaLoai}>
                  {c.TenLoai}
                </option>
              ))}
            </select>

            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="learnm-input w-auto rounded-full px-4 py-2.5 text-xs font-bold"
            >
              <option value="ALL">Mọi trạng thái kho</option>
              <option value="LOW">Sắp hết kho (≤ 10)</option>
              <option value="EXPIRING">Cận hạn (≤ 30 ngày)</option>
            </select>
          </div>

          <div className="widget">
            <div className="overflow-x-auto">
              <table className="learnm-table text-sm">
                <thead>
                  <tr>
                    <th className="text-left">Mã Vạch</th>
                    <th className="text-left">Mặt hàng</th>
                    <th className="text-right">Giá nhập</th>
                    <th className="text-right">Giá bán</th>
                    <th className="text-center">Tồn kho</th>
                    <th className="text-left">Hạn dùng</th>
                    <th className="text-left">Trạng thái</th>
                    {isAdmin && <th className="text-right">Thao tác</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((sp) => (
                    <tr key={sp.MaSP} style={{ opacity: sp.TrangThai ? 1 : 0.55 }}>
                      <td>
                        <span className="code-badge">{sp.MaVach}</span>
                      </td>
                      <td>
                        <div className="font-bold">{sp.TenSP}</div>
                        <div className="text-xs" style={{ color: 'var(--ink-light)' }}>
                          Nhóm: {sp.TenLoai}
                        </div>
                      </td>
                      <td
                        className="text-right tabular-nums"
                        style={{ color: 'var(--ink-light)' }}
                      >
                        {formatCurrency(sp.GiaNhap)}
                      </td>
                      <td
                        className="text-right font-extrabold tabular-nums"
                        style={{ color: 'var(--accent-red)' }}
                      >
                        {formatCurrency(sp.GiaBan)}
                      </td>
                      <td className="text-center tabular-nums">
                        <span className="font-bold">{sp.SoLuongTon}</span>{' '}
                        <span style={{ color: 'var(--ink-light)' }}>{sp.DonViTinh}</span>
                      </td>
                      <td className="text-xs tabular-nums">
                        <div>{formatDate(sp.HanSuDung)}</div>
                        {sp.SoNgayConLai !== null && sp.SoNgayConLai <= 30 && (
                          <span className="font-bold" style={{ color: 'var(--accent-red)' }}>
                            Còn {sp.SoNgayConLai} ngày
                          </span>
                        )}
                      </td>
                      <td>
                        {sp.TrangThai ? (
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-bold"
                            style={{ color: 'var(--accent-green)' }}
                          >
                            <i className="bx bxs-circle text-[8px]" /> Đang bán
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-bold"
                            style={{ color: 'var(--ink-light)' }}
                          >
                            <i className="bx bxs-circle text-[8px]" /> Ngừng bán
                          </span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => setProductModal({ ...sp })}
                              className="neo-btn rounded-full py-1 px-3 text-xs"
                            >
                              <i
                                className="bx bx-edit-alt"
                                style={{ color: 'var(--accent-red)' }}
                              />
                              Sửa
                            </button>
                            <button
                              onClick={() => deleteSanPham(sp.MaSP)}
                              className="circle-btn"
                              style={{ width: 32, height: 32, fontSize: '0.95rem' }}
                              title="Xóa / Ngừng bán"
                            >
                              <i
                                className="bx bx-trash"
                                style={{ color: 'var(--accent-red)' }}
                              />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {activeSubTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {db.LoaiSanPham.map((cat) => {
            const count = db.SanPham.filter((s) => s.MaLoai === cat.MaLoai).length;
            return (
              <div
                key={cat.MaLoai}
                className="course-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="code-badge">LOAI #{cat.MaLoai}</span>
                    <span className="price-badge">{count} SP</span>
                  </div>
                  <h5 className="text-lg font-bold mb-1">{cat.TenLoai}</h5>
                  <p className="text-xs m-0" style={{ color: 'var(--ink-light)' }}>
                    {cat.MoTa || 'Không có mô tả'}
                  </p>
                </div>

                {isAdmin && (
                  <div
                    className="mt-4 pt-3 flex justify-end"
                    style={{ borderTop: '1px dashed var(--border-subtle)' }}
                  >
                    <button
                      onClick={() => setCategoryModal({ ...cat })}
                      className="neo-btn rounded-full py-1.5 px-4 text-xs"
                    >
                      <i className="bx bx-edit-alt" style={{ color: 'var(--accent-red)' }} />
                      Chỉnh sửa
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: PRICE HISTORY */}
      {activeSubTab === 'priceHistory' && (
        <div className="widget">
          <div className="mb-4">
            <h5 className="text-lg font-bold m-0">
              Nhật ký biến động giá bán (Trigger trg_SanPham_LuuVetGia)
            </h5>
            <p className="text-xs m-0" style={{ color: 'var(--ink-light)' }}>
              Tự động lưu vết lịch sử mỗi khi Giá bán của sản phẩm được cập nhật
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="learnm-table text-sm">
              <thead>
                <tr>
                  <th className="text-left">Thời điểm</th>
                  <th className="text-left">Sản phẩm</th>
                  <th className="text-left">Biến động giá</th>
                  <th className="text-left">Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {db.LichSuGia.map((ls) => {
                  const sp = db.SanPham.find((s) => s.MaSP === ls.MaSP);
                  return (
                    <tr key={ls.MaLS}>
                      <td className="text-xs tabular-nums" style={{ color: 'var(--ink-light)' }}>
                        {formatDateTime(ls.NgayThayDoi)}
                      </td>
                      <td className="font-bold">{sp ? sp.TenSP : `SP #${ls.MaSP}`}</td>
                      <td className="tabular-nums font-bold">
                        <span className="line-through mr-2" style={{ color: 'var(--ink-light)' }}>
                          {formatCurrency(ls.GiaCu)}
                        </span>
                        <i className="bx bx-right-arrow-alt align-middle mr-2" />
                        <span style={{ color: 'var(--accent-red)' }}>
                          {formatCurrency(ls.GiaMoi)}
                        </span>
                      </td>
                      <td className="text-xs" style={{ color: 'var(--ink-light)' }}>
                        {ls.GhiChu}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Modal */}
      <Modal
        open={Boolean(productModal)}
        onClose={() => setProductModal(null)}
        title={productModal?.MaSP ? 'Cập nhật Mặt hàng' : 'Thêm Mặt hàng Mới'}
        subtitle="Ràng buộc toàn vẹn: Giá bán ≥ Giá nhập và Mã vạch duy nhất"
      >
        {productModal && (
          <form onSubmit={handleSaveProduct} className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Mã vạch *</label>
                <input
                  type="text"
                  required
                  value={productModal.MaVach}
                  onChange={(e) => setProductModal({ ...productModal, MaVach: e.target.value })}
                  className="learnm-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Đơn vị tính *</label>
                <input
                  type="text"
                  required
                  value={productModal.DonViTinh}
                  onChange={(e) => setProductModal({ ...productModal, DonViTinh: e.target.value })}
                  className="learnm-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Tên mặt hàng *</label>
              <input
                type="text"
                required
                value={productModal.TenSP}
                onChange={(e) => setProductModal({ ...productModal, TenSP: e.target.value })}
                className="learnm-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Nhóm hàng *</label>
              <select
                value={productModal.MaLoai}
                onChange={(e) =>
                  setProductModal({ ...productModal, MaLoai: Number(e.target.value) })
                }
                className="learnm-input"
              >
                {db.LoaiSanPham.map((c) => (
                  <option key={c.MaLoai} value={c.MaLoai}>
                    {c.TenLoai}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Giá nhập (₫) *</label>
                <input
                  type="number"
                  min={100}
                  required
                  value={productModal.GiaNhap}
                  onChange={(e) => setProductModal({ ...productModal, GiaNhap: e.target.value })}
                  className="learnm-input tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Giá bán (₫) *</label>
                <input
                  type="number"
                  min={100}
                  required
                  value={productModal.GiaBan}
                  onChange={(e) => setProductModal({ ...productModal, GiaBan: e.target.value })}
                  className="learnm-input font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Tồn kho</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={productModal.SoLuongTon}
                  onChange={(e) =>
                    setProductModal({ ...productModal, SoLuongTon: e.target.value })
                  }
                  className="learnm-input tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold mb-1">Hạn sử dụng</label>
                <input
                  type="date"
                  value={productModal.HanSuDung || ''}
                  onChange={(e) =>
                    setProductModal({ ...productModal, HanSuDung: e.target.value })
                  }
                  className="learnm-input"
                />
              </div>
              <label className="flex items-center gap-2 pt-5 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={Boolean(productModal.TrangThai)}
                  onChange={(e) =>
                    setProductModal({ ...productModal, TrangThai: e.target.checked })
                  }
                  style={{ accentColor: 'var(--accent-red)' }}
                  className="w-4 h-4"
                />
                <span>Đang kinh doanh</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setProductModal(null)}
                className="neo-btn rounded-full px-5 py-2 text-xs"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="neo-btn neo-btn-primary rounded-full px-5 py-2 text-xs"
              >
                Lưu thông tin
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Category Modal */}
      <Modal
        open={Boolean(categoryModal)}
        onClose={() => setCategoryModal(null)}
        title={categoryModal?.MaLoai ? 'Chỉnh sửa Nhóm hàng' : 'Thêm Nhóm hàng Mới'}
      >
        {categoryModal && (
          <form onSubmit={handleSaveCategory} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-bold mb-1">Tên nhóm hàng *</label>
              <input
                type="text"
                required
                value={categoryModal.TenLoai}
                onChange={(e) => setCategoryModal({ ...categoryModal, TenLoai: e.target.value })}
                className="learnm-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Mô tả</label>
              <textarea
                rows={3}
                value={categoryModal.MoTa || ''}
                onChange={(e) => setCategoryModal({ ...categoryModal, MoTa: e.target.value })}
                className="learnm-input"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCategoryModal(null)}
                className="neo-btn rounded-full px-5 py-2 text-xs"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="neo-btn neo-btn-primary rounded-full px-5 py-2 text-xs"
              >
                Lưu nhóm hàng
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
