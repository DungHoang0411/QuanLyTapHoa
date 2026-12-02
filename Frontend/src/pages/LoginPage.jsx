import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';

export default function LoginPage({ theme, onToggleTheme }) {
  const { login } = useStore();
  const [taiKhoan, setTaiKhoan] = useState('admin');
  const [matKhau, setMatKhau] = useState('123456');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login(taiKhoan, matKhau);
    if (!res.ok) setError(res.message);
  };

  const quickLogin = (acc, pass) => {
    setTaiKhoan(acc);
    setMatKhau(pass);
    setError('');
    login(acc, pass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Theme Toggle (Top Right - Exact QuanLyLopHoc style) */}
      <button
        type="button"
        onClick={onToggleTheme}
        className="circle-btn fixed top-7 right-7 z-20"
        style={{ width: 48, height: 48, fontSize: '1.4rem' }}
        title="Đổi giao diện Sáng / Tối"
      >
        <i className={`bx ${theme === 'dark' ? 'bx-sun' : 'bx-moon'}`} />
      </button>

      {/* Abstract Background Blobs */}
      <div className="bg-blob-1" />
      <div className="bg-blob-2" />

      <div className="w-full max-w-[450px] z-10 py-6">
        {/* App Brand */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <i
            className="bx bx-store-alt"
            style={{ fontSize: '2.5rem', color: 'var(--accent-red)' }}
          />
          <span
            style={{
              fontSize: '1.9rem',
              fontFamily: 'var(--font-serif)',
              fontWeight: 800,
              color: 'var(--accent-red)',
            }}
          >
            Shop Management
          </span>
        </div>

        {/* Auth Card */}
        <div
          className="widget p-8 sm:p-9"
          style={{ backgroundColor: 'var(--wood-light)' }}
        >
          <h4 className="text-xl font-bold mb-1.5">Chào mừng trở lại! 👋</h4>
          <p className="text-sm mb-6" style={{ color: 'var(--ink-light)' }}>
            Vui lòng đăng nhập vào tài khoản của bạn để tiếp tục.
          </p>

          {error && (
            <div
              className="mb-4 p-3 text-xs font-semibold rounded-xl"
              style={{
                backgroundColor: 'var(--accent-orange)',
                color: '#4A192C',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-1.5">
                Mã định danh (Tài khoản)
              </label>
              <input
                type="text"
                required
                value={taiKhoan}
                onChange={(e) => setTaiKhoan(e.target.value)}
                placeholder="VD: admin hoặc bich.tt"
                className="learnm-input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-bold">Mật khẩu</label>
                <span
                  className="text-xs font-semibold"
                  style={{ color: 'var(--accent-red)' }}
                >
                  Mặc định: 123456
                </span>
              </div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={matKhau}
                  onChange={(e) => setMatKhau(e.target.value)}
                  placeholder="••••••••••••"
                  className="learnm-input pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-lg cursor-pointer"
                  style={{ color: 'var(--ink-light)' }}
                >
                  <i className={`bx ${showPass ? 'bx-show' : 'bx-hide'}`} />
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="neo-btn neo-btn-primary w-full py-3.5 text-sm font-bold"
                style={{ borderRadius: 12 }}
              >
                Đăng nhập hệ thống
              </button>
            </div>
          </form>

          {/* Quick Demo Role Pills */}
          <div
            className="mt-6 pt-5"
            style={{ borderTop: '1px dashed var(--border-color)' }}
          >
            <p
              className="text-xs font-bold uppercase tracking-wider text-center mb-3"
              style={{ color: 'var(--ink-light)' }}
            >
              Chuyển nhanh tài khoản Demo
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => quickLogin('admin', '123456')}
                className="neo-btn rounded-full py-2 text-xs"
              >
                <i className="bx bxs-shield-alt-2" style={{ color: 'var(--accent-red)' }} />
                Quản trị viên
              </button>
              <button
                type="button"
                onClick={() => quickLogin('bich.tt', '123456')}
                className="neo-btn rounded-full py-2 text-xs"
              >
                <i className="bx bxs-cart" style={{ color: 'var(--accent-green)' }} />
                Thu ngân
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
