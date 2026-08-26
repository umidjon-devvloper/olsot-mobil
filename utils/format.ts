/**
 * Narxni formatlash: 1500000 -> "1 500 000"
 */
export const formatPrice = (price: number): string => {
  if (typeof price !== 'number' || isNaN(price)) return '0';
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

/**
 * USD summani 2 xona aniqlikda formatlash: 1234.5 -> "1 234.50"
 */
export const formatUsd = (value: number): string => {
  if (typeof value !== 'number' || isNaN(value)) return '0.00';
  const [whole, cents] = value.toFixed(2).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}.${cents}`;
};

/**
 * Telefon raqamni formatlash uchun
 * "+998901234567" -> "+998 90 123 45 67"
 */
export const formatPhone = (phone: string): string => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');

  if (cleaned.startsWith('998') && cleaned.length === 12) {
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8, 10)} ${cleaned.slice(10, 12)}`;
  }
  return phone;
};

/**
 * Telefon raqamni normalizatsiya qilish
 */
export const normalizePhone = (phone: string): string => {
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');
  if (cleaned.startsWith('+998')) return cleaned;
  if (cleaned.startsWith('998')) return '+' + cleaned;
  if (cleaned.length === 9) return '+998' + cleaned;
  return cleaned;
};

/**
 * Vaqtni formatlash: "2 daqiqa oldin"
 */
export const timeAgo = (date: string | Date, lang: 'uz' | 'ru' | 'en' = 'uz'): string => {
  const now = new Date();
  const then = new Date(date);
  const diff = Math.floor((now.getTime() - then.getTime()) / 1000);

  const labels = {
    uz: { sec: 'soniya oldin', min: 'daqiqa oldin', hr: 'soat oldin', day: 'kun oldin', now: 'hozir' },
    ru: { sec: 'сек назад', min: 'мин назад', hr: 'ч назад', day: 'дн назад', now: 'сейчас' },
    en: { sec: 's ago', min: 'm ago', hr: 'h ago', day: 'd ago', now: 'now' },
  };
  const l = labels[lang];

  if (diff < 10) return l.now;
  if (diff < 60) return `${diff} ${l.sec}`;
  if (diff < 3600) return `${Math.floor(diff / 60)} ${l.min}`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} ${l.hr}`;
  return `${Math.floor(diff / 86400)} ${l.day}`;
};
