// Abstraksi penyimpanan akun dan riwayat pemeriksaan di localStorage
window.WellPlateStorage = (function createStorage() {
  const USER_STORAGE_KEY = 'wellplate_active_user';
  const RECORDS_STORAGE_KEY = 'wellplate_records_by_email';

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeReadJson(key, fallbackValue) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallbackValue;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallbackValue;
    } catch (error) {
      return fallbackValue;
    }
  }

  function safeWriteJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function getUser() {
    const user = safeReadJson(USER_STORAGE_KEY, null);
    if (!user || typeof user.name !== 'string' || typeof user.email !== 'string') {
      return null;
    }
    const name = user.name.trim();
    const email = user.email.trim();
    if (!name || !email) return null;
    return { name, email };
  }

  function saveUser(userData) {
    if (!userData || typeof userData.name !== 'string' || typeof userData.email !== 'string') {
      return null;
    }
    const cleanUser = {
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
    };
    if (!cleanUser.name || !cleanUser.email) {
      return null;
    }
    const ok = safeWriteJson(USER_STORAGE_KEY, cleanUser);
    return ok ? cleanUser : null;
  }

  function logoutUser() {
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY);
      return true;
    } catch (error) {
      return false;
    }
  }

  function getRecordsMap() {
    const map = safeReadJson(RECORDS_STORAGE_KEY, {});
    return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
  }

  function getRecords() {
    const activeUser = getUser();
    if (!activeUser) return [];
    const map = getRecordsMap();
    const list = map[activeUser.email.toLowerCase()];
    return Array.isArray(list) ? list : [];
  }

  function saveRecord(record) {
    const activeUser = getUser();
    if (!activeUser || !record) return false;

    const emailKey = activeUser.email.toLowerCase();
    const map = getRecordsMap();
    const currentList = Array.isArray(map[emailKey]) ? map[emailKey] : [];

    const now = new Date();
    const entry = {
      id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now.toISOString(),
      bmi: Number(record.bmi),
      category: String(record.category || ''),
      calories: Number(record.calories),
      waterLiters: Number(record.waterLiters),
      waterMl: Number(record.waterMl || 0),
    };

    map[emailKey] = [entry, ...currentList];
    return safeWriteJson(RECORDS_STORAGE_KEY, map);
  }

  function clearRecords() {
    const activeUser = getUser();
    if (!activeUser) return false;

    const emailKey = activeUser.email.toLowerCase();
    const map = getRecordsMap();
    map[emailKey] = [];
    return safeWriteJson(RECORDS_STORAGE_KEY, map);
  }

  return {
    getUser,
    saveUser,
    logoutUser,
    getRecords,
    saveRecord,
    clearRecords,
    escapeHtml,
  };
})();
