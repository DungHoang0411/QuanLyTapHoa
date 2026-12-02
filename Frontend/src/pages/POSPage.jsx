import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDateTime, calcDiscountedAmount } from '../utils/formatters';
import Modal from '../components/Modal';

export default function POSPage() {
  const {
    db,
    currentUser,
    vwThongTinSanPham,
    taoHoaDonBanHang,
    showToast,
  } = useStore();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(1);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [manualDiscount, setManualDiscount] = useState(0);
  const [cashGiven, setCashGiven] = useState('');
  const [note, setNote] = useState('');
  const [receiptModal, setReceiptModal] = useState(null);

  const activeProducts = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return vwThongTinSanPham.filter((sp) => {
      if (!sp.TrangThai) return false;
      if (selectedCategory !== 'ALL' && sp.MaLoai !== Number(selectedCategory)) return false;
      if (
        kw &&
        !sp.TenSP.toLowerCase().includes(kw) &&
        !sp.MaVach.toLowerCase().includes(kw)
      ) {
        return false;
      }
      return true;
    });
  }, [vwThongTinSanPham, search, selectedCategory]);

  const addToCart = (product) => {
    if (product.SoLuongTon <= 0) {
      showToast(`"${product.TenSP}" đã hết hàng trong kho!`, 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.MaSP === product.MaSP);
      if (existing) {
        if (existing.SoLuong + 1 > product.SoLuongTon) {
          showToast(`Chỉ còn ${product.SoLuongTon} ${product.DonViTinh} trong kho!`, 'error');
          return prev;
        }
        return prev.map((i) =>
          i.MaSP === product.MaSP ? { ...i, SoLuong: i.SoLuong + 1 } : i
        );
      }
      return [
        ...prev,
        {
          MaSP: product.MaSP,
          MaVach: product.MaVach,
          TenSP: product.TenSP,
          DonViTinh: product.DonViTinh,
          DonGiaBan: product.GiaBan,
          SoLuongTon: product.SoLuongTon,
          SoLuong: 1,
        },
      ];
    });
  };

  const handleBarcodeKeyDown = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      const exact = vwThongTinSanPham.find(
        (sp) => sp.TrangThai && sp.MaVach === search.trim()
      );
      if (exact) {
        addToCart(exact);
        setSearch('');
      }
    }
  };

  const updateQty = (maSP, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.MaSP !== maSP) return item;
          const next = item.SoLuong + delta;
          if (next > item.SoLuongTon) {
            showToast(`Không vượt quá tồn kho (${item.SoLuongTon})!`, 'error');
            return item;
          }
          return { ...item, SoLuong: next };
        })
        .filter((item) => item.SoLuong > 0)
    );
  };

  const removeItem = (maSP) => {
    setCart((prev) => prev.filter((i) => i.MaSP !== maSP));
  };

  const subTotal = cart.reduce((s, i) => s + i.SoLuong * i.DonGiaBan, 0);
  const effectiveDiscount =
    discountPercent > 0
      ? subTotal - calcDiscountedAmount(subTotal, discountPercent)
      : Math.min(subTotal, Math.max(0, Number(manualDiscount) || 0));
  const finalTotal = Math.max(0, subTotal - effectiveDiscount);

  const cashNum = Number(cashGiven) || 0;
  const changeDue = cashNum > finalTotal ? cashNum - finalTotal : 0;

  const selectedCustomerObj = db.KhachHang.find(
    (k) => k.MaKH === Number(selectedCustomer)
  );
  const bonusPoints = Number(selectedCustomer) > 1 ? Math.floor(finalTotal / 10000) : 0;

  const handleCheckout = () => {
    const res = taoHoaDonBanHang({
      MaKH: Number(selectedCustomer),
      GiamGia: effectiveDiscount,
      GhiChu: note,
      ChiTiet: cart,
    });

    if (res.ok) {
      setReceiptModal({
        MaHD: res.MaHD,
        NgayLap: res.hoaDon.NgayLap,
        TenNhanVien: currentUser?.HoTen || 'Thu ngân',
        TenKhachHang: selectedCustomerObj?.HoTen || 'Khách vãng lai',
        TongTien: subTotal,
        GiamGia: effectiveDiscount,
        ThanhToan: finalTotal,
        TienKhachDua: cashNum >= finalTotal ? cashNum : finalTotal,
        TienThua: changeDue,
        DiemCong: bonusPoints,
        Items: cart,
      });
      setCart([]);
      setDiscountPercent(0);
      setManualDiscount(0);
      setCashGiven('');
      setNote('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h3 className="text-2xl sm:text-3xl font-bold mb-1">Quầy Bán Hàng Lẻ (POS)</h3>
        <p className="text-sm m-0" style={{ color: 'var(--ink-light)' }}>
          Quét mã vạch hoặc chọn sản phẩm bên dưới để lập hóa đơn thanh toán nhanh
        </p>
      </div>

      {/* Split Layout (Exact QuanLyLopHoc student/course_registration.blade.php style) */}
      <div className="flex flex-col lg:flex-row gap-7 items-start">
        {/* Left Main Catalog Area */}
        <div className="flex-1 w-full space-y-5">
          {/* Pill Search Bar */}
          <div className="search-pill">
            <i className="bx bx-barcode-reader text-2xl" style={{ color: 'var(--accent-red)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleBarcodeKeyDown}
              placeholder="Tìm tên mặt hàng hoặc quét mã vạch (nhấn Enter thêm nhanh)..."
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="neo-btn rounded-full px-4 py-1.5 text-xs"
              >
                Xóa
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`neo-btn rounded-full py-1.5 px-4 text-xs ${
                selectedCategory === 'ALL' ? 'neo-btn-primary' : ''
              }`}
            >
              Tất cả ({vwThongTinSanPham.filter((s) => s.TrangThai).length})
            </button>
            {db.LoaiSanPham.map((cat) => (
              <button
                key={cat.MaLoai}
                onClick={() => setSelectedCategory(cat.MaLoai)}
                className={`neo-btn rounded-full py-1.5 px-4 text-xs ${
                  Number(selectedCategory) === cat.MaLoai ? 'neo-btn-primary' : ''
                }`}
              >
                {cat.TenLoai}
              </button>
            ))}
          </div>

          {/* Product Grid (.course-card style from QuanLyLopHoc) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeProducts.map((sp) => {
              const inCart = cart.find((c) => c.MaSP === sp.MaSP);
              const outOfStock = sp.SoLuongTon <= 0;
              return (
                <div
                  key={sp.MaSP}
                  style={{ opacity: outOfStock ? 0.55 : 1 }}
                  className="course-card relative flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span
                        className="text-[11px] font-bold uppercase tracking-wider font-mono"
                        style={{ color: 'var(--ink-light)' }}
                      >
                        {sp.MaVach}
                      </span>
                      <span className="price-badge tabular-nums shrink-0">
                        {formatCurrency(sp.GiaBan)}
                      </span>
                    </div>

                    <h5 className="text-base font-bold mb-2 leading-snug">{sp.TenSP}</h5>

                    <div
                      className="text-xs flex items-center gap-1.5 mb-1"
                      style={{ color: 'var(--ink-light)' }}
                    >
                      <i className="bx bx-category" /> {sp.TenLoai}
                    </div>
                    <div
                      className="text-xs flex items-center gap-1.5"
                      style={{
                        color:
                          sp.SoLuongTon <= 10 ? 'var(--accent-red)' : 'var(--ink-light)',
                        fontWeight: sp.SoLuongTon <= 10 ? 700 : 500,
                      }}
                    >
                      <i className="bx bx-package" /> Tồn kho: {sp.SoLuongTon} {sp.DonViTinh}
                    </div>
                  </div>

                  <div className="mt-4 pt-3" style={{ borderTop: '1px dashed var(--border-subtle)' }}>
                    {outOfStock ? (
                      <button
                        type="button"
                        disabled
                        className="neo-btn rounded-full w-full py-2 text-xs"
                      >
                        Tạm hết hàng
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(sp)}
                        className={`neo-btn rounded-full w-full py-2 text-xs ${
                          inCart ? 'neo-btn-primary' : ''
                        }`}
                      >
                        <i className="bx bx-plus-circle text-base" />
                        {inCart ? `Đã chọn (${inCart.SoLuong} ${sp.DonViTinh})` : 'Chọn mua'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Sticky Floating Cart (Exact QuanLyLopHoc .floating-cart style) */}
        <div className="w-full lg:w-[370px] shrink-0 lg:sticky lg:top-28">
          <div className="floating-cart">
            <div
              className="flex items-center justify-between pb-3.5 mb-4"
              style={{ borderBottom: '1px dashed var(--border-color)' }}
            >
              <h5 className="font-bold text-lg m-0">Giỏ hàng hiện tại</h5>
              <span
                className="px-3 py-1 rounded-full text-xs font-extrabold text-white"
                style={{ background: 'var(--accent-red)' }}
              >
                {cart.reduce((s, i) => s + i.SoLuong, 0)} món
              </span>
            </div>

            {/* Customer Selection */}
            <div className="mb-3">
              <label
                className="block text-xs font-bold uppercase tracking-wider mb-1"
                style={{ color: 'var(--ink-light)' }}
              >
                Khách hàng mua
              </label>
              <select
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(Number(e.target.value))}
                className="learnm-input py-2 text-xs font-semibold"
              >
                {db.KhachHang.map((kh) => (
                  <option key={kh.MaKH} value={kh.MaKH}>
                    {kh.HoTen} {kh.MaKH > 1 ? `(${kh.DiemTichLuy} điểm)` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Cart Items */}
            <div className="max-h-[260px] overflow-y-auto">
              {cart.length === 0 ? (
                <div className="text-center py-8" style={{ color: 'var(--ink-light)' }}>
                  <i className="bx bx-cart text-4xl mb-1 block" />
                  <p className="text-xs m-0">Chưa có sản phẩm nào trong giỏ</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.MaSP}
                    className="py-2.5 flex items-center justify-between gap-2"
                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm truncate">{item.TenSP}</div>
                      <small style={{ color: 'var(--ink-light)' }} className="tabular-nums">
                        {formatCurrency(item.DonGiaBan)} / {item.DonViTinh}
                      </small>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateQty(item.MaSP, -1)}
                        className="w-6 h-6 rounded-full flex items-center justify-center font-bold cursor-pointer"
                        style={{ background: 'var(--wood-light)' }}
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-xs font-extrabold tabular-nums">
                        {item.SoLuong}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.MaSP, 1)}
                        className="w-6 h-6 rounded-full flex items-center justify-center font-bold cursor-pointer"
                        style={{ background: 'var(--wood-light)' }}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.MaSP)}
                      className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                      style={{
                        background: 'rgba(255, 93, 143, 0.12)',
                        color: 'var(--accent-red)',
                      }}
                      title="Xóa món"
                    >
                      <i className="bx bx-x text-base" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Discount & Payment */}
            <div
              className="mt-4 pt-3.5 space-y-3"
              style={{ borderTop: '1px dashed var(--border-color)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: 'var(--ink-light)' }}>
                  Chiết khấu:
                </span>
                <div className="flex items-center gap-1">
                  {[0, 5, 10].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => {
                        setDiscountPercent(pct);
                        setManualDiscount(0);
                      }}
                      className={`neo-btn rounded-full py-1 px-2.5 text-xs ${
                        discountPercent === pct ? 'neo-btn-primary' : ''
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                  {discountPercent === 0 && (
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={manualDiscount || ''}
                      onChange={(e) => setManualDiscount(e.target.value)}
                      placeholder="Giảm ₫"
                      className="learnm-input w-24 py-1 px-2 text-right text-xs tabular-nums"
                    />
                  )}
                </div>
              </div>

              {cart.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: 'var(--ink-light)' }}>
                      Tiền khách đưa:
                    </span>
                    <input
                      type="number"
                      value={cashGiven}
                      onChange={(e) => setCashGiven(e.target.value)}
                      placeholder={String(finalTotal)}
                      className="learnm-input w-32 py-1 px-2.5 text-right text-xs font-bold tabular-nums"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1 justify-end">
                    {[finalTotal, 50000, 100000, 200000, 500000].map((v, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCashGiven(v)}
                        className="px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer"
                        style={{ background: 'var(--wood-light)', color: 'var(--ink-dark)' }}
                      >
                        {i === 0 ? 'Đủ tiền' : `${v / 1000}k`}
                      </button>
                    ))}
                  </div>
                  {cashNum > finalTotal && (
                    <div className="flex justify-between text-xs font-bold">
                      <span style={{ color: 'var(--ink-light)' }}>Tiền thừa trả khách:</span>
                      <span style={{ color: 'var(--accent-green)' }} className="tabular-nums">
                        {formatCurrency(changeDue)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú hóa đơn..."
                className="learnm-input py-2 text-xs"
              />

              <div className="space-y-1 text-xs tabular-nums pt-1">
                <div className="flex justify-between" style={{ color: 'var(--ink-light)' }}>
                  <span>Tạm tính:</span>
                  <span>{formatCurrency(subTotal)}</span>
                </div>
                {effectiveDiscount > 0 && (
                  <div className="flex justify-between" style={{ color: 'var(--accent-red)' }}>
                    <span>Giảm giá:</span>
                    <span>-{formatCurrency(effectiveDiscount)}</span>
                  </div>
                )}
                {bonusPoints > 0 && (
                  <div className="flex justify-between font-bold" style={{ color: 'var(--accent-green)' }}>
                    <span>Điểm thưởng cộng thêm:</span>
                    <span>+{bonusPoints} điểm</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-2">
                  <span className="font-bold text-sm">Tổng thanh toán</span>
                  <span
                    className="font-extrabold text-xl"
                    style={{ color: 'var(--accent-red)' }}
                  >
                    {formatCurrency(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleCheckout}
                className="neo-btn neo-btn-primary rounded-full w-full py-3 text-xs font-bold"
              >
                <i className="bx bx-check-shield text-lg" />
                Thanh toán & Xuất hóa đơn
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Preview Modal */}
      <Modal
        open={Boolean(receiptModal)}
        onClose={() => setReceiptModal(null)}
        title={`Phiếu Thanh Toán #HD${receiptModal?.MaHD}`}
        subtitle="Giao dịch thành công • Đã tự động trừ tồn kho"
        maxWidth="max-w-md"
      >
        {receiptModal && (
          <div className="space-y-4 text-sm">
            <div
              className="text-center pb-3"
              style={{ borderBottom: '1px dashed var(--border-color)' }}
            >
              <h4 className="font-extrabold text-xl m-0" style={{ color: 'var(--accent-red)' }}>
                Shop Management
              </h4>
              <p className="text-xs m-0" style={{ color: 'var(--ink-light)' }}>
                {formatDateTime(receiptModal.NgayLap)}
              </p>
            </div>

            <div className="text-xs space-y-1" style={{ color: 'var(--ink-light)' }}>
              <div className="flex justify-between">
                <span>Thu ngân:</span>
                <span className="font-bold" style={{ color: 'var(--ink-dark)' }}>
                  {receiptModal.TenNhanVien}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Khách hàng:</span>
                <span className="font-bold" style={{ color: 'var(--ink-dark)' }}>
                  {receiptModal.TenKhachHang}
                </span>
              </div>
            </div>

            <div
              className="py-3 space-y-2 tabular-nums"
              style={{
                borderTop: '1px dashed var(--border-color)',
                borderBottom: '1px dashed var(--border-color)',
              }}
            >
              {receiptModal.Items.map((it) => (
                <div key={it.MaSP} className="flex justify-between text-xs">
                  <div>
                    <div className="font-bold">{it.TenSP}</div>
                    <small style={{ color: 'var(--ink-light)' }}>
                      {it.SoLuong} {it.DonViTinh} × {formatCurrency(it.DonGiaBan)}
                    </small>
                  </div>
                  <span className="font-bold">
                    {formatCurrency(it.SoLuong * it.DonGiaBan)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs tabular-nums">
              <div className="flex justify-between">
                <span>Tổng tiền hàng:</span>
                <span>{formatCurrency(receiptModal.TongTien)}</span>
              </div>
              <div className="flex justify-between" style={{ color: 'var(--accent-red)' }}>
                <span>Giảm giá:</span>
                <span>-{formatCurrency(receiptModal.GiamGia)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-base pt-1">
                <span>THANH TOÁN:</span>
                <span style={{ color: 'var(--accent-red)' }}>
                  {formatCurrency(receiptModal.ThanhToan)}
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <span>Khách đưa:</span>
                <span>{formatCurrency(receiptModal.TienKhachDua)}</span>
              </div>
              <div className="flex justify-between font-bold" style={{ color: 'var(--accent-green)' }}>
                <span>Tiền thừa:</span>
                <span>{formatCurrency(receiptModal.TienThua)}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="neo-btn rounded-full flex-1 py-2.5 text-xs"
              >
                <i className="bx bx-printer text-base" /> In phiếu
              </button>
              <button
                onClick={() => setReceiptModal(null)}
                className="neo-btn neo-btn-primary rounded-full flex-1 py-2.5 text-xs"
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
