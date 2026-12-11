document.addEventListener('DOMContentLoaded', () => {
  // inisialisasi modul penyimpanan & elemen DOM halaman riwayat
  const storage = window.WellPlateStorage;
  if (!storage) return;

  const authSection = document.getElementById('auth-section');
  const historySection = document.getElementById('history-section');
  const authForm = document.getElementById('auth-form');
  const nameInput = document.getElementById('auth-name');
  const emailInput = document.getElementById('auth-email');
  const nameErr = document.getElementById('error-auth-name');
  const emailErr = document.getElementById('error-auth-email');

  const greetingEl = document.getElementById('user-greeting');
  const userEmailEl = document.getElementById('user-email');
  const statusEl = document.getElementById('history-status');
  const countEl = document.getElementById('history-count');
  const tableWrap = document.getElementById('history-table-wrapper');
  const tableBody = document.getElementById('history-tbody');
  const emptyBox = document.getElementById('history-empty');
  const clearBtn = document.getElementById('clear-history-btn');
  const logoutBtn = document.getElementById('logout-btn');

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const CHIP_CLASS =
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold before:h-1.5 before:w-1.5 before:rounded-full';

  // tentukan warna badge kategori BMI
  function getChipClass(label) {
    const key = String(label).trim().toLowerCase();
    if (key === 'kurus') return `${CHIP_CLASS} border-sky-200 bg-sky-50 text-sky-800 before:bg-sky-500`;
    if (key === 'normal') return `${CHIP_CLASS} border-emerald-200 bg-emerald-50 text-emerald-800 before:bg-emerald-500`;
    if (key === 'obesitas') return `${CHIP_CLASS} border-rose-200 bg-rose-50 text-rose-800 before:bg-rose-500`;
    return `${CHIP_CLASS} border-amber-200 bg-amber-50 text-amber-800 before:bg-amber-500`;
  }

  // format angka ke standar lokal Indonesia
  function formatNum(value, decimals) {
    return Number(value).toLocaleString('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  // ubah tanggal ISO ke format ringkas (contoh: 11 Des 2026)
  function formatDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  // tampilkan atau sembunyikan pesan error input
  function setError(input, errEl, message) {
    if (!input || !errEl) return;
    errEl.textContent = message;
    errEl.classList.toggle('hidden', !message);
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  // tampilkan pesan status pada panel riwayat
  function setStatus(message) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle('hidden', !message);
  }

  // render daftar catatan pemeriksaan tersimpan ke tabel
  function renderTable() {
    const list = storage.getRecords();
    tableBody.innerHTML = '';

    if (countEl) countEl.textContent = `${list.length} catatan`;

    if (list.length === 0) {
      tableWrap.classList.add('hidden');
      emptyBox.classList.remove('hidden');
      return;
    }

    emptyBox.classList.add('hidden');
    tableWrap.classList.remove('hidden');

    list.forEach((item) => {
      const row = document.createElement('tr');
      row.className = 'transition-colors hover:bg-primary-light/35';

      const dateTd = document.createElement('td');
      dateTd.className = 'whitespace-nowrap px-4 py-3.5 text-ink';
      dateTd.textContent = formatDate(item.createdAt);

      const bmiTd = document.createElement('td');
      bmiTd.className = 'whitespace-nowrap px-4 py-3.5 font-heading font-bold text-primary-dark';
      bmiTd.textContent = formatNum(item.bmi, 1);

      const catTd = document.createElement('td');
      catTd.className = 'whitespace-nowrap px-4 py-3.5';
      const chip = document.createElement('span');
      chip.className = getChipClass(item.category);
      chip.textContent = item.category;
      catTd.appendChild(chip);

      const calTd = document.createElement('td');
      calTd.className = 'whitespace-nowrap px-4 py-3.5 text-ink';
      calTd.textContent = `${formatNum(item.calories, 0)} kkal`;

      const waterTd = document.createElement('td');
      waterTd.className = 'whitespace-nowrap px-4 py-3.5 text-ink';
      const decimals = item.waterMl && item.waterMl % 100 !== 0 ? 2 : 1;
      waterTd.textContent = `${formatNum(item.waterLiters, decimals)} liter`;

      row.appendChild(dateTd);
      row.appendChild(bmiTd);
      row.appendChild(catTd);
      row.appendChild(calTd);
      row.appendChild(waterTd);
      tableBody.appendChild(row);
    });
  }

  // atur tampilan antara form masuk atau daftar riwayat sesuai status akun
  function refreshView() {
    const user = storage.getUser();
    setStatus('');

    if (!user) {
      authSection.classList.remove('hidden');
      historySection.classList.add('hidden');
      return;
    }

    authSection.classList.add('hidden');
    historySection.classList.remove('hidden');
    greetingEl.textContent = `Halo, ${user.name}`;
    userEmailEl.textContent = `Masuk sebagai ${user.email}`;
    renderTable();
  }

  // validasi input nama & email pada form masuk/daftar
  function checkAuth() {
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();

    let nameMsg = '';
    if (!name) nameMsg = 'Nama lengkap wajib diisi.';
    else if (name.length < 2) nameMsg = 'Nama lengkap minimal terdiri dari 2 karakter.';

    let emailMsg = '';
    if (!email) emailMsg = 'Alamat email wajib diisi.';
    else if (!EMAIL_REGEX.test(email)) emailMsg = 'Format email tidak valid. Contoh: nama@email.com';

    setError(nameInput, nameErr, nameMsg);
    setError(emailInput, emailErr, emailMsg);

    if (nameMsg || emailMsg) return null;
    return { name, email };
  }

  // bersihkan error saat mengetik & proses submit form akun
  nameInput.addEventListener('input', () => setError(nameInput, nameErr, ''));
  emailInput.addEventListener('input', () => setError(emailInput, emailErr, ''));

  authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = checkAuth();
    if (!user) return;

    const saved = storage.saveUser(user);
    if (!saved) {
      setError(
        emailInput,
        emailErr,
        'Gagal menyimpan data akun di browser. Pastikan penyimpanan lokal tidak diblokir.'
      );
      return;
    }

    authForm.reset();
    refreshView();
    window.dispatchEvent(new Event('wellplate:authchange'));
  });

  // aksi hapus riwayat, keluar akun, & sinkronisasi perubahan sesi
  clearBtn?.addEventListener('click', () => {
    if (storage.getRecords().length === 0) {
      setStatus('Belum ada riwayat pemeriksaan untuk dihapus.');
      return;
    }

    if (!window.confirm('Yakin ingin menghapus seluruh riwayat pemeriksaan tersimpan?')) return;

    if (storage.clearRecords()) {
      renderTable();
      setStatus('Seluruh riwayat pemeriksaan telah dihapus.');
    } else {
      setStatus('Gagal menghapus riwayat dari penyimpanan browser.');
    }
  });

  logoutBtn?.addEventListener('click', () => {
    storage.logoutUser();
    refreshView();
    window.dispatchEvent(new Event('wellplate:authchange'));
  });

  window.addEventListener('wellplate:authchange', refreshView);

  // muat tampilan awal saat halaman dibuka
  refreshView();
});