import React, { useState, useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import POSPage from './pages/POSPage';
import ProductsPage from './pages/ProductsPage';
import ImportsPage from './pages/ImportsPage';
import InvoicesPage from './pages/InvoicesPage';
import PartnersStaffPage from './pages/PartnersStaffPage';

function MainShell() {
  const { currentUser, logout, resetDemoData, toast, vwThongTinSanPham } = useStore();
  const [activePage, setActivePage] = useState('pos');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  });

  const isAdmin = currentUser?.VaiTro === 'Admin';

  useEffect(() => {
    if (currentUser) {
      setActivePage(currentUser.VaiTro === 'Admin' ? 'dashboard' : 'pos');
    }
  }, [currentUser?.VaiTro]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (next === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('taphoa_theme', next);
    } catch (e) {}
  };

  if (!currentUser) {
    return <LoginPage theme={theme} onToggleTheme={toggleTheme} />;
  }

  const lowStockCount = vwThongTinSanPham.filter(
    (s) => s.TrangThai && s.SoLuongTon <= 10
  ).length;

  const navItems = [
    ...(isAdmin ? [{ id: 'dashboard', label: 'Tổng quan', icon: 'bx-grid-alt' }] : []),
    { id: 'pos', label: 'Bán hàng', icon: 'bx-cart-alt' },
    {
      id: 'products',
      label: 'Hàng hóa',
      icon: 'bx-package',
      badge: lowStockCount > 0 ? lowStockCount : null,
    },
    ...(isAdmin ? [{ id: 'imports', label: 'Nhập kho', icon: 'bx-archive-in' }] : []),
    { id: 'invoices', label: 'Hóa đơn', icon: 'bx-receipt' },
    {
      id: 'partners',
      label: isAdmin ? 'Đối tác & Nhân sự' : 'Khách hàng',
      icon: 'bx-group',
    },
  ];

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    currentUser.HoTen
  )}&background=FF5D8F&color=fff&bold=true`;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Floating Pill Sticky Header (Exact QuanLyLopHoc style) */}
      <nav className="site-header">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="circle-btn lg:hidden"
            title="Menu"
          >
            <i className={`bx ${mobileMenuOpen ? 'bx-x' : 'bx-menu'}`} />
          </button>

          <div
            onClick={() => setActivePage(isAdmin ? 'dashboard' : 'pos')}
            className="site-logo"
          >
            <i className="bx bx-store-alt text-2xl" />
            <span>Shop Management</span>
          </div>
        </div>

        {/* Center Nav Pills */}
        <div className="hidden lg:flex items-center gap-1 flex-wrap justify-center">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`nav-pill ${activePage === item.id ? 'active' : ''}`}
            >
              <i className={`bx ${item.icon} text-base`} />
              <span>{item.label}</span>
              {item.badge && (
                <span
                  style={{
                    background: 'var(--accent-red)',
                    color: '#fff',
                    borderRadius: '50rem',
                    padding: '1px 7px',
                    fontSize: '0.7rem',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Right User Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={toggleTheme}
            className="circle-btn"
            title={theme === 'dark' ? 'Chuyển sang Giao diện Sáng' : 'Chuyển sang Giao diện Tối'}
          >
            <i className={`bx ${theme === 'dark' ? 'bx-sun' : 'bx-moon'}`} />
          </button>

          <button
            onClick={resetDemoData}
            className="circle-btn"
            title="Khôi phục dữ liệu mẫu ban đầu"
          >
            <i className="bx bx-revision" />
          </button>

          <div className="hidden sm:block text-right leading-tight">
            <div className="font-extrabold text-sm" style={{ color: 'var(--ink-dark)' }}>
              {currentUser.HoTen}
            </div>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--ink-light)' }}>
              {isAdmin ? 'Quản trị viên' : 'Nhân viên thu ngân'}
            </div>
          </div>

          <img
            src={avatarUrl}
            alt={currentUser.HoTen}
            className="w-10 h-10 rounded-full border-2 border-white shadow-sm hidden sm:block"
          />

          <button onClick={logout} className="circle-btn" title="Đăng xuất">
            <i className="bx bx-log-out" />
          </button>
        </div>
      </nav>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden mx-4 mt-3 widget p-3 grid grid-cols-2 gap-2 z-30">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id);
                setMobileMenuOpen(false);
              }}
              className={`nav-pill justify-start ${activePage === item.id ? 'active' : ''}`}
            >
              <i className={`bx ${item.icon} text-base`} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Content Area */}
      <main key={activePage} className="site-content">
        {activePage === 'dashboard' && <DashboardPage onNavigate={setActivePage} />}
        {activePage === 'pos' && <POSPage />}
        {activePage === 'products' && <ProductsPage />}
        {activePage === 'imports' && <ImportsPage />}
        {activePage === 'invoices' && <InvoicesPage />}
        {activePage === 'partners' && <PartnersStaffPage />}
      </main>

      {/* Footer (Exact QuanLyLopHoc style) */}
      <footer className="site-footer">
        <div
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.4rem',
            fontWeight: 800,
            color: 'var(--accent-red)',
            marginBottom: '0.35rem',
          }}
        >
          <i className="bx bx-store-alt mr-1" /> Shop Management
        </div>
        <p className="m-0 text-xs font-medium" style={{ color: 'var(--ink-light)' }}>
          Hệ thống Quản lý Cửa hàng Tạp hóa • Lập trình với Cơ sở dữ liệu © 2026
        </p>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            backgroundColor:
              toast.type === 'error' ? 'var(--accent-orange)' : 'var(--card-bg)',
            color: 'var(--ink-dark)',
            border: '1px solid var(--accent-red)',
            borderRadius: 'var(--radius-pill)',
            boxShadow: 'var(--shadow-hover)',
          }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3 text-sm font-bold"
        >
          <i
            className={`bx text-lg ${
              toast.type === 'error' ? 'bx-error-circle' : 'bx-check-circle'
            }`}
            style={{
              color:
                toast.type === 'error' ? 'var(--ink-dark)' : 'var(--accent-green)',
            }}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <MainShell />
    </StoreProvider>
  );
}
