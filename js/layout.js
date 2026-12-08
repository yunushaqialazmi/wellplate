// Komponen navbar (fixed + transisi scroll), footer, modal login, dan animasi scroll WellPlate
(function initLayout() {
  const NAV_ITEMS = [
    { label: 'Beranda', href: 'index.html' },
    { label: 'Kalkulator', href: 'kalkulator.html' },
    { label: 'Panduan Gizi', href: 'panduan.html' },
    { label: 'Artikel', href: 'artikel.html' },
    { label: 'Riwayat', href: 'riwayat.html' },
  ];

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function getCurrentPage() {
    const fileName = window.location.pathname.split('/').pop();
    return fileName && fileName.endsWith('.html') ? fileName : 'index.html';
  }

  function getActiveUser() {
    const storage = window.WellPlateStorage;
    return storage && typeof storage.getUser === 'function' ? storage.getUser() : null;
  }

  function isSolidNavbar(activePage) {
    // Di halaman selain Beranda, navbar selalu putih agar teks tetap terbaca.
    // Di Beranda, navbar berubah putih saat halaman di-scroll lebih dari 20px.
    return activePage !== 'index.html' || window.scrollY > 20;
  }

  function renderNavbar(container, activePage) {
    const desktopLinks = NAV_ITEMS.map((item) => {
      const isActive = item.href === activePage;
      return `<a href="${item.href}" data-nav-link data-active="${isActive}" class="inline-flex min-h-10 items-center whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition lg:text-base">${item.label}</a>`;
    }).join('');

    const mobileLinks = NAV_ITEMS.map((item) => {
      const isActive = item.href === activePage;
      const stateClass = isActive
        ? 'bg-primary-light text-primary-dark font-semibold'
        : 'text-ink hover:bg-primary-light hover:text-primary-dark';
      return `<a href="${item.href}" class="flex min-h-11 items-center rounded-xl px-4 py-2.5 font-medium transition ${stateClass}">${item.label}</a>`;
    }).join('');

    container.innerHTML = `
      <header id="main-header" class="fixed inset-x-0 top-0 z-30 border-b transition-all duration-300">
        <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <a href="index.html" class="inline-flex min-h-11 items-center gap-2.5 rounded-xl px-1 font-heading text-xl font-bold transition">
            <img src="assets/img/logo.png" alt="Logo WellPlate" class="h-9 w-9 shrink-0 object-contain" />
            <span id="nav-brand-text" class="transition-colors duration-300">WellPlate</span>
          </a>

          <nav aria-label="Navigasi utama" class="hidden items-center gap-1 md:flex lg:gap-2">
            ${desktopLinks}
            <div id="nav-auth-desktop" class="ml-2 flex items-center gap-2"></div>
          </nav>

          <button
            type="button"
            id="nav-toggle"
            aria-label="Buka menu navigasi"
            class="grid h-11 w-11 place-items-center rounded-xl border transition md:hidden"
          >
            <svg id="nav-icon-open" class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M4 7h16M4 12h16M4 17h16"></path>
            </svg>
            <svg id="nav-icon-close" class="hidden h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M6 6l12 12M18 6l-12 12"></path>
            </svg>
          </button>
        </div>

        <nav id="mobile-menu" aria-label="Navigasi seluler" class="hidden border-t border-line bg-white px-5 py-4 shadow-lg md:hidden">
          <div class="flex flex-col gap-1.5">
            ${mobileLinks}
            <div id="nav-auth-mobile" class="mt-2 border-t border-line pt-3"></div>
          </div>
        </nav>
      </header>
    `;

    // Toggle menu HP
    const toggleBtn = container.querySelector('#nav-toggle');
    const mobileMenu = container.querySelector('#mobile-menu');
    const iconOpen = container.querySelector('#nav-icon-open');
    const iconClose = container.querySelector('#nav-icon-close');

    toggleBtn?.addEventListener('click', () => {
      const isOpen = !mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden', isOpen);
      iconOpen.classList.toggle('hidden', !isOpen);
      iconClose.classList.toggle('hidden', isOpen);
    });
  }

  function renderAuthButtons(activePage) {
    const user = getActiveUser();
    const desktopSlot = document.getElementById('nav-auth-desktop');
    const mobileSlot = document.getElementById('nav-auth-mobile');
    if (!desktopSlot || !mobileSlot) return;

    if (user) {
      const firstName = user.name.split(' ')[0];
      desktopSlot.innerHTML = `
        <div id="nav-user-badge" class="inline-flex h-11 items-center gap-2.5 rounded-full pl-1.5 pr-5 font-heading text-sm font-bold transition">
          <span id="nav-user-avatar" class="grid h-8 w-8 shrink-0 place-items-center rounded-full transition">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </span>
          <span>${firstName}</span>
        </div>
        <button type="button" id="nav-logout-btn" data-action="logout" class="inline-flex h-11 items-center justify-center rounded-full px-6 font-heading text-sm font-bold text-white transition">
          Keluar
        </button>
      `;
      mobileSlot.innerHTML = `
        <div class="flex items-center justify-between gap-3">
          <div class="inline-flex h-11 items-center gap-2.5 rounded-full bg-primary-light pl-1.5 pr-4 font-heading text-sm font-bold text-primary-dark">
            <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-white">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </span>
            <span>${firstName}</span>
          </div>
          <button type="button" data-action="logout" class="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 font-heading text-sm font-bold text-white transition hover:bg-primary-dark">
            Keluar
          </button>
        </div>
      `;
    } else {
      desktopSlot.innerHTML = `
        <button type="button" id="nav-login-btn" data-action="open-login" class="inline-flex min-h-10 items-center whitespace-nowrap rounded-xl px-5 py-2 font-heading text-sm font-semibold shadow-sm transition">
          Masuk / Daftar
        </button>
      `;
      mobileSlot.innerHTML = `
        <button type="button" data-action="open-login" class="w-full rounded-xl bg-primary px-5 py-3 font-heading font-semibold text-white shadow-sm transition hover:bg-primary-dark">
          Masuk / Daftar
        </button>
      `;
    }

    document.querySelectorAll('[data-action="open-login"]').forEach((btn) => {
      btn.addEventListener('click', () => toggleAuthModal(true));
    });

    document.querySelectorAll('[data-action="logout"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.WellPlateStorage?.logoutUser?.();
        renderAuthButtons(activePage);
        updateNavbarStyle(activePage);
        window.dispatchEvent(new Event('wellplate:authchange'));
      });
    });

    updateNavbarStyle(activePage);
  }

  function updateNavbarStyle(activePage) {
    const solid = isSolidNavbar(activePage);
    const header = document.getElementById('main-header');
    const brandText = document.getElementById('nav-brand-text');
    const toggleBtn = document.getElementById('nav-toggle');
    const loginBtn = document.getElementById('nav-login-btn');
    const userBadge = document.getElementById('nav-user-badge');
    const userAvatar = document.getElementById('nav-user-avatar');
    const logoutBtn = document.getElementById('nav-logout-btn');

    if (!header) return;

    // 1. Latar & Border Header
    header.className = solid
      ? 'fixed inset-x-0 top-0 z-30 border-b border-line bg-white shadow-sm transition-all duration-300'
      : 'fixed inset-x-0 top-0 z-30 border-b border-transparent bg-transparent transition-all duration-300';

    // 2. Warna Teks Brand
    if (brandText) {
      brandText.className = solid
        ? 'text-primary-dark transition-colors duration-300'
        : 'text-white transition-colors duration-300';
    }

    // 3. Warna Link Menu Desktop
    document.querySelectorAll('[data-nav-link]').forEach((link) => {
      const isActive = link.dataset.active === 'true';
      if (solid) {
        link.className = `inline-flex min-h-10 items-center whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition lg:text-base ${
          isActive
            ? 'bg-primary-light font-semibold text-primary-dark'
            : 'text-ink hover:bg-primary-light hover:text-primary-dark'
        }`;
      } else {
        link.className = `inline-flex min-h-10 items-center whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition lg:text-base ${
          isActive
            ? 'bg-white/20 font-semibold text-white'
            : 'text-white/90 hover:bg-white/15 hover:text-white'
        }`;
      }
    });

    // 4. Warna Tombol Masuk / Daftar
    if (loginBtn) {
      loginBtn.className = solid
        ? 'inline-flex min-h-10 items-center whitespace-nowrap rounded-xl bg-primary px-5 py-2 font-heading text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark'
        : 'inline-flex min-h-10 items-center whitespace-nowrap rounded-xl bg-white px-5 py-2 font-heading text-sm font-semibold text-primary-dark shadow-sm transition hover:bg-primary-light';
    }

    // 5. Warna & Ukuran Badge User + Tombol Keluar (jika sudah login)
    if (userBadge) {
      userBadge.className = solid
        ? 'inline-flex h-11 items-center gap-2.5 rounded-full bg-primary-light pl-1.5 pr-5 font-heading text-sm font-bold text-primary-dark transition'
        : 'inline-flex h-11 items-center gap-2.5 rounded-full bg-white/20 pl-1.5 pr-5 font-heading text-sm font-bold text-white transition';
    }
    if (userAvatar) {
      userAvatar.className = solid
        ? 'grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-white transition'
        : 'grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-primary transition';
    }
    if (logoutBtn) {
      logoutBtn.className = solid
        ? 'inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 font-heading text-sm font-bold text-white shadow-sm transition hover:bg-primary-dark'
        : 'inline-flex h-11 items-center justify-center rounded-full bg-black/15 px-6 font-heading text-sm font-bold text-white transition hover:bg-black/25';
    }

    // 6. Warna Tombol Hamburger Mobile
    if (toggleBtn) {
      toggleBtn.className = solid
        ? 'grid h-11 w-11 place-items-center rounded-xl border border-line bg-white text-ink transition hover:bg-primary-light md:hidden'
        : 'grid h-11 w-11 place-items-center rounded-xl border border-white/30 bg-white/10 text-white transition hover:bg-white/20 md:hidden';
    }
  }

  function renderAuthModal(activePage) {
    if (document.getElementById('auth-modal')) return;

    const modalWrapper = document.createElement('div');
    modalWrapper.innerHTML = `
      <div id="auth-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-ink/50 p-4 backdrop-blur-xs">
        <div class="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-xl">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="font-heading text-xl font-bold text-ink">Masuk / Daftar Akun</h2>
              <p class="mt-1 text-sm text-muted">Simpan riwayat pemeriksaan gizimu di browser ini.</p>
            </div>
            <button type="button" id="auth-modal-close" aria-label="Tutup" class="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 6l12 12M18 6l-12 12"></path>
              </svg>
            </button>
          </div>

          <form id="nav-login-form" novalidate class="mt-5 space-y-4">
            <div>
              <label for="nav-login-name" class="mb-1 block text-sm font-medium text-ink">Nama lengkap</label>
              <input id="nav-login-name" type="text" placeholder="Contoh: Siti Rahmawati"
                class="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
              <p id="error-nav-name" class="mt-1 hidden text-xs text-danger"></p>
            </div>
            <div>
              <label for="nav-login-email" class="mb-1 block text-sm font-medium text-ink">Email</label>
              <input id="nav-login-email" type="email" placeholder="Contoh: siti@email.com"
                class="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />
              <p id="error-nav-email" class="mt-1 hidden text-xs text-danger"></p>
            </div>
            <div class="flex gap-3 pt-2">
              <button type="submit" class="flex-1 rounded-xl bg-primary px-5 py-2.5 font-heading font-semibold text-white transition hover:bg-primary-dark">
                Masuk Sekarang
              </button>
              <button type="button" id="auth-modal-cancel" class="rounded-xl border border-line px-4 py-2.5 font-heading font-semibold text-muted hover:bg-surface">
                Batal
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(modalWrapper.firstElementChild);

    const modal = document.getElementById('auth-modal');
    const form = document.getElementById('nav-login-form');
    const nameInput = document.getElementById('nav-login-name');
    const emailInput = document.getElementById('nav-login-email');
    const nameErr = document.getElementById('error-nav-name');
    const emailErr = document.getElementById('error-nav-email');

    const closeModal = () => toggleAuthModal(false);

    document.getElementById('auth-modal-close')?.addEventListener('click', closeModal);
    document.getElementById('auth-modal-cancel')?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const rawName = nameInput.value.trim();
      const rawEmail = emailInput.value.trim();

      const nameMsg = !rawName
        ? 'Nama lengkap wajib diisi.'
        : rawName.length < 2
          ? 'Nama minimal 2 karakter.'
          : '';
      const emailMsg = !rawEmail
        ? 'Email wajib diisi.'
        : !EMAIL_PATTERN.test(rawEmail)
          ? 'Format email tidak valid.'
          : '';

      nameErr.textContent = nameMsg;
      nameErr.classList.toggle('hidden', !nameMsg);
      emailErr.textContent = emailMsg;
      emailErr.classList.toggle('hidden', !emailMsg);

      if (nameMsg || emailMsg) return;

      if (window.WellPlateStorage?.saveUser) {
        window.WellPlateStorage.saveUser({ name: rawName, email: rawEmail });
        form.reset();
        closeModal();
        renderAuthButtons(activePage);
        window.dispatchEvent(new Event('wellplate:authchange'));
      }
    });
  }

  function toggleAuthModal(open) {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    modal.classList.toggle('hidden', !open);
    modal.classList.toggle('flex', open);
    if (open) {
      document.getElementById('nav-login-name')?.focus();
    }
  }

  function renderFooter(container) {
    container.innerHTML = `
      <footer class="mt-24 overflow-x-clip text-white">
        <!-- Strip Atas (Biru Lebih Gelap + Slot Ilustrasi) -->
        <div class="bg-primary-dark">
          <div class="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 pt-8 md:flex-row md:items-center md:justify-between md:pt-0">
            
            <!-- 1. Ilustrasi Tangan + Lingkaran Latar (Tengah bawah di HP, kiri menyembul di desktop) -->
            <div class="relative order-last shrink-0 self-center md:order-first md:self-end">
              <!-- Lingkaran Latar (Terpotong Rapi di Batas Bawah Strip) -->
              <div
                aria-hidden="true"
                class="pointer-events-none absolute -inset-x-8 bottom-0 flex h-28 items-end justify-center overflow-hidden md:h-[120px]"
              >
                <div class="h-40 w-40 translate-y-[40%] rounded-full bg-white/15 md:h-48 md:w-48 md:translate-y-[42%]"></div>
              </div>

              <!-- Gambar Tangan + HP -->
              <img
                src="assets/img/tangan.png"
                alt="Ilustrasi WellPlate"
                onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
                class="relative z-10 h-36 w-auto select-none object-contain drop-shadow-xl md:-mt-14 md:h-44"
              />

              <!-- Placeholder Cadangan -->
              <div class="relative z-10 hidden flex h-36 w-32 flex-col items-center justify-center rounded-t-2xl border-2 border-b-0 border-dashed border-white/40 bg-white/10 p-3 text-center backdrop-blur-xs md:-mt-12 md:h-40 md:w-36">
                <svg class="h-7 w-7 text-white/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="16" rx="2"></rect>
                  <circle cx="9" cy="9" r="1.5"></circle>
                  <path d="M7 15l3-3 3 3 2-2 2 2"></path>
                </svg>
                <span class="mt-1.5 text-[11px] font-semibold leading-tight">Slot Ilustrasi</span>
                <span class="mt-0.5 text-[10px] text-white/75">tangan.png</span>
              </div>
            </div>

            <!-- 2. Teks Ajakan -->
            <div class="flex-1 text-center md:py-6 md:text-left">
              <h2 class="font-heading text-xl font-bold leading-snug text-white md:text-2xl">
                Cek &amp; Pantau Gizi Harianmu di WellPlate!
              </h2>
              <p class="mt-1 text-sm text-white/85 md:text-base">
                Know Your Body, Fuel It Right — Gratis &amp; sesuai acuan Kemenkes RI.
              </p>
            </div>

            <!-- 3. Tombol Pintasan Utama -->
            <div class="flex shrink-0 flex-wrap justify-center gap-3 md:py-6">
              <a
                href="kalkulator.html"
                class="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-heading text-sm font-bold text-primary-dark shadow-md transition hover:bg-primary-light"
              >
                <svg class="h-4 w-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M9 7h6M9 12h6M9 17h4"></path>
                  <rect x="4" y="3" width="16" height="18" rx="3"></rect>
                </svg>
                <span>Mulai Cek Gizi</span>
              </a>
              <a
                href="panduan.html"
                class="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-2.5 font-heading text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <span>Panduan Piring</span>
              </a>
            </div>

          </div>
        </div>

        <!-- Badan Utama Footer (3 Kolom + Copyright) -->
        <div class="bg-primary">
          <div class="mx-auto max-w-6xl px-5 py-12">
            <div class="grid gap-10 sm:grid-cols-2 md:grid-cols-3">
              
              <!-- Kolom 1: Menu WellPlate -->
              <div>
                <h3 class="font-heading text-lg font-bold text-white">WellPlate</h3>
                <ul class="mt-4 space-y-2.5 text-sm text-white/90">
                  <li><a href="index.html" class="transition hover:text-white hover:underline">Beranda</a></li>
                  <li><a href="kalkulator.html" class="transition hover:text-white hover:underline">Kalkulator Gizi</a></li>
                  <li><a href="panduan.html" class="transition hover:text-white hover:underline">Panduan Isi Piringku</a></li>
                  <li><a href="artikel.html" class="transition hover:text-white hover:underline">Artikel Kesehatan</a></li>
                  <li><a href="riwayat.html" class="transition hover:text-white hover:underline">Riwayat Pemeriksaan</a></li>
                  <li><a href="index.html#tentang" class="transition hover:text-white hover:underline">Tentang &amp; Kontak</a></li>
                </ul>
              </div>

              <!-- Kolom 2: Alat Pemeriksaan -->
              <div>
                <h3 class="font-heading text-lg font-bold text-white">Alat Pemeriksaan</h3>
                <ul class="mt-4 space-y-2.5 text-sm text-white/90">
                  <li><a href="kalkulator.html?tab=bmi" class="transition hover:text-white hover:underline">Indeks Massa Tubuh (BMI)</a></li>
                  <li><a href="kalkulator.html?tab=kalori" class="transition hover:text-white hover:underline">Kebutuhan Kalori (TDEE)</a></li>
                  <li><a href="kalkulator.html?tab=air" class="transition hover:text-white hover:underline">Asupan Air Harian</a></li>
                  <li><a href="index.html#tentang" class="transition hover:text-white hover:underline">Sumber Rumus &amp; Acuan</a></li>
                </ul>
              </div>

              <!-- Kolom 3: Media Sosial & Disclaimer -->
              <div>
                <h3 class="font-heading text-lg font-bold text-white">Media Sosial</h3>
                <div class="mt-4 flex items-center gap-3">
                  <!-- Instagram -->
                  <a href="#" aria-label="Instagram WellPlate" class="grid h-10 w-10 place-items-center rounded-full bg-white text-primary shadow-sm transition hover:scale-105 hover:bg-primary-light">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                  </a>
                  <!-- X / Twitter -->
                  <a href="#" aria-label="X WellPlate" class="grid h-10 w-10 place-items-center rounded-full bg-white text-primary shadow-sm transition hover:scale-105 hover:bg-primary-light">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
                    </svg>
                  </a>
                  <!-- YouTube -->
                  <a href="#" aria-label="YouTube WellPlate" class="grid h-10 w-10 place-items-center rounded-full bg-white text-primary shadow-sm transition hover:scale-105 hover:bg-primary-light">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
                      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
                    </svg>
                  </a>
                  <!-- LinkedIn -->
                  <a href="#" aria-label="LinkedIn WellPlate" class="grid h-10 w-10 place-items-center rounded-full bg-white text-primary shadow-sm transition hover:scale-105 hover:bg-primary-light">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                      <rect x="2" y="9" width="4" height="12"></rect>
                      <circle cx="4" cy="4" r="2"></circle>
                    </svg>
                  </a>
                </div>

                <div class="mt-6">
                  <p class="text-xs font-semibold uppercase tracking-wider text-white/75">Acuan Standar</p>
                  <p class="mt-1 text-sm font-medium text-white">WHO Asia-Pasifik &amp; Kemenkes RI</p>
                  <p class="mt-2 text-xs leading-relaxed text-white/80">
                    Sarana edukasi gizi mandiri dan tidak menggantikan konsultasi medis dari dokter maupun ahli gizi.
                  </p>
                </div>
              </div>

            </div>

            <!-- Baris Copyright Bawah -->
            <div class="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/15 pt-6 text-xs text-white/85 sm:flex-row">
              <p>Hak Cipta &copy; 2026 WellPlate. Seluruh hak cipta dilindungi.</p>
              <p>Pemeriksaan gizi praktis untuk dewasa (18+ tahun)</p>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  function initScrollReveal() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    if (!document.getElementById('wellplate-reveal-style')) {
      const style = document.createElement('style');
      style.id = 'wellplate-reveal-style';
      style.textContent = `
        .wp-reveal {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }
        .wp-reveal.wp-visible {
          opacity: 1;
          transform: translateY(0);
        }
      `;
      document.head.appendChild(style);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('wp-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px -24px 0px',
      }
    );

    function registerTargets() {
      const main = document.querySelector('main');
      if (!main) return;

      const sections = Array.from(main.querySelectorAll('section'));
      sections.forEach((sec, index) => {
        if (index === 0 && getCurrentPage() === 'index.html') return;
        if (sec.dataset.noReveal !== undefined || sec.classList.contains('wp-reveal')) return;

        sec.classList.add('wp-reveal');
        observer.observe(sec);
      });

      const cards = Array.from(main.querySelectorAll('article'));
      cards.forEach((card, idx) => {
        if (card.dataset.noReveal !== undefined || card.classList.contains('wp-reveal')) return;
        card.style.transitionDelay = `${(idx % 3) * 100}ms`;
        card.classList.add('wp-reveal');
        observer.observe(card);
      });
    }

    registerTargets();

    const mainEl = document.querySelector('main');
    if (mainEl) {
      const mutationObserver = new MutationObserver(() => {
        registerTargets();
      });
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const activePage = getCurrentPage();
    const navbarContainer = document.getElementById('navbar');
    const footerContainer = document.getElementById('footer');

    // Beri jarak atas pada <main> di halaman selain Beranda agar tidak tertutup navbar fixed
    if (activePage !== 'index.html') {
      document.querySelector('main')?.classList.add('pt-20');
    }

    if (navbarContainer) {
      renderNavbar(navbarContainer, activePage);
      renderAuthModal(activePage);
      renderAuthButtons(activePage);
      window.addEventListener('scroll', () => updateNavbarStyle(activePage), { passive: true });
    }
    if (footerContainer) {
      renderFooter(footerContainer);
    }

    initScrollReveal();
  });
})();