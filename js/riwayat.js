// Logika masuk/daftar akun lokal dan tampilan tabel riwayat pemeriksaan
document.addEventListener('DOMContentLoaded', () => {
  const storage = window.WellPlateStorage;
  if (!storage) return;

  const authSection = document.getElementById('auth-section');
  const historySection = document.getElementById('history-section');
  const authForm = document.getElementById('auth-form');
  const nameInput = document.getElementById('auth-name');
  const emailInput = document.getElementById('auth-email');
  const nameError = document.getElementById('error-auth-name');
  const emailError = document.getElementById('error-auth-email');

  const greetingEl = document.getElementById('user-greeting');
  const userEmailEl = document.getElementById('user-email');
  const historyStatusEl = document.getElementById('history-status');
  const historyCountEl = document.getElementById('history-count');
  const tableWrapperEl = document.getElementById('history-table-wrapper');
  const tableBodyEl = document.getElementById('history-tbody');
  const emptyStateEl = document.getElementById('history-empty');
  const clearHistoryBtn = document.getElementById('clear-history-btn');
  const logoutBtn = document.getElementById('logout-btn');

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const CHIP_BASE_CLASS =
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold before:h-1.5 before:w-1.5 before:rounded-full';

  function getCategoryChipClass(categoryLabel) {
    const normalized = String(categoryLabel).trim().toLowerCase();
    if (normalized === 'kurus') {
      return `${CHIP_BASE_CLASS} border-sky-200 bg-sky-50 text-sky-800 before:bg-sky-500`;
    }
    if (normalized === 'normal') {
      return `${CHIP_BASE_CLASS} border-emerald-200 bg-emerald-50 text-emerald-800 before:bg-emerald-500`;
    }
    if (normalized === 'obesitas') {
      return `${CHIP_BASE_CLASS} border-rose-200 bg-rose-50 text-rose-800 before:bg-rose-500`;
    }
    return `${CHIP_BASE_CLASS} border-amber-200 bg-amber-50 text-amber-800 before:bg-amber-500`;
  }

  function formatDecimal(value, decimals) {
    return Number(value).toLocaleString('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function formatDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
      inputEl.setAttribute('aria-invalid', 'true');
    } else {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      inputEl.removeAttribute('aria-invalid');
    }
  }

  function showStatusMessage(message) {
    if (!historyStatusEl) return;
    if (!message) {
      historyStatusEl.textContent = '';
      historyStatusEl.classList.add('hidden');
      return;
    }
    historyStatusEl.textContent = message;
    historyStatusEl.classList.remove('hidden');
  }

  function renderRecordsTable() {
    const records = storage.getRecords();
    tableBodyEl.innerHTML = '';

    if (historyCountEl) {
      historyCountEl.textContent = `${records.length} catatan`;
    }

    if (records.length === 0) {
      tableWrapperEl.classList.add('hidden');
      emptyStateEl.classList.remove('hidden');
      return;
    }

    emptyStateEl.classList.add('hidden');
    tableWrapperEl.classList.remove('hidden');

    records.forEach((record) => {
      const row = document.createElement('tr');
      row.className = 'transition-colors hover:bg-primary-light/35';

      const dateCell = document.createElement('td');
      dateCell.className = 'whitespace-nowrap px-4 py-3.5 text-ink';
      dateCell.textContent = formatDate(record.createdAt);

      const bmiCell = document.createElement('td');
      bmiCell.className = 'whitespace-nowrap px-4 py-3.5 font-heading font-bold text-primary-dark';
      bmiCell.textContent = formatDecimal(record.bmi, 1);

      const categoryCell = document.createElement('td');
      categoryCell.className = 'whitespace-nowrap px-4 py-3.5';
      const chip = document.createElement('span');
      chip.className = getCategoryChipClass(record.category);
      chip.textContent = record.category;
      categoryCell.appendChild(chip);

      const caloriesCell = document.createElement('td');
      caloriesCell.className = 'whitespace-nowrap px-4 py-3.5 text-ink';
      caloriesCell.textContent = `${formatDecimal(record.calories, 0)} kkal`;

      const waterCell = document.createElement('td');
      waterCell.className = 'whitespace-nowrap px-4 py-3.5 text-ink';
      const literDecimals = record.waterMl && record.waterMl % 100 !== 0 ? 2 : 1;
      waterCell.textContent = `${formatDecimal(record.waterLiters, literDecimals)} liter`;

      row.appendChild(dateCell);
      row.appendChild(bmiCell);
      row.appendChild(categoryCell);
      row.appendChild(caloriesCell);
      row.appendChild(waterCell);
      tableBodyEl.appendChild(row);
    });
  }

  function updateView() {
    const activeUser = storage.getUser();
    showStatusMessage('');

    if (!activeUser) {
      authSection.classList.remove('hidden');
      historySection.classList.add('hidden');
      return;
    }

    authSection.classList.add('hidden');
    historySection.classList.remove('hidden');
    greetingEl.textContent = `Halo, ${activeUser.name}`;
    userEmailEl.textContent = `Masuk sebagai ${activeUser.email}`;
    renderRecordsTable();
  }

  function validateAuthForm() {
    const rawName = nameInput.value.trim();
    const rawEmail = emailInput.value.trim();

    let nameMsg = '';
    if (!rawName) {
      nameMsg = 'Nama lengkap wajib diisi.';
    } else if (rawName.length < 2) {
      nameMsg = 'Nama lengkap minimal terdiri dari 2 karakter.';
    }

    let emailMsg = '';
    if (!rawEmail) {
      emailMsg = 'Alamat email wajib diisi.';
    } else if (!EMAIL_PATTERN.test(rawEmail)) {
      emailMsg = 'Format email tidak valid. Contoh: nama@email.com';
    }

    setFieldError(nameInput, nameError, nameMsg);
    setFieldError(emailInput, emailError, emailMsg);

    if (nameMsg || emailMsg) {
      return null;
    }
    return { name: rawName, email: rawEmail };
  }

  nameInput.addEventListener('input', () => setFieldError(nameInput, nameError, ''));
  emailInput.addEventListener('input', () => setFieldError(emailInput, emailError, ''));

  authForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const validUser = validateAuthForm();
    if (!validUser) return;

    const saved = storage.saveUser(validUser);
    if (!saved) {
      setFieldError(
        emailInput,
        emailError,
        'Gagal menyimpan data akun di browser. Pastikan penyimpanan lokal tidak diblokir.'
      );
      return;
    }

    authForm.reset();
    updateView();
    window.dispatchEvent(new Event('wellplate:authchange'));
  });

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
      const records = storage.getRecords();
      if (records.length === 0) {
        showStatusMessage('Belum ada riwayat pemeriksaan untuk dihapus.');
        return;
      }

      const confirmed = window.confirm('Yakin ingin menghapus seluruh riwayat pemeriksaan tersimpan?');
      if (!confirmed) return;

      const cleared = storage.clearRecords();
      if (cleared) {
        renderRecordsTable();
        showStatusMessage('Seluruh riwayat pemeriksaan telah dihapus.');
      } else {
        showStatusMessage('Gagal menghapus riwayat dari penyimpanan browser.');
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      storage.logoutUser();
      updateView();
      window.dispatchEvent(new Event('wellplate:authchange'));
    });
  }

  // Dengarkan perubahan login/logout dari modal navbar agar tampilan langsung sinkron
  window.addEventListener('wellplate:authchange', updateView);

  updateView();
});