/* ==========================================================================
   SUPABASE AUTH + ОБЛАЧНАЯ СИНХРОНИЗАЦИЯ — «ФАСАД 3D»
   Активируется автоматически, когда в public/supabase_config.json указаны:
   enabled: true, url: "https://xxxx.supabase.co", publishableKey: "sb_publishable_..."
   Использует ТОЛЬКО публичный ключ (НИКОГДА service_role / sb_secret_!)
   и строгие RLS-политики из supabase/schema.sql.
   ========================================================================== */

window.FASAD_SUPABASE = (() => {
  'use strict';

  const SDK_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.min.js';
  const state = {
    enabled: false,
    ready: false,
    config: null,
    client: null,
    session: null,
    user: null,
    lastError: ''
  };
  const listeners = new Set();

  function emit() {
    listeners.forEach(fn => {
      try { fn({ ...state }); } catch {}
    });
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function loadSdkScript() {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      return Promise.resolve(true);
    }
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SDK_URL;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.onload = () => resolve(true);
      s.onerror = () => reject(new Error('Не удалось загрузить @supabase/supabase-js'));
      document.head.appendChild(s);
    });
  }

  function init() {
    if (typeof fetch !== 'function') return Promise.resolve(false);
    return fetch(`public/supabase_config.json?t=${Date.now()}`, { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : null))
      .then(async cfg => {
        if (!cfg || !cfg.enabled || !cfg.url || !cfg.publishableKey) {
          state.enabled = false;
          state.ready = true;
          emit();
          return false;
        }
        if (String(cfg.publishableKey).startsWith('sb_secret_')) {
          state.lastError = 'Заблокирован секретный ключ — используйте только публичный publishable/anon key!';
          state.enabled = false;
          state.ready = true;
          emit();
          return false;
        }
        state.config = cfg;
        state.enabled = true;
        await loadSdkScript();
        state.client = window.supabase.createClient(cfg.url, cfg.publishableKey, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        });
        const { data } = await state.client.auth.getSession();
        state.session = (data && data.session) || null;
        state.user = state.session ? state.session.user : null;
        state.client.auth.onAuthStateChange((_event, session) => {
          state.session = session || null;
          state.user = session ? session.user : null;
          emit();
        });
        state.ready = true;
        emit();
        return true;
      })
      .catch(err => {
        state.lastError = String((err && err.message) || err || 'Ошибка инициализации Supabase');
        state.ready = true;
        emit();
        return false;
      });
  }

  function isEnabled() { return state.enabled && !!state.client; }
  function getUser() { return state.user; }
  function getLastError() { return state.lastError; }

  function getRedirectUrl() {
    return (state.config && state.config.redirectTo) || (location.origin + location.pathname);
  }

  function normEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  async function sendMagicLink(email, displayName) {
    if (!isEnabled()) return { error: 'Облако Supabase не подключено' };
    const { data, error } = await state.client.auth.signInWithOtp({
      email: normEmail(email),
      options: {
        emailRedirectTo: getRedirectUrl(),
        shouldCreateUser: true,
        data: displayName ? { display_name: String(displayName).trim() } : undefined
      }
    });
    return { data, error: error ? error.message : '' };
  }

  async function signUpPassword(email, password, displayName) {
    if (!isEnabled()) return { error: 'Облако Supabase не подключено' };
    const { data, error } = await state.client.auth.signUp({
      email: normEmail(email),
      password: String(password || ''),
      options: {
        emailRedirectTo: getRedirectUrl(),
        data: displayName ? { display_name: String(displayName).trim() } : undefined
      }
    });
    return { data, error: error ? error.message : '' };
  }

  async function signInPassword(email, password) {
    if (!isEnabled()) return { error: 'Облако Supabase не подключено' };
    const { data, error } = await state.client.auth.signInWithPassword({
      email: normEmail(email),
      password: String(password || '')
    });
    return { data, error: error ? error.message : '' };
  }

  async function signOut() {
    if (!isEnabled()) return { error: '' };
    const { error } = await state.client.auth.signOut();
    return { error: error ? error.message : '' };
  }

  async function loadProfile() {
    if (!isEnabled() || !state.user) return null;
    const { data, error } = await state.client
      .from('profiles')
      .select('display_name, city_id, onboarding_done, updated_at')
      .eq('user_id', state.user.id)
      .maybeSingle();
    if (error) return null;
    return data || null;
  }

  async function upsertProfile(patch) {
    if (!isEnabled() || !state.user) return { error: '' };
    const row = {
      user_id: state.user.id,
      display_name: String(patch.display_name || ''),
      city_id: String(patch.city_id || 'vologda'),
      onboarding_done: !!patch.onboarding_done,
      updated_at: new Date().toISOString()
    };
    const { error } = await state.client.from('profiles').upsert(row, { onConflict: 'user_id' });
    return { error: error ? error.message : '' };
  }

  async function loadBookings() {
    if (!isEnabled() || !state.user) return [];
    const { data, error } = await state.client
      .from('bookings')
      .select('id, city, customer_name, contact, note, style_id, summary_text, created_at')
      .eq('user_id', state.user.id)
      .order('created_at', { ascending: false })
      .limit(20);
    if (error || !Array.isArray(data)) return [];
    return data;
  }

  async function saveBooking(bk) {
    if (!isEnabled() || !state.user) return { error: '' };
    const row = {
      user_id: state.user.id,
      city: String(bk.city || ''),
      customer_name: String(bk.name || ''),
      contact: String(bk.contact || ''),
      note: String(bk.note || ''),
      style_id: String(bk.styleId || ''),
      cfg: bk.cfg || {},
      summary_text: String(bk.text || '')
    };
    const { error } = await state.client.from('bookings').insert(row);
    return { error: error ? error.message : '' };
  }

  async function loadUserProjects() {
    if (!isEnabled() || !state.user) return { rows: [], missingTable: false };
    const { data, error } = await state.client
      .from('user_projects')
      .select('id, title, kind, floor_plan, studio_cfg, balcony_cfg, notes, updated_at')
      .eq('user_id', state.user.id)
      .order('updated_at', { ascending: false })
      .limit(20);
    if (error) {
      const msg = String(error.message || '');
      const missing = error.code === '42P01' || msg.includes('user_projects') || msg.includes('schema cache');
      return { rows: [], missingTable: missing, error: msg };
    }
    return { rows: Array.isArray(data) ? data : [], missingTable: false };
  }

  async function saveUserProject(proj) {
    if (!isEnabled() || !state.user) return { error: 'Нужен вход в аккаунт' };
    const row = {
      id: String(proj.id || ('p_' + Date.now())),
      user_id: state.user.id,
      title: String(proj.title || 'Мой проект'),
      kind: ['room', 'apartment', 'house2', 'house3', 'garage'].includes(proj.kind) ? proj.kind : 'apartment',
      floor_plan: proj.floor_plan || {},
      studio_cfg: proj.studio_cfg || {},
      balcony_cfg: proj.balcony_cfg || {},
      notes: proj.notes || {},
      updated_at: new Date().toISOString()
    };
    const { error } = await state.client.from('user_projects').upsert(row, { onConflict: 'user_id,id' });
    if (error) {
      const msg = String(error.message || '');
      const missing = error.code === '42P01' || msg.includes('user_projects') || msg.includes('schema cache');
      return { error: msg, missingTable: missing };
    }
    return { error: '', missingTable: false };
  }

  async function deleteUserProject(id) {
    if (!isEnabled() || !state.user) return { error: '' };
    const { error } = await state.client.from('user_projects').delete().eq('user_id', state.user.id).eq('id', String(id));
    return { error: error ? error.message : '' };
  }

  async function clearMyData() {
    if (!isEnabled() || !state.user) return { error: '' };
    try { await state.client.from('user_projects').delete().eq('user_id', state.user.id); } catch {}
    await state.client.from('bookings').delete().eq('user_id', state.user.id);
    await state.client.from('profiles').delete().eq('user_id', state.user.id);
    return { error: '' };
  }

  return {
    init, onChange, isEnabled, getUser, getLastError,
    sendMagicLink, signUpPassword, signInPassword, signOut,
    loadProfile, upsertProfile, loadBookings, saveBooking,
    loadUserProjects, saveUserProject, deleteUserProject, clearMyData
  };
})();
