/* 首页 · 推荐板块与内容编排 */
(function () {
  'use strict';
  const { $, $$, bookCard, getBooks, getCurrentUser, getRecommendations, getCategoryCounts, formatNum, coverMarkup, icon } = Lib;

  let currentRecIds = [];
  let tickerIndex = 0;
  let tickerTimer = null;

  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return '夜深了';
    if (h < 11) return '早上好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  function renderHero() {
    const user = getCurrentUser();
    const title = $('#heroTitle');
    const sub = $('#heroSub');
    if (user) {
      title.innerHTML = `${greeting()}，${Lib.escapeHTML(user.name)}<br>下一本<em>恰好</em>是你想读的`;
      sub.textContent = user.role === 'admin'
        ? '今天也为同学们准备了一份好书单。你可以查看实时借阅趋势，或进入后台维护馆藏。'
        : '根据你近期的借阅、收藏与浏览轨迹，我们从馆藏中筛出了几本与你气质相近的书。它们正在等你翻开。';
    } else {
      title.innerHTML = '在书海里，<br>遇见<em>恰好</em>的那一本';
      sub.textContent = '每一本书都值得被看见。登录后，我们会根据你的借阅、收藏与浏览轨迹，在 8.6 万册馆藏中，为你筛出此刻最适合翻开的那一本。';
    }

    const books = getBooks().slice().sort((a, b) => b.heat - a.heat).slice(0, 3);
    $('#heroBookStack').innerHTML = books.map((b, i) =>
      `<div class="stack-book b${i + 1}"><img src="${b.cover}" alt="${Lib.escapeHTML(b.title)}"></div>`
    ).join('');

    const total = getBooks().reduce((sum, b) => sum + Number(b.total || 0), 0);
    $('#statCollection').textContent = total ? '8.6万' : '—';
  }

  function renderTicker(index, animate) {
    const notices = Lib.getNotices();
    if (!notices.length) return;
    tickerIndex = ((index % notices.length) + notices.length) % notices.length;
    const item = notices[tickerIndex];
    $('#tickerText').textContent = item.title;
    $('#tickerDate').textContent = item.date;
    $('#tickerType').textContent = item.type;
    $('#tickerLink').href = 'help.html#notice';
    if (animate) {
      const link = $('#tickerLink');
      link.style.animation = 'none';
      void link.offsetWidth;
      link.style.animation = '';
    }
    $('#tickerDots').innerHTML = notices.map((n, i) =>
      `<button class="ticker-dot ${i === tickerIndex ? 'is-active' : ''}" type="button" data-ticker-index="${i}" aria-label="查看第 ${i + 1} 条公告" aria-current="${i === tickerIndex}"></button>`).join('');
    $$('#tickerDots [data-ticker-index]').forEach(dot => dot.addEventListener('click', () => {
      renderTicker(Number(dot.dataset.tickerIndex), true);
      restartTicker();
    }));
  }

  function restartTicker() {
    if (tickerTimer) clearInterval(tickerTimer);
    tickerTimer = setInterval(() => renderTicker(tickerIndex + 1, true), 5200);
  }

  function initTicker() {
    if (!$('#noticeTicker')) return;
    renderTicker(0, false);
    restartTicker();
    $('#tickerNext').addEventListener('click', () => {
      renderTicker(tickerIndex + 1, true);
      restartTicker();
    });
    $('#noticeTicker').addEventListener('mouseenter', () => { if (tickerTimer) clearInterval(tickerTimer); });
    $('#noticeTicker').addEventListener('mouseleave', restartTicker);
  }

  function renderCategories() {
    const counts = getCategoryCounts();
    const grid = $('#categoryGrid');
    grid.innerHTML = Lib.getCategories().map((c, i) => `
      <a class="category-card reveal" href="search.html?category=${encodeURIComponent(c.key)}" data-en="${c.en}"
         style="--cat-color:${c.color};--cat-soft:${c.soft};transition-delay:${i * 25}ms">
        <span class="cat-icon">${icon(c.icon, 18)}</span>
        <strong>${c.key}</strong>
        <span>${c.desc}</span>
        <small>${counts[c.key] || 0} 种馆藏</small>
      </a>`).join('');

    $('#heroCategory').innerHTML = '<option value="">全部分类</option>' +
      Lib.getCategories().map(c => `<option value="${c.key}">${c.key}</option>`).join('');
  }

  function renderRecommendations(exclude) {
    const user = getCurrentUser();
    const recs = getRecommendations(8, { exclude: exclude || [] });
    if (!recs.length) {
      getRecommendations(8);
    }
    currentRecIds = recs.map(r => r.book.id);
    $('#recommendGrid').innerHTML = recs.map(r => bookCard(r.book, { reason: r.reason, match: r.match })).join('');
    $('#recommendGrid').querySelectorAll('.book-card').forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 45 + 'ms';
    });

    const browseCount = Lib.getBrowseRaw().length;
    const favCount = Lib.getFavoriteIds().length;
    const prefs = Lib.getPrefs().length;
    const settings = Lib.getSettings();
    if (user && user.role !== 'admin' && settings.personalized === false) {
      $('#recSubtitle').textContent = '个性化推荐已关闭，当前展示全馆热门与高分图书';
      $('#recContext').innerHTML = `<span class="dot" style="background:#9aa5b5"></span> 热门精选`;
    } else if (user && user.role !== 'admin') {
      $('#recSubtitle').textContent = `基于你的 ${browseCount} 次浏览、${favCount} 次收藏与 ${prefs} 个兴趣偏好，实时生成`;
      $('#recContext').innerHTML = `<span class="dot" style="background:#2f7d61"></span> 已匹配 ${recs.length} 本 · 刚刚更新`;
    } else if (user) {
      $('#recSubtitle').textContent = '全馆热门与高分图书的综合排序，用于辅助馆藏推荐';
      $('#recContext').innerHTML = `<span class="dot" style="background:#3157d5"></span> 管理员视图 · 全馆数据`;
    } else {
      $('#recSubtitle').textContent = '登录后，系统会结合你的借阅、收藏与浏览记录生成专属书单';
      $('#recContext').innerHTML = `<span class="dot" style="background:#c88a2e"></span> 全馆高口碑精选`;
    }
    Lib.initReveal($('#recommend'));
  }

  function renderHot() {
    const hot = getBooks().slice().sort((a, b) => b.heat - a.heat).slice(0, 5);
    $('#hotList').innerHTML = hot.map((b, i) => `
      <a class="new-book-item" href="book-detail.html?id=${b.id}">
        <span class="book-row-rank ${i < 3 ? 'top' : ''}" style="align-self:center">${String(i + 1).padStart(2, '0')}</span>
        <span class="new-book-cover">${coverMarkup(b)}</span>
        <span class="new-book-info">
          <strong>${Lib.escapeHTML(b.title)}</strong>
          <span>${Lib.escapeHTML(b.author)}</span>
          <span style="display:flex;align-items:center;gap:4px;margin-top:3px">${Lib.starsMarkup(b.rating)} <b style="color:var(--muted);font-weight:400">${Number(b.rating).toFixed(1)}</b></span>
        </span>
        <span class="tag tag-amber" style="align-self:center">${formatNum(b.heat)} 次</span>
      </a>`).join('');
  }

  function renderNew() {
    const recent = getBooks().slice()
      .sort((a, b) => (Number(b.year) - Number(a.year)) || (b.isNew - a.isNew))
      .slice(0, 6);
    $('#newList').innerHTML = recent.map(b => `
      <a class="new-book-item" href="book-detail.html?id=${b.id}">
        <span class="new-book-cover">${coverMarkup(b)}</span>
        <span class="new-book-info">
          <strong>${Lib.escapeHTML(b.title)}</strong>
          <span>${Lib.escapeHTML(b.author)} · ${b.year}</span>
          <span style="display:block;margin-top:2px"><span class="book-cat">${b.category}</span> ${b.isNew ? '<em>NEW</em>' : ''}</span>
        </span>
        <span style="align-self:center;color:var(--muted);font-size:9px">${b.available > 0 ? '可借' : '借完'}</span>
      </a>`).join('');
  }

  function renderHighRated() {
    const rated = getBooks().slice().sort((a, b) => b.rating - a.rating).slice(0, 4);
    $('#highRatedGrid').innerHTML = rated.map(b => bookCard(b)).join('');
  }

  function renderNotices() {
    $('#noticeList').innerHTML = Lib.getNotices().slice(0, 4).map((n, i) => `
      <div class="notice-item ${i === 0 ? 'is-new' : ''}">
        <span class="notice-dot"></span>
        <div class="notice-body">
          <a href="help.html#notice">${Lib.escapeHTML(n.title)}</a>
          <time>${n.date} · ${n.type}</time>
        </div>
      </div>`).join('');
  }

  function renderRank() {
    const top = getBooks().slice().sort((a, b) => b.heat - a.heat).slice(0, 6);
    $('#rankList').innerHTML = top.map((b, i) => `
      <a class="rank-item" href="book-detail.html?id=${b.id}">
        <span class="rank-no ${i < 3 ? 'top' : ''}">${String(i + 1).padStart(2, '0')}</span>
        <span class="rank-cover">${coverMarkup(b)}</span>
        <span class="rank-info"><strong>${Lib.escapeHTML(b.title)}</strong><span>${icon('star', 9)} ${Number(b.rating).toFixed(1)} · ${formatNum(b.heat)} 次借阅</span></span>
      </a>`).join('');
  }

  function initEvents() {
    $('#heroSearchForm').addEventListener('submit', e => {
      e.preventDefault();
      const q = $('#heroSearchInput').value.trim();
      const cat = $('#heroCategory').value;
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (cat) params.set('category', cat);
      location.href = 'search.html' + (params.toString() ? '?' + params.toString() : '');
    });

    const refresh = $('#refreshRec');
    refresh.addEventListener('click', () => {
      if (refresh.classList.contains('is-spinning')) return;
      refresh.classList.add('is-spinning');
      setTimeout(() => {
        renderRecommendations(currentRecIds);
        refresh.classList.remove('is-spinning');
        Lib.toast('推荐已刷新', '已根据你的最新行为重新计算书单。', 'info');
      }, 520);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderHero();
    renderCategories();
    initTicker();
    renderRecommendations();
    renderHot();
    renderNew();
    renderHighRated();
    renderNotices();
    renderRank();
    initEvents();
    Lib.initReveal();
  });
})();
