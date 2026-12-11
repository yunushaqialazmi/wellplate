document.addEventListener('DOMContentLoaded', () => {
  // ambil data artikel & elemen halaman
  const articles = Array.isArray(window.WELLPLATE_ARTICLES) ? window.WELLPLATE_ARTICLES : [];

  const searchInput = document.getElementById('article-search');
  const categoryBox = document.getElementById('category-filters');
  const track = document.getElementById('articles-track');
  const emptyBox = document.getElementById('articles-empty');
  const resetBtn = document.getElementById('reset-filter-btn');
  const countEl = document.getElementById('articles-count');
  const controlsEl = document.getElementById('slider-controls');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');

  const ACTIVE_BTN =
    'min-h-11 rounded-full bg-primary px-4 py-2 font-medium text-white transition focus:outline-none focus:ring-2 focus:ring-primary/30';
  const INACTIVE_BTN =
    'min-h-11 rounded-full border border-line bg-white px-4 py-2 font-medium text-ink transition hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-primary/30';

  let currentCategory = 'Semua';
  let keyword = '';
  let targetId = null;

  // buat modal popup baca artikel
  function initModal() {
    if (document.getElementById('article-reader-modal')) return;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <div id="article-reader-modal" role="dialog" aria-modal="true"
        class="fixed inset-0 z-50 hidden items-center justify-center bg-ink/60 p-4 backdrop-blur-xs">
        <div class="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-2xl">
          <div class="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
            <div class="flex flex-wrap items-center gap-2">
              <span id="reader-category" class="inline-block rounded-full bg-gradient-to-r from-primary via-primary-dark to-accent px-3.5 py-1 text-xs font-semibold text-white"></span>
              <span id="reader-readtime" class="text-xs font-medium text-muted"></span>
            </div>
            <button type="button" id="reader-close-btn" aria-label="Tutup artikel"
              class="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:bg-surface hover:text-ink">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 6l12 12M18 6l-12 12"></path>
              </svg>
            </button>
          </div>

          <div id="reader-scroll-area" class="overflow-y-auto px-6 py-6">
            <div id="reader-image-wrap" class="mb-5 hidden overflow-hidden rounded-2xl border border-line bg-surface">
              <img id="reader-image" src="" alt="" class="max-h-72 w-full object-cover" />
            </div>

            <h2 id="reader-title" class="font-heading text-2xl font-bold leading-snug text-ink md:text-3xl"></h2>
            <p id="reader-summary" class="mt-3 text-base font-medium text-muted"></p>

            <div id="reader-body" class="mt-5 space-y-4 border-t border-line pt-5 text-base leading-relaxed text-ink"></div>

            <div id="reader-source-box" class="mt-6 hidden rounded-2xl border border-line bg-primary-light/60 p-4 text-xs text-ink">
              <span class="font-semibold text-primary-dark">Sumber rujukan:</span>
              <span id="reader-source"></span>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper.firstElementChild);

    const modal = document.getElementById('article-reader-modal');
    const closeBtn = document.getElementById('reader-close-btn');

    const closeModal = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    };

    closeBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
    });
  }

  // tampilkan isi artikel ke modal
  function openModal(item) {
    initModal();
    const modal = document.getElementById('article-reader-modal');
    const scrollArea = document.getElementById('reader-scroll-area');
    const categoryEl = document.getElementById('reader-category');
    const readTimeEl = document.getElementById('reader-readtime');
    const imgWrap = document.getElementById('reader-image-wrap');
    const imgEl = document.getElementById('reader-image');
    const titleEl = document.getElementById('reader-title');
    const summaryEl = document.getElementById('reader-summary');
    const bodyEl = document.getElementById('reader-body');
    const sourceBox = document.getElementById('reader-source-box');
    const sourceEl = document.getElementById('reader-source');

    categoryEl.textContent = item.category;
    readTimeEl.textContent = item.readTime ? `• ${item.readTime}` : '';
    titleEl.textContent = item.title;
    summaryEl.textContent = item.summary;

    if (item.image) {
      imgEl.src = item.image;
      imgEl.alt = item.imageAlt || item.title;
      imgWrap.classList.remove('hidden');
    } else {
      imgWrap.classList.add('hidden');
    }

    bodyEl.innerHTML = '';
    const paragraphs = Array.isArray(item.content)
      ? item.content
      : String(item.content || '').split(/\n\s*\n/);

    paragraphs.forEach((text) => {
      const cleanText = text.trim();
      if (!cleanText) return;
      const p = document.createElement('p');
      p.textContent = cleanText;
      bodyEl.appendChild(p);
    });

    if (item.source) {
      sourceEl.textContent = ` ${item.source}`;
      sourceBox.classList.remove('hidden');
    } else {
      sourceBox.classList.add('hidden');
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('overflow-hidden');
    if (scrollArea) scrollArea.scrollTop = 0;
  }

  // ambil daftar kategori unik
  function getCategories() {
    const list = [];
    articles.forEach((item) => {
      if (!list.includes(item.category)) {
        list.push(item.category);
      }
    });
    return ['Semua', ...list];
  }

  // render tombol filter kategori
  function renderFilters() {
    if (!categoryBox) return;
    categoryBox.innerHTML = '';

    getCategories().forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const active = cat === currentCategory;
      btn.className = active ? ACTIVE_BTN : INACTIVE_BTN;
      btn.setAttribute('aria-pressed', String(active));
      btn.textContent = cat;

      btn.addEventListener('click', () => {
        currentCategory = cat;
        renderFilters();
        renderList();
      });

      categoryBox.appendChild(btn);
    });
  }

  // filter artikel sesuai kategori & kata kunci
  function getFiltered() {
    const query = keyword.trim().toLowerCase();
    return articles.filter((item) => {
      if (currentCategory !== 'Semua' && item.category !== currentCategory) return false;
      if (!query) return true;

      const bodyText = Array.isArray(item.content) ? item.content.join(' ') : item.content;
      const fullText = `${item.title} ${item.category} ${item.summary} ${bodyText}`.toLowerCase();
      return fullText.includes(query);
    });
  }

  // buat thumbnail atau placeholder gambar
  function createMedia(item) {
    const box = document.createElement('div');
    if (item.image) {
      box.className = 'mb-4 h-44 overflow-hidden rounded-xl border border-line bg-surface';
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.imageAlt || item.title;
      img.className = 'h-full w-full object-cover transition duration-300 group-hover:scale-105';
      box.appendChild(img);
      return box;
    }

    box.className =
      'mb-4 flex h-44 flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-primary-light p-4 text-center';

    const label = document.createElement('p');
    label.className = 'text-xs font-semibold text-primary-dark';
    label.textContent = 'Ruang foto artikel';

    const hint = document.createElement('p');
    hint.className = 'mt-0.5 text-xs text-muted';
    hint.textContent = item.imageHint || 'assets/img/';

    box.appendChild(label);
    box.appendChild(hint);
    return box;
  }

  // buat kartu artikel untuk slider
  function createCard(item) {
    const card = document.createElement('article');
    card.id = item.id;
    card.className =
      'group flex w-72 shrink-0 snap-start flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-lg shadow-ink/5 transition hover:-translate-y-0.5 hover:shadow-xl sm:w-80 md:w-96';

    const top = document.createElement('div');
    top.appendChild(createMedia(item));

    const meta = document.createElement('div');
    meta.className = 'flex items-center justify-between gap-2';

    const badge = document.createElement('span');
    badge.className =
      'inline-block rounded-full bg-gradient-to-r from-primary via-primary-dark to-accent px-3.5 py-1 text-xs font-semibold text-white';
    badge.textContent = item.category;
    meta.appendChild(badge);

    if (item.readTime) {
      const time = document.createElement('span');
      time.className = 'text-xs text-muted';
      time.textContent = item.readTime;
      meta.appendChild(time);
    }

    const title = document.createElement('h3');
    title.className = 'mt-4 font-heading text-xl font-semibold text-ink';
    title.textContent = item.title;

    const summary = document.createElement('p');
    summary.className = 'mt-2 text-sm text-muted';
    summary.textContent = item.summary;

    top.appendChild(meta);
    top.appendChild(title);
    top.appendChild(summary);

    const footer = document.createElement('div');
    footer.className = 'mt-5';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'inline-flex min-h-11 items-center rounded-full border border-primary px-6 py-2.5 font-heading text-sm font-semibold text-primary-dark transition hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-primary/30';
    btn.textContent = 'Baca artikel';
    btn.addEventListener('click', () => openModal(item));

    footer.appendChild(btn);
    card.appendChild(top);
    card.appendChild(footer);

    return card;
  }

  // atur status tombol panah kiri/kanan
  function updateNavButtons() {
    if (!track || !prevBtn || !nextBtn) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    prevBtn.disabled = track.scrollLeft <= 4;
    nextBtn.disabled = maxScroll <= 4 || track.scrollLeft >= maxScroll - 4;
  }

  // geser slider per satu kartu
  function slideBy(dir) {
    if (!track) return;
    const firstCard = track.querySelector('article');
    const step = firstCard ? firstCard.getBoundingClientRect().width + 20 : 320;
    const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({
      left: dir * step,
      behavior: noMotion ? 'auto' : 'smooth',
    });
  }

  // render daftar kartu & buka otomatis kalau ada ?id=
  function renderList() {
    if (!track || !emptyBox) return;
    const list = getFiltered();
    track.innerHTML = '';

    if (list.length === 0) {
      track.classList.add('hidden');
      controlsEl?.classList.add('hidden');
      if (countEl) countEl.textContent = '0 artikel ditemukan.';
      emptyBox.classList.remove('hidden');
      return;
    }

    emptyBox.classList.add('hidden');
    track.classList.remove('hidden');
    controlsEl?.classList.remove('hidden');
    if (countEl) {
      countEl.textContent = `Menampilkan ${list.length} artikel. Geser ke kanan atau kiri untuk membaca.`;
    }

    list.forEach((item) => {
      track.appendChild(createCard(item));
    });

    track.scrollLeft = 0;

    if (targetId) {
      const targetItem = articles.find((item) => item.id === targetId);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        targetEl.scrollIntoView({
          inline: 'start',
          block: 'nearest',
          behavior: noMotion ? 'auto' : 'smooth',
        });
      }
      if (targetItem) openModal(targetItem);
      targetId = null;
    }

    window.requestAnimationFrame(updateNavButtons);
  }

  // cek parameter ?id= dari URL
  function checkUrlParam() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id && articles.some((item) => item.id === id)) {
      targetId = id;
    }
  }

  // event listener pencarian, reset, & slider
  searchInput?.addEventListener('input', (e) => {
    keyword = e.target.value;
    renderList();
  });

  resetBtn?.addEventListener('click', () => {
    currentCategory = 'Semua';
    keyword = '';
    if (searchInput) searchInput.value = '';
    renderFilters();
    renderList();
  });

  prevBtn?.addEventListener('click', () => slideBy(-1));
  nextBtn?.addEventListener('click', () => slideBy(1));

  if (track) {
    track.addEventListener('scroll', updateNavButtons);
    window.addEventListener('resize', updateNavButtons);
  }

  // jalankan saat halaman siap
  initModal();
  checkUrlParam();
  renderFilters();
  renderList();
});