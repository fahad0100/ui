export const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}
[c]));
export function createFormatters() {
  const ar = n => new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-US': 'ar-SA').format(n);
  const money = n => `${ar(n)} <small>ر.س</small>`;
  const date = value => new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-GB': 'ar-SA', {
    calendar: 'gregory', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Riyadh'
  }).format(new Date(value));
  const time = value => new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-GB': 'ar-SA', {
    hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Riyadh'
  }).format(new Date(value));
  function compactAgo(value) {
    const hours = Math.max(0,(Date.now() - new Date(value)) / 3600000);
    const english = document.documentElement.lang === 'en';
    return hours < 1 ?(english ? 'now': 'الآن'): hours < 24 ? ar(Math.floor(hours)) +(english ? 'h': 'س'): ar(Math.floor(hours / 24)) +(english ? 'd': 'ي');
  }
  function ago(value) {
    const hours = Math.max(0,(Date.now() - new Date(value)) / 3600000);
    if (document.documentElement.lang === 'en') return hours < 1 ? 'just now': hours < 24 ? Math.floor(hours) + ' hours ago': Math.floor(hours / 24) + ' days ago';
    return hours < 1 ? 'منذ قليل': hours < 24 ?`منذ ${ar(Math.floor(hours))} ساعة`:`منذ ${ar(Math.floor(hours / 24))} يوم`;
  }
  return {
    ar,
    money,
    date,
    time,
    compactAgo,
    ago
  };
}
