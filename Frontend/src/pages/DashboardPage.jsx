import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function DashboardPage({ onNavigate }) {
  const {
    vwThongTinSanPham,
    vwBaoCaoHoaDonChiTiet,
    vwTopSanPhamBanChay,
    thongKeDoanhThuTheoThang,
  } = useStore();

  const [selectedYear, setSelectedYear] = useState(2026);
  const [expiryDaysFilter, setExpiryDaysFilter] = useState(30);

  const { months, tongDoanhThuNam } = useMemo(
    () => thongKeDoanhThuTheoThang(selectedYear),
    [selectedYear, thongKeDoanhThuTheoThang]
  );

  const lowStockProducts = useMemo(
    () => vwThongTinSanPham.filter((sp) => sp.TrangThai && sp.SoLuongTon <= 10),
    [vwThongTinSanPham]
  );

  const expiringProducts = useMemo(
    () =>
      vwThongTinSanPham
        .filter(
          (sp) =>
            sp.TrangThai &&
            sp.SoNgayConLai !== null &&
            sp.SoNgayConLai <= expiryDaysFilter
        )
        .sort((a, b) => a.SoNgayConLai - b.SoNgayConLai),
    [vwThongTinSanPham, expiryDaysFilter]
  );

  const topProducts = useMemo(() => vwTopSanPhamBanChay.slice(0, 6), [vwTopSanPhamBanChay]);

  return (
    <div className="space-y-6">
      {/* Page Title (Exact QuanLyLopHoc style) */}
      <div>
        <h3 className="text-2xl sm:text-3xl font-bold mb-1">Tổng quan Hệ thống</h3>
        <p className="text-sm m-0" style={{ color: 'var(--ink-light)' }}>
          Năm tài chính {selectedYear} • Quản lý các thông số bán lẻ & tồn kho cốt lõi
        </p>
      </div>

      {/* 4-Column Widget Grid (Exact QuanLyLopHoc admin/dashboard.blade.php style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Stat 1 */}
        <div className="widget widget-hover flex flex-col justify-between">
          <div className="flex justify-between items-center mb-3">
            <span
              className="font-bold uppercase text-xs tracking-wider"
              style={{ color: 'var(--ink-light)' }}
            >
              Doanh thu năm
            </span>
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{
                background: 'rgba(255, 93, 143, 0.12)',
                color: 'var(--accent-red)',
              }}
            >
              <i className="bx bxs-wallet" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold tabular-nums">
            {formatCurrency(tongDoanhThuNam)}
          </div>
        </div>

        {/* Stat 2 */}
        <div className="widget widget-hover flex flex-col justify-between">
          <div className="flex justify-between items-center mb-3">
            <span
              className="font-bold uppercase text-xs tracking-wider"
              style={{ color: 'var(--ink-light)' }}
            >
              Tổng Hóa đơn
            </span>
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{
                background: 'rgba(255, 166, 158, 0.18)',
                color: 'var(--accent-orange)',
              }}
            >
              <i className="bx bxs-receipt" />
            </div>
          </div>
          <div className="text-3xl font-extrabold tabular-nums">
            {vwBaoCaoHoaDonChiTiet.length}
          </div>
        </div>

        {/* Stat 3 */}
        <div className="widget widget-hover flex flex-col justify-between">
          <div className="flex justify-between items-center mb-3">
            <span
              className="font-bold uppercase text-xs tracking-wider"
              style={{ color: 'var(--ink-light)' }}
            >
              Mặt hàng cận hạn
            </span>
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{
                background: 'rgba(131, 197, 190, 0.18)',
                color: 'var(--accent-green)',
              }}
            >
              <i className="bx bxs-time-five" />
            </div>
          </div>
          <div className="text-3xl font-extrabold tabular-nums">
            {expiringProducts.length}
          </div>
        </div>

        {/* Stat 4 (Highlighted Primary Pink Card like QuanLyLopHoc "Chờ Phân quyền") */}
        <div className="widget widget-hover widget-primary flex flex-col justify-between">
          <div className="flex justify-between items-center mb-3">
            <span
              className="font-bold uppercase text-xs tracking-wider"
              style={{ color: 'rgba(255,255,255,0.88)' }}
            >
              Sắp hết kho (≤ 10)
            </span>
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{ background: 'rgba(255,255,255,0.22)', color: '#fff' }}
            >
              <i className="bx bxs-package" />
            </div>
          </div>
          <div className="flex justify-between items-end">
            <div className="text-3xl font-extrabold leading-none tabular-nums">
              {lowStockProducts.length}
            </div>
            <button
              onClick={() => onNavigate('imports')}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white cursor-pointer transition hover:scale-105"
              style={{ color: '#FF5D8F' }}
            >
              Nhập ngay
            </button>
          </div>
        </div>
      </div>

      {/* Revenue Chart + Top Selling */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bar Chart */}
        <div className="lg:col-span-7 widget">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h5 className="text-lg font-bold m-0">Doanh thu 12 tháng</h5>
              <span className="text-xs" style={{ color: 'var(--ink-light)' }}>
                Thống kê từ thủ tục sp_ThongKeDoanhThuTheoThang
              </span>
            </div>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="learnm-input w-auto py-1.5 px-3 text-xs font-bold rounded-full"
            >
              <option value={2026}>Năm 2026</option>
              <option value={2025}>Năm 2025</option>
            </select>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={months} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="rgba(138,61,89,0.15)" />
                <XAxis
                  dataKey="TenThang"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#8A3D59' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#8A3D59' }}
                  tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Doanh thu']}
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid rgba(74, 25, 44, 0.15)',
                    boxShadow: '0 10px 24px rgba(74, 25, 44, 0.12)',
                  }}
                />
                <Bar dataKey="DoanhThu" fill="#FF5D8F" radius={[10, 10, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products Strip List (like .class-strip in QuanLyLopHoc) */}
        <div className="lg:col-span-5 widget">
          <div className="mb-4">
            <h5 className="text-lg font-bold m-0">Top Sản phẩm Bán chạy</h5>
            <span className="text-xs" style={{ color: 'var(--ink-light)' }}>
              Xếp hạng theo doanh thu (vw_TopSanPhamBanChay)
            </span>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {topProducts.map((item, idx) => (
              <div
                key={item.MaSP}
                className="py-3 first:pt-1 last:pb-1 flex items-center gap-3"
                style={{ borderBottomColor: 'var(--border-subtle)' }}
              >
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0"
                  style={{
                    background:
                      idx === 0
                        ? 'var(--accent-red)'
                        : 'rgba(255, 93, 143, 0.12)',
                    color: idx === 0 ? '#fff' : 'var(--accent-red)',
                  }}
                >
                  #{idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm truncate">{item.TenSP}</div>
                  <div className="text-xs" style={{ color: 'var(--ink-light)' }}>
                    Đã bán: {item.TongSoLuongBan} {item.DonViTinh}
                  </div>
                </div>
                <div
                  className="font-extrabold text-sm tabular-nums shrink-0"
                  style={{ color: 'var(--accent-red)' }}
                >
                  {formatCurrency(item.TongDoanhThu)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Width Expiring & Stock Table Widget (Dashed Header like QuanLyLopHoc) */}
      <div className="widget">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h6
              className="font-bold uppercase text-xs tracking-wider m-0"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Cảnh báo Hàng cận hạn sử dụng (fn_LaySanPhamSapHetHan)
            </h6>
          </div>

          <div className="flex items-center gap-1.5">
            {[7, 15, 30].map((d) => (
              <button
                key={d}
                onClick={() => setExpiryDaysFilter(d)}
                className={`neo-btn rounded-full py-1 px-3 text-xs ${
                  expiryDaysFilter === d ? 'neo-btn-primary' : ''
                }`}
              >
                ≤ {d} ngày
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="learnm-table text-sm">
            <thead>
              <tr>
                <th className="text-left">Mã vạch</th>
                <th className="text-left">Tên mặt hàng</th>
                <th className="text-left">Hạn sử dụng</th>
                <th className="text-center">Tồn kho</th>
                <th className="text-right">Trạng thái cảnh báo</th>
              </tr>
            </thead>
            <tbody>
              {expiringProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8" style={{ color: 'var(--ink-light)' }}>
                    Không có mặt hàng nào hết hạn trong vòng {expiryDaysFilter} ngày tới.
                  </td>
                </tr>
              ) : (
                expiringProducts.map((sp) => (
                  <tr key={sp.MaSP}>
                    <td>
                      <span className="code-badge">{sp.MaVach}</span>
                    </td>
                    <td className="font-bold">{sp.TenSP}</td>
                    <td style={{ color: 'var(--ink-light)' }}>{formatDate(sp.HanSuDung)}</td>
                    <td className="text-center font-bold tabular-nums">
                      {sp.SoLuongTon} {sp.DonViTinh}
                    </td>
                    <td className="text-right">
                      <span
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                        style={{
                          background:
                            sp.SoNgayConLai <= 7
                              ? 'rgba(255, 93, 143, 0.14)'
                              : 'rgba(255, 166, 158, 0.22)',
                          color: 'var(--accent-red)',
                        }}
                      >
                        <i className="bx bxs-circle text-[8px]" />
                        {sp.SoNgayConLai <= 0 ? 'Đã hết hạn' : `Còn ${sp.SoNgayConLai} ngày`}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
