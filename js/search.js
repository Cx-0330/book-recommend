/* 图书检索 · 筛选、排序与分页 */
(function () {
  'use strict';
  const { $, $$, icon, escapeHTML, getBooks, getCategories } = Lib;
  const PER_PAGE = 12;

  const state = {
    q: '',
    categories: [],
    author: '',
    isbn: '',
    year: '',
    minRating: 0,
    availableOnly: false,
    sort: 'relevance',
    page: 1
  };

  const YEAR_RANGES = {
    recent: [2024, 2026],
    mid: [2020, 2023],
    old: [2015, 2019],
    classic: [0, 2014]
  };

  function readParams() {
    const params = new URLSearchParams(location.search);
    state.q = (params.get('q') || '').trim();
    const cats = params.get('category');
    if (cats) state.categories = cats.split(',').map(s => s.trim()).filter(Boolean);
    state.author = (params.get('author') || '').trim();
    state.isbn = (params.get('isbn') || '').trim();
    state.year = params.get('year') || '';
    state.minRating = Number(params.get('rating') || 0);
    state.availableOnly = params.get('available') === '1';
    state.sort = params.get('sort') || 'relevance';
  }

  function syncURL() {
    const params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.categories.length) params.set('category', state.categories.join(','));
    if (state.author) params.set('author', state.author);
    if (state.isbn) params.set('isbn', state.isbn);
    if (state.year) params.set('year', state.year);
    if (state.minRating) params.set('rating', String(state.minRating));
    if (state.availableOnly) params.set('available', '1');
    if (state.sort !== 'relevance') params.set('sort', state.sort);
    try { history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params.toString() : '')); } catch (e) { /* file:// 环境忽略 */ }
  }

  function matchesQuery(book, q) {
    if (!q) return true;
    const haystack = [book.title, book.subtitle, book.author, book.translator, book.isbn, book.publisher, book.category, (book.tags || []).join(' ')].join(' ').toLowerCase();
    return q.toLowerCase().split(/\s+/).every(word => haystack.includes(word));
  }

  function relevanceScore(book, q) {
    if (!q) return Number(book.heat) / 100 + Number(book.rating);
    const lower = q.toLowerCase();
    let score = Number(book.rating) * 2 + Number(book.heat) / 300;
    if (book.title.toLowerCase() === lower) score += 100;
    if (book.title.toLowerCase().includes(lower)) score += 50;
    if (book.author.toLowerCase().includes(lower)) score += 28;
    if ((book.tags || []).some(t => t.toLowerCase().includes(lower))) score += 18;
    if (book.isbn.includes(lower)) score += 60;
    if (book.publisher.toLowerCase().includes(lower)) score += 8;
    return score;
  }

  function filteredBooks() {
    let books = getBooks().filter(book => {
      if (!matchesQuery(book, state.q)) return false;
      if (state.categories.length && !state.categories.includes(book.category)) return false;
      if (state.author) {
        const hay = (book.author + ' ' + (book.translator || '')).toLowerCase();
        if (!hay.includes(state.author.toLowerCase())) return false;
      }
      if (state.isbn) {
        const needle = state.isbn.replace(/[-\s]/g, '').toLowerCase();
        if (!book.isbn.replace(/[-\s]/g, '').toLowerCase().includes(needle)) return false;
      }
      if (state.availableOnly && Number(book.available) <= 0) return false;
      if (state.minRating && Number(book.rating) < state.minRating) return false;
      if (state.year) {
        const range = YEAR_RANGES[state.year];
        if (range && (Number(book.year) < range[0] || Number(book.year) > range[1])) return false;
      }
      return true;
    });

    books.sort((a, b) => {
      if (state.sort === 'heat') return Number(b.heat) - Number(a.heat);
      if (state.sort === 'rating') return Number(b.rating) - Number(a.rating);
      if (state.sort === 'new') return Number(b.year) - Number(a.year) || Number(b.rating) - Number(a.rating);
      return state.q ? relevanceScore(b, state.q) - relevanceScore(a, state.q) : relevanceScore(b, '') - relevanceScore(a, '');
    });
    return books;
  }

  function renderCategoryFilters() {
    const counts = {};
    getBooks().forEach(b => { counts[b.category] = (counts[b.category] || 0) + 1; });
    $('#categoryFilters').innerHTML = getCategories().map(c => `
      <label class="filter-option">
        <input type="checkbox" value="${escapeHTML(c.key)}" ${state.categories.includes(c.key) ? 'checked' : ''}>
        <span class="check-box">${icon('check', 9)}</span>
        <span>${escapeHTML(c.key)}</span>
        <span class="count">${counts[c.key] || 0}</span>
      </label>`).join('');
    $$('#categoryFilters input').forEach(input => {
      input.addEventListener('change', () => {
        state.categories = $$('#categoryFilters input:checked').map(i => i.value);
        state.page = 1;
        syncURL();
        renderResults();
      });
    });
  }

  function renderYearRating() {
    $$('#yearFilters .filter-chip').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.year === state.year);
      btn.onclick = () => {
        state.year = btn.dataset.year;
        state.page = 1;
        renderYearRating();
        syncURL();
        renderResults();
      };
    });
    $$('#ratingFilters .filter-chip').forEach(btn => {
      btn.classList.toggle('is-active', String(state.minRating) === btn.dataset.rating);
      btn.onclick = () => {
        state.minRating = Number(btn.dataset.rating) || 0;
        state.page = 1;
        renderYearRating();
        syncURL();
        renderResults();
      };
    });
    $('#availableOnly').checked = state.availableOnly;
  }

  function activeFilterMarkup() {
    const chips = [];
    if (state.q) chips.push(`<span class="active-filter">关键词：${escapeHTML(state.q)} <button type="button" data-remove="q" aria-label="移除关键词">${icon('x', 11)}</button></span>`);
    state.categories.forEach(cat => chips.push(`<span class="active-filter">${escapeHTML(cat)} <button type="button" data-remove="category" data-value="${escapeHTML(cat)}" aria-label="移除分类">${icon('x', 11)}</button></span>`));
    if (state.author) chips.push(`<span class="active-filter">作者：${escapeHTML(state.author)} <button type="button" data-remove="author" aria-label="移除作者">${icon('x', 11)}</button></span>`);
    if (state.isbn) chips.push(`<span class="active-filter">ISBN：${escapeHTML(state.isbn)} <button type="button" data-remove="isbn" aria-label="移除 ISBN">${icon('x', 11)}</button></span>`);
    if (state.year) {
      const label = { recent: '2024–2026', mid: '2020–2023', old: '2015–2019', classic: '2015 以前' }[state.year] || state.year;
      chips.push(`<span class="active-filter">出版：${label} <button type="button" data-remove="year" aria-label="移除年份">${icon('x', 11)}</button></span>`);
    }
    if (state.minRating) chips.push(`<span class="active-filter">评分 ≥ ${state.minRating} <button type="button" data-remove="rating" aria-label="移除评分">${icon('x', 11)}</button></span>`);
    if (state.availableOnly) chips.push(`<span class="active-filter">仅可借 <button type="button" data-remove="available" aria-label="移除可借筛选">${icon('x', 11)}</button></span>`);
    if (chips.length) chips.unshift('<span style="font-size:9px;color:var(--muted)">已选条件</span>');
    if (chips.length > 1) chips.push('<button type="button" class="filter-chip" id="clearAllChips" style="border:0;background:transparent;color:var(--muted)">清除全部</button>');
    $('#activeFilters').innerHTML = chips.join('');
    $$('#activeFilters [data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.remove;
        if (type === 'q') { state.q = ''; $('#pageSearchInput').value = ''; }
        if (type === 'category') state.categories = state.categories.filter(c => c !== btn.dataset.value);
        if (type === 'author') { state.author = ''; $('#authorFilter').value = ''; }
        if (type === 'isbn') { state.isbn = ''; $('#isbnFilter').value = ''; }
        if (type === 'year') state.year = '';
        if (type === 'rating') state.minRating = 0;
        if (type === 'available') state.availableOnly = false;
        state.page = 1;
        renderCategoryFilters();
        renderYearRating();
        syncURL();
        renderResults();
      });
    });
    $('#clearAllChips')?.addEventListener('click', resetAll);
  }

  function renderPagination(total, pages) {
    const wrap = $('#pagination');
    if (pages <= 1) { wrap.innerHTML = ''; return; }
    const nums = [];
    const start = Math.max(1, state.page - 2);
    const end = Math.min(pages, start + 4);
    for (let i = Math.max(1, end - 4); i <= end; i++) nums.push(i);
    wrap.innerHTML = `
      <button type="button" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} aria-label="上一页">${icon('chevronLeft', 14)}</button>
      ${nums[0] > 1 ? `<button type="button" data-page="1">1</button>${nums[0] > 2 ? '<span style="color:var(--muted);padding:0 4px">…</span>' : ''}` : ''}
      ${nums.map(n => `<button type="button" data-page="${n}" class="${n === state.page ? 'is-active' : ''}" ${n === state.page ? 'aria-current="page"' : ''}>${n}</button>`).join('')}
      ${nums[nums.length - 1] < pages ? `<span style="color:var(--muted);padding:0 4px">…</span><button type="button" data-page="${pages}">${pages}</button>` : ''}
      <button type="button" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''} aria-label="下一页">${icon('chevronRight', 14)}</button>`;
    $$('#pagination button[data-page]').forEach(btn => btn.addEventListener('click', () => {
      const page = Number(btn.dataset.page);
      if (!page || page === state.page) return;
      state.page = Math.max(1, Math.min(pages, page));
      renderResults();
      const top = $('.results-area').getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top, behavior: 'smooth' });
    }));
  }

  function emptyMarkup() {
    return `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-icon">${icon('search', 25)}</div>
      <h3>没有找到匹配的图书</h3>
      <p>试试更换关键词，或放宽分类、年份和评分条件。</p>
      <button class="btn btn-primary btn-sm" type="button" id="emptyReset">清除筛选条件</button>
    </div>`;
  }

  function renderResults() {
    const books = filteredBooks();
    const total = books.length;
    const pages = Math.ceil(total / PER_PAGE);
    if (state.page > pages) state.page = Math.max(1, pages);
    const pageBooks = books.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

    $('#resultCount').textContent = total;
    $('#resultGrid').innerHTML = pageBooks.length
      ? pageBooks.map(b => Lib.bookCard(b)).join('')
      : emptyMarkup();
    if (!pageBooks.length) $('#emptyReset')?.addEventListener('click', resetAll);
    $('#resultGrid').querySelectorAll('.book-card').forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 3) * 45 + 'ms';
    });
    Lib.initReveal($('#resultGrid'));

    $$('.sort-tabs button').forEach(btn => btn.classList.toggle('is-active', btn.dataset.sort === state.sort));
    activeFilterMarkup();
    renderPagination(total, pages);

    const catText = state.categories.length ? `「${state.categories.join('、')}」` : '';
    const title = $('#searchPageTitle');
    if (state.q) title.textContent = `关于「${state.q}」的检索结果`;
    else if (state.author) title.textContent = `作者「${state.author}」的馆藏`;
    else if (state.isbn) title.textContent = `ISBN「${state.isbn}」的检索结果`;
    else if (catText) title.textContent = `浏览${catText}分类的馆藏`;
    else title.textContent = '在 8.6 万册馆藏中，找到你的那本书';
    document.title = `${state.q || state.author || state.isbn || catText || '图书检索'} · 书香云图`;
  }

  function resetAll() {
    state.q = '';
    state.categories = [];
    state.author = '';
    state.isbn = '';
    state.year = '';
    state.minRating = 0;
    state.availableOnly = false;
    state.sort = 'relevance';
    state.page = 1;
    $('#pageSearchInput').value = '';
    $('#authorFilter').value = '';
    $('#isbnFilter').value = '';
    renderCategoryFilters();
    renderYearRating();
    syncURL();
    renderResults();
    closeFilters();
  }

  function openFilters() {
    $('#filterPanel').classList.add('is-open');
    $('#filterOverlay').classList.add('is-open');
    document.body.classList.add('no-scroll');
  }
  function closeFilters() {
    $('#filterPanel').classList.remove('is-open');
    $('#filterOverlay').classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  }

  document.addEventListener('DOMContentLoaded', () => {
    readParams();
    $('#pageSearchInput').value = state.q;
    $('#authorFilter').value = state.author;
    $('#isbnFilter').value = state.isbn;
    renderCategoryFilters();
    renderYearRating();
    renderResults();

    $('#pageSearchForm').addEventListener('submit', e => {
      e.preventDefault();
      state.q = $('#pageSearchInput').value.trim();
      state.page = 1;
      syncURL();
      renderResults();
    });

    $$('.sort-tabs button').forEach(btn => btn.addEventListener('click', () => {
      state.sort = btn.dataset.sort;
      state.page = 1;
      syncURL();
      renderResults();
    }));

    $('#availableOnly').addEventListener('change', e => {
      state.availableOnly = e.target.checked;
      state.page = 1;
      syncURL();
      renderResults();
    });

    let filterTimer = null;
    ['#authorFilter', '#isbnFilter'].forEach(sel => {
      $(sel).addEventListener('input', e => {
        clearTimeout(filterTimer);
        const value = e.target.value.trim();
        filterTimer = setTimeout(() => {
          if (sel === '#authorFilter') state.author = value;
          else state.isbn = value;
          state.page = 1;
          syncURL();
          renderResults();
        }, 220);
      });
    });

    $('#resetFilters').addEventListener('click', resetAll);
    $('#openFilters').addEventListener('click', openFilters);
    $('#filterOverlay').addEventListener('click', closeFilters);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeFilters(); });
  });
})();
