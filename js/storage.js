window.WellPlateStorage = (() => {
  const USER_KEY = 'wellplate_active_user';
  const RECORDS_KEY = 'wellplate_records_by_email';

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const data = JSON.parse(raw);
      return data !== null && data !== undefined ? data : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function getUser() {
    const user = readJson(USER_KEY, null);
    if (!user || typeof user.name !== 'string' || typeof user.email !== 'string') {
      return null;
    }
    const name = user.name.trim();
    const email = user.email.trim();
    return name && email ? { name, email } : null;
  }

  function saveUser(data) {
    if (!data || typeof data.name !== 'string' || typeof data.email !== 'string') {
      return null;
    }
    const user = {
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
    };
    if (!user.name || !user.email) return null;
    return writeJson(USER_KEY, user) ? user : null;
  }

  function logoutUser() {
    try {
      window.localStorage.removeItem(USER_KEY);
      return true;
    } catch {
      return false;
    }
  }

  function getAllRecords() {
    const map = readJson(RECORDS_KEY, {});
    return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
  }

  function getRecords() {
    const user = getUser();
    if (!user) return [];
    const list = getAllRecords()[user.email.toLowerCase()];
    return Array.isArray(list) ? list : [];
  }

  function saveRecord(record) {
    const user = getUser();
    if (!user || !record) return false;

    const email = user.email.toLowerCase();
    const map = getAllRecords();
    const current = Array.isArray(map[email]) ? map[email] : [];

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

    map[email] = [entry, ...current];
    return writeJson(RECORDS_KEY, map);
  }

  function clearRecords() {
    const user = getUser();
    if (!user) return false;

    const map = getAllRecords();
    map[user.email.toLowerCase()] = [];
    return writeJson(RECORDS_KEY, map);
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