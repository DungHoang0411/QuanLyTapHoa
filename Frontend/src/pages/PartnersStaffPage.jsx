import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import Modal from '../components/Modal';

export default function PartnersStaffPage() {
  const {
    db,
    currentUser,
    saveKhachHang,
    saveNhaCungCap,
    saveNhanVien,
  } = useStore();

  const isAdmin = currentUser?.VaiTro === 'Admin';
  const [tab, setTab] = useState('customers');
  const [search, setSearch] = useState('');

  const [customerModal, setCustomerModal] = useState(null);
  const [supplierModal, setSupplierModal] = useState(null);
  const [staffModal, setStaffModal] = useState(null);

  const kw = search.trim().toLowerCase();

  const customers = db.KhachHang.filter(
    (k) =>
      !kw ||
      k.HoTen.toLowerCase().includes(kw) ||
      k.SoDienThoai.includes(kw) ||
      (k.DiaChi || '').toLowerCase().includes(kw)
  );

  const suppliers = db.NhaCungCap.filter(
    (n) => !kw || n.TenNCC.toLowerCase().includes(kw) || n.SoDienThoai.includes(kw)
  );

  const staffList = db.NhanVien.filter(
    (u) => !kw || u.HoTen.toLowerCase().includes(kw) || u.TaiKhoan.toLowerCase().includes(kw)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3 className="text-2xl sm:text-3xl font-bold mb-1">
            {isAdmin ? 'Đối tác & Nhân sự Cửa hàng' : 'Khách hàng Thân thiết'}
          </h3>
          <p className="text-sm m-0" style={{ color: 'var(--ink-light)' }}>
            Quản lý khách hàng tích điểm, nhà cung cấp hàng hóa và phân quyền nhân viên
          </p>
        </div>

        <div>
          {tab === 'customers' && (
            <button
              onClick={() =>
                setCustomerModal({
                  MaKH: null,
                  HoTen: '',
                  SoDienThoai: '',
                  DiaChi: '',
                  DiemTichLuy: 0,
                })
              }
              className="neo-btn neo-btn-primary rounded-full px-5 py-2.5 text-xs"
            >
              <i className="bx bx-user-plus text-base" /> Thêm khách hàng
            </button>
          )}
          {isAdmin && tab === 'suppliers' && (
            <button
              onClick={() =>
                setSupplierModal({
                  MaNCC: null,
                  TenNCC: '',
                  SoDienThoai: '',
                  DiaChi: '',
                  Email: '',
                })
              }
              className="neo-btn neo-btn-primary rounded-full px-5 py-2.5 text-xs"
            >
              <i className="bx bx-plus text-base" /> Thêm nhà cung cấp
            </button>
          )}
          {isAdmin && tab === 'staff' && (
            <button
              onClick={() =>
                setStaffModal({
                  MaNV: null,
                  HoTen: '',
                  SoDienThoai: '',
                  TaiKhoan: '',
                  MatKhau: '123456',
                  VaiTro: 'Staff',
                  TrangThai: true,
                })
              }
              className="neo-btn neo-btn-primary rounded-full px-5 py-2.5 text-xs"
            >
              <i className="bx bx-user-plus text-base" /> Thêm nhân viên
            </button>
          )}
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setTab('customers')}
            className={`neo-btn rounded-full py-2 px-4 text-xs ${
              tab === 'customers' ? 'neo-btn-primary' : ''
            }`}
          >
            <i className="bx bx-group text-base" /> Khách hàng ({db.KhachHang.length})
          </button>

          {isAdmin && (
            <>
              <button
                onClick={() => setTab('suppliers')}
                className={`neo-btn rounded-full py-2 px-4 text-xs ${
                  tab === 'suppliers' ? 'neo-btn-primary' : ''
                }`}
              >
                <i className="bx bxs-truck text-base" /> Nhà cung cấp ({db.NhaCungCap.length})
              </button>
              <button
                onClick={() => setTab('staff')}
                className={`neo-btn rounded-full py-2 px-4 text-xs ${
                  tab === 'staff' ? 'neo-btn-primary' : ''
                }`}
              >
                <i className="bx bxs-user-badge text-base" /> Nhân viên ({db.NhanVien.length})
              </button>
            </>
          )}
        </div>

        <div className="search-pill w-full sm:w-72">
          <i className="bx bx-search text-lg" style={{ color: 'var(--ink-light)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên, SĐT..."
          />
        </div>
      </div>

      {/* CUSTOMERS */}
      {tab === 'customers' && (
        <div className="widget">
          <div className="overflow-x-auto">
            <table className="learnm-table text-sm">
              <thead>
                <tr>
                  <th className="text-left">Mã KH</th>
                  <th className="text-left">Họ và Tên</th>
                  <th className="text-left">Số điện thoại</th>
                  <th className="text-left">Địa chỉ</th>
                  <th className="text-center">Điểm tích lũy</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((kh) => (
                  <tr key={kh.MaKH}>
                    <td>
                      <span className="code-badge">KH#{kh.MaKH}</span>
                    </td>
                    <td className="font-bold">{kh.HoTen}</td>
                    <td className="font-mono text-xs" style={{ color: 'var(--ink-light)' }}>
                      {kh.SoDienThoai}
                    </td>
                    <td style={{ color: 'var(--ink-light)' }}>{kh.DiaChi || '—'}</td>
                    <td className="text-center tabular-nums">
                      <span className="price-badge">{kh.DiemTichLuy} điểm</span>
                    </td>
                    <td className="text-right">
                      {kh.MaKH > 1 && (
                        <button
                          onClick={() => setCustomerModal({ ...kh })}
                          className="neo-btn rounded-full py-1 px-3 text-xs"
                        >
                          <i className="bx bx-edit-alt" style={{ color: 'var(--accent-red)' }} />
                          Sửa
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUPPLIERS */}
      {isAdmin && tab === 'suppliers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {suppliers.map((ncc) => (
            <div key={ncc.MaNCC} className="course-card flex justify-between items-start gap-4">
              <div className="space-y-1">
                <span className="code-badge">NCC #{ncc.MaNCC}</span>
                <h5 className="text-lg font-bold pt-1 m-0">{ncc.TenNCC}</h5>
                <p className="text-xs m-0" style={{ color: 'var(--ink-light)' }}>
                  <i className="bx bx-phone mr-1" /> {ncc.SoDienThoai} •{' '}
                  {ncc.Email || 'Chưa có email'}
                </p>
                <p className="text-xs m-0" style={{ color: 'var(--ink-light)' }}>
                  <i className="bx bx-map mr-1" /> {ncc.DiaChi}
                </p>
              </div>
              <button
                onClick={() => setSupplierModal({ ...ncc })}
                className="neo-btn rounded-full py-1.5 px-3.5 text-xs shrink-0"
              >
                <i className="bx bx-edit-alt" style={{ color: 'var(--accent-red)' }} /> Sửa
              </button>
            </div>
          ))}
        </div>
      )}

      {/* STAFF */}
      {isAdmin && tab === 'staff' && (
        <div className="widget">
          <div className="overflow-x-auto">
            <table className="learnm-table text-sm">
              <thead>
                <tr>
                  <th className="text-left">Tài khoản</th>
                  <th className="text-left">Họ và Tên</th>
                  <th className="text-left">Số điện thoại</th>
                  <th className="text-left">Vai trò</th>
                  <th className="text-left">Trạng thái</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map((nv) => (
                  <tr key={nv.MaNV}>
                    <td>
                      <span className="code-badge">{nv.TaiKhoan}</span>
                    </td>
                    <td className="font-bold">{nv.HoTen}</td>
                    <td style={{ color: 'var(--ink-light)' }}>{nv.SoDienThoai}</td>
                    <td>
                      {nv.VaiTro === 'Admin' ? (
                        <span
                          className="px-3 py-1 rounded-full text-xs font-bold"
                          style={{
                            background: 'rgba(255, 93, 143, 0.14)',
                            color: 'var(--accent-red)',
                          }}
                        >
                          Quản trị viên
                        </span>
                      ) : (
                        <span
                          className="px-3 py-1 rounded-full text-xs font-bold"
                          style={{
                            background: 'rgba(131, 197, 190, 0.2)',
                            color: 'var(--accent-green)',
                          }}
                        >
                          Thu ngân
                        </span>
                      )}
                    </td>
                    <td>
                      {nv.TrangThai ? (
                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-bold"
                          style={{ color: 'var(--accent-green)' }}
                        >
                          <i className="bx bxs-circle text-[8px]" /> Đang HĐ
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-bold"
                          style={{ color: 'var(--ink-light)' }}
                        >
                          <i className="bx bxs-circle text-[8px]" /> Tạm khóa
                        </span>
                      )}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => setStaffModal({ ...nv })}
                        className="neo-btn rounded-full py-1 px-3 text-xs"
                      >
                        <i className="bx bx-edit-alt" style={{ color: 'var(--accent-red)' }} />
                        Sửa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Modal */}
      <Modal
        open={Boolean(customerModal)}
        onClose={() => setCustomerModal(null)}
        title={customerModal?.MaKH ? 'Cập nhật Khách hàng' : 'Thêm Khách hàng Mới'}
      >
        {customerModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (saveKhachHang(customerModal).ok) setCustomerModal(null);
            }}
            className="space-y-4 text-sm"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Họ và tên *</label>
              <input
                type="text"
                required
                value={customerModal.HoTen}
                onChange={(e) => setCustomerModal({ ...customerModal, HoTen: e.target.value })}
                className="learnm-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Số điện thoại *</label>
              <input
                type="text"
                required
                value={customerModal.SoDienThoai}
                onChange={(e) =>
                  setCustomerModal({ ...customerModal, SoDienThoai: e.target.value })
                }
                className="learnm-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Địa chỉ</label>
              <input
                type="text"
                value={customerModal.DiaChi || ''}
                onChange={(e) => setCustomerModal({ ...customerModal, DiaChi: e.target.value })}
                className="learnm-input"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCustomerModal(null)}
                className="neo-btn rounded-full px-5 py-2 text-xs"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="neo-btn neo-btn-primary rounded-full px-5 py-2 text-xs"
              >
                Lưu khách hàng
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Supplier Modal */}
      <Modal
        open={Boolean(supplierModal)}
        onClose={() => setSupplierModal(null)}
        title={supplierModal?.MaNCC ? 'Cập nhật Nhà cung cấp' : 'Thêm Nhà cung cấp'}
      >
        {supplierModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (saveNhaCungCap(supplierModal).ok) setSupplierModal(null);
            }}
            className="space-y-4 text-sm"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Tên nhà cung cấp *</label>
              <input
                type="text"
                required
                value={supplierModal.TenNCC}
                onChange={(e) => setSupplierModal({ ...supplierModal, TenNCC: e.target.value })}
                className="learnm-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">SĐT *</label>
                <input
                  type="text"
                  required
                  value={supplierModal.SoDienThoai}
                  onChange={(e) =>
                    setSupplierModal({ ...supplierModal, SoDienThoai: e.target.value })
                  }
                  className="learnm-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email</label>
                <input
                  type="email"
                  value={supplierModal.Email || ''}
                  onChange={(e) => setSupplierModal({ ...supplierModal, Email: e.target.value })}
                  className="learnm-input"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Địa chỉ *</label>
              <input
                type="text"
                required
                value={supplierModal.DiaChi}
                onChange={(e) => setSupplierModal({ ...supplierModal, DiaChi: e.target.value })}
                className="learnm-input"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSupplierModal(null)}
                className="neo-btn rounded-full px-5 py-2 text-xs"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="neo-btn neo-btn-primary rounded-full px-5 py-2 text-xs"
              >
                Lưu nhà cung cấp
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Staff Modal */}
      <Modal
        open={Boolean(staffModal)}
        onClose={() => setStaffModal(null)}
        title={staffModal?.MaNV ? 'Cập nhật Nhân viên' : 'Thêm Nhân viên Mới'}
      >
        {staffModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (saveNhanVien(staffModal).ok) setStaffModal(null);
            }}
            className="space-y-4 text-sm"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Họ và tên *</label>
              <input
                type="text"
                required
                value={staffModal.HoTen}
                onChange={(e) => setStaffModal({ ...staffModal, HoTen: e.target.value })}
                className="learnm-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Tài khoản *</label>
                <input
                  type="text"
                  required
                  value={staffModal.TaiKhoan}
                  onChange={(e) => setStaffModal({ ...staffModal, TaiKhoan: e.target.value })}
                  className="learnm-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Mật khẩu *</label>
                <input
                  type="text"
                  required
                  value={staffModal.MatKhau}
                  onChange={(e) => setStaffModal({ ...staffModal, MatKhau: e.target.value })}
                  className="learnm-input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">SĐT *</label>
                <input
                  type="text"
                  required
                  value={staffModal.SoDienThoai}
                  onChange={(e) => setStaffModal({ ...staffModal, SoDienThoai: e.target.value })}
                  className="learnm-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Vai trò</label>
                <select
                  value={staffModal.VaiTro}
                  onChange={(e) => setStaffModal({ ...staffModal, VaiTro: e.target.value })}
                  className="learnm-input"
                >
                  <option value="Staff">Thu ngân (Staff)</option>
                  <option value="Admin">Quản trị viên (Admin)</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={Boolean(staffModal.TrangThai)}
                onChange={(e) => setStaffModal({ ...staffModal, TrangThai: e.target.checked })}
                style={{ accentColor: 'var(--accent-red)' }}
                className="w-4 h-4"
              />
              <span>Đang hoạt động</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStaffModal(null)}
                className="neo-btn rounded-full px-5 py-2 text-xs"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="neo-btn neo-btn-primary rounded-full px-5 py-2 text-xs"
              >
                Lưu nhân viên
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
