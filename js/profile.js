/* ==========================================================================
   ЛОКАЛЬНЫЙ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ (ТЕЛЕФОН / EMAIL) — БЕЗ ФЕЙКОВЫХ SMS
   Статический сайт на GitHub Pages не имеет сервера и SMS-шлюза, поэтому
   регистрация честно сохраняет профиль в браузере (localStorage), чтобы
   запомнить город, пройденное обучение, тест, бюджет и заявки.
   ========================================================================== */

window.FASAD_PROFILE = (() => {
  'use strict';
  const KEY = 'fasad_profile_v1';

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch { return false; }
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch {}
  }

  function formatPhone(val) {
    let d = String(val || '').replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d && !d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    if (!d) return '';
    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ') ' + d.slice(4, 7);
    if (d.length >= 7) out += '-' + d.slice(7, 9);
    if (d.length >= 9) out += '-' + d.slice(9, 11);
    return out;
  }

  function isValidPhone(val) {
    return String(val || '').replace(/\D/g, '').length === 11;
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(val || '').trim());
  }

  function shortLabel(prof) {
    if (!prof) return 'Войти';
    if (prof.name) return prof.name.slice(0, 14);
    if (prof.method === 'phone' && prof.contact) {
      const d = prof.contact.replace(/\D/g, '');
      return d.length >= 4 ? `···${d.slice(-4)}` : 'Профиль';
    }
    if (prof.contact) return prof.contact.split('@')[0].slice(0, 12);
    return 'Профиль';
  }

  return { load, save, clear, formatPhone, isValidPhone, isValidEmail, shortLabel };
})();
