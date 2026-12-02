export function formatCurrency(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('vi-VN').format(num) + ' ₫';
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Tương đương UDF fn_ChuanHoaChuoi trong SQL Server
export function normalizeText(str) {
  if (!str) return '';
  return String(str).trim().replace(/\s+/g, ' ');
}

// Tương đương UDF fn_TinhTienSauGiam (làm tròn đến hàng nghìn)
export function calcDiscountedAmount(total, percent) {
  const p = Math.min(100, Math.max(0, Number(percent) || 0));
  const raw = (Number(total) || 0) * (1 - p / 100);
  return Math.round(raw / 1000) * 1000;
}

// Tính số ngày còn lại đến hạn sử dụng (DATEDIFF(DAY, GETDATE(), HanSuDung))
export function getDaysUntilExpiry(expiryDateStr) {
  if (!expiryDateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDateStr);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
}

export function addDaysToTodayISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}
