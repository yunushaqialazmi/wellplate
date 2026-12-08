// Logika pencarian, filter kategori, slider horizontal, dan modal baca artikel
document.addEventListener('DOMContentLoaded', () => {
  const articles = Array.isArray(window.WELLPLATE_ARTICLES) ? window.WELLPLATE_ARTICLES : [];

  const searchInput = document.getElementById('article-search');
  const categoryContainer = document.getElementById('category-filters');
  const trackContainer = document.getElementById('articles-track');
  const emptyContainer = document.getElementById('articles-empty');
  const resetFilterBtn = document.getElementById('reset-filter-btn');
  const countEl = document.getElementById('articles-count');
  const sliderControlsEl = document.getElementById('slider-controls');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');

  const FILTER_ACTIVE_CLASS =
    'min-h-11 rounded-full bg-primary px-4 py-2 font-medium text-white transition focus:outline-none focus:ring-2 focus:ring-primary/30';
  const FILTER_INACTIVE_CLASS =
    'min-h-11 rounded-full border border-line bg-white px-4 py-2 font-medium text-ink transition hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-primary/30';

  let activeCategory = 'Semua';
  let searchQuery = '';
  let initialTargetId = null;

  // Buat Modal Baca Artikel sekali saat halaman dimuat
  function ensureReaderModal() {
    if (document.getElementById('article-reader-modal')) return;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <div id="article-reader-modal" role="dialog" aria-modal="true" aria-labelledby="reader-title"
        class="fixed inset-0 z-50 hidden items-center justify-center bg-ink/60 p-4 backdrop-blur-xs">
        <div class="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-2xl">
          <!-- Header Modal -->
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

          <!-- Isi Artikel yang Bisa Di-scroll -->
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

  function openReaderModal(article) {
    ensureReaderModal();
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

    categoryEl.textContent = article.category;
    readTimeEl.textContent = article.readTime ? `• ${article.readTime}` : '';
    titleEl.textContent = article.title;
    summaryEl.textContent = article.summary;

    if (article.image) {
      imgEl.src = article.image;
      imgEl.alt = article.imageAlt || article.title;
      imgWrap.classList.remove('hidden');
    } else {
      imgWrap.classList.add('hidden');
    }

    bodyEl.innerHTML = '';
    const paragraphs = Array.isArray(article.content)
      ? article.content
      : String(article.content || '').split(/\n\s*\n/);

    paragraphs.forEach((text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const p = document.createElement('p');
      p.textContent = trimmed;
      bodyEl.appendChild(p);
    });

    if (article.source) {
      sourceEl.textContent = ` ${article.source}`;
      sourceBox.classList.remove('hidden');
    } else {
      sourceBox.classList.add('hidden');
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('overflow-hidden');
    if (scrollArea) scrollArea.scrollTop = 0;
  }

  function getCategories() {
    const unique = [];
    articles.forEach((article) => {
      if (!unique.includes(article.category)) {
        unique.push(article.category);
      }
    });
    return ['Semua', ...unique];
  }

  function renderCategoryButtons() {
    if (!categoryContainer) return;
    categoryContainer.innerHTML = '';

    getCategories().forEach((category) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = category === activeCategory;
      btn.className = isSelected ? FILTER_ACTIVE_CLASS : FILTER_INACTIVE_CLASS;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.textContent = category;

      btn.addEventListener('click', () => {
        activeCategory = category;
        renderCategoryButtons();
        renderArticles();
      });

      categoryContainer.appendChild(btn);
    });
  }

  function filterArticles() {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCategory = activeCategory === 'Semua' || article.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const contentText = Array.isArray(article.content) ? article.content.join(' ') : article.content;
      const haystack = `${article.title} ${article.category} ${article.summary} ${contentText}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }

  function createIllustrationSlot(article) {
    const box = document.createElement('div');
    if (article.image) {
      box.className = 'mb-4 h-44 overflow-hidden rounded-xl border border-line bg-surface';
      const img = document.createElement('img');
      img.src = article.image;
      img.alt = article.imageAlt || article.title;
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
    hint.textContent = article.imageHint || 'assets/img/';

    box.appendChild(label);
    box.appendChild(hint);
    return box;
  }

  function createArticleCard(article) {
    const card = document.createElement('article');
    card.id = article.id;
    card.className =
      'group flex w-72 shrink-0 snap-start flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-lg shadow-ink/5 transition hover:-translate-y-0.5 hover:shadow-xl sm:w-80 md:w-96';

    const topSection = document.createElement('div');
    topSection.appendChild(createIllustrationSlot(article));

    const metaRow = document.createElement('div');
    metaRow.className = 'flex items-center justify-between gap-2';

    const badge = document.createElement('span');
    badge.className =
      'inline-block rounded-full bg-gradient-to-r from-primary via-primary-dark to-accent px-3.5 py-1 text-xs font-semibold text-white';
    badge.textContent = article.category;
    metaRow.appendChild(badge);

    if (article.readTime) {
      const timeSpan = document.createElement('span');
      timeSpan.className = 'text-xs text-muted';
      timeSpan.textContent = article.readTime;
      metaRow.appendChild(timeSpan);
    }

    const title = document.createElement('h3');
    title.className = 'mt-4 font-heading text-xl font-semibold text-ink';
    title.textContent = article.title;

    const summary = document.createElement('p');
    summary.className = 'mt-2 text-sm text-muted';
    summary.textContent = article.summary;

    topSection.appendChild(metaRow);
    topSection.appendChild(title);
    topSection.appendChild(summary);

    const actionWrapper = document.createElement('div');
    actionWrapper.className = 'mt-5';

    const readBtn = document.createElement('button');
    readBtn.type = 'button';
    readBtn.className =
      'inline-flex min-h-11 items-center rounded-full border border-primary px-6 py-2.5 font-heading text-sm font-semibold text-primary-dark transition hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-primary/30';
    readBtn.textContent = 'Baca artikel';

    readBtn.addEventListener('click', () => openReaderModal(article));

    actionWrapper.appendChild(readBtn);
    card.appendChild(topSection);
    card.appendChild(actionWrapper);

    return card;
  }

  function updateSliderButtons() {
    if (!trackContainer || !prevBtn || !nextBtn) return;
    const maxScroll = trackContainer.scrollWidth - trackContainer.clientWidth;
    prevBtn.disabled = trackContainer.scrollLeft <= 4;
    nextBtn.disabled = maxScroll <= 4 || trackContainer.scrollLeft >= maxScroll - 4;
  }

  function scrollSlider(direction) {
    if (!trackContainer) return;
    const firstCard = trackContainer.querySelector('article');
    const step = firstCard ? firstCard.getBoundingClientRect().width + 20 : 320;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    trackContainer.scrollBy({
      left: direction * step,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }

  function renderArticles() {
    if (!trackContainer || !emptyContainer) return;
    const filtered = filterArticles();
    trackContainer.innerHTML = '';

    if (filtered.length === 0) {
      trackContainer.classList.add('hidden');
      if (sliderControlsEl) sliderControlsEl.classList.add('hidden');
      if (countEl) countEl.textContent = '0 artikel ditemukan.';
      emptyContainer.classList.remove('hidden');
      return;
    }

    emptyContainer.classList.add('hidden');
    trackContainer.classList.remove('hidden');
    if (sliderControlsEl) sliderControlsEl.classList.remove('hidden');
    if (countEl) {
      countEl.textContent = `Menampilkan ${filtered.length} artikel. Geser ke kanan atau kiri untuk membaca.`;
    }

    filtered.forEach((article) => {
      trackContainer.appendChild(createArticleCard(article));
    });

    trackContainer.scrollLeft = 0;

    if (initialTargetId) {
      const targetArticle = articles.find((item) => item.id === initialTargetId);
      const targetEl = document.getElementById(initialTargetId);
      if (targetEl) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        targetEl.scrollIntoView({
          inline: 'start',
          block: 'nearest',
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
      if (targetArticle) {
        openReaderModal(targetArticle);
      }
      initialTargetId = null;
    }

    window.requestAnimationFrame(updateSliderButtons);
  }

  function checkInitialArticleParam() {
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get('id');
    if (targetId && articles.some((item) => item.id === targetId)) {
      initialTargetId = targetId;
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      searchQuery = event.target.value;
      renderArticles();
    });
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      activeCategory = 'Semua';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      renderCategoryButtons();
      renderArticles();
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => scrollSlider(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollSlider(1));

  if (trackContainer) {
    trackContainer.addEventListener('scroll', updateSliderButtons);
    window.addEventListener('resize', updateSliderButtons);
  }

  ensureReaderModal();
  checkInitialArticleParam();
  renderCategoryButtons();
  renderArticles();
});