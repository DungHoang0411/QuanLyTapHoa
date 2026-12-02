import React from 'react';

export default function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-xl' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
      <div
        style={{
          backgroundColor: 'var(--bg-cream)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-box)',
          boxShadow: 'var(--shadow-hover)',
          color: 'var(--ink-dark)',
        }}
        className={`w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden`}
      >
        <div
          style={{ borderBottom: '1px dashed var(--border-color)' }}
          className="flex items-center justify-between px-6 py-4"
        >
          <div>
            <h4 className="text-lg font-bold m-0" style={{ fontFamily: 'var(--font-serif)' }}>
              {title}
            </h4>
            {subtitle && (
              <p className="text-xs mt-0.5 mb-0" style={{ color: 'var(--ink-light)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="circle-btn"
            style={{ width: 34, height: 34, fontSize: '1.1rem' }}
            title="Đóng"
          >
            <i className="bx bx-x" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
