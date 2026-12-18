/* 服务指南 · 通知、FAQ 手风琴与搜索 */
(function () {
  'use strict';
  const { $, $$, icon, escapeHTML } = Lib;

  function renderNotices() {
    $('#helpNotices').innerHTML = Lib.getNotices().map((n, i) => `
      <div class="notice-item ${i === 0 ? 'is-new' : ''}" style="padding:12px 0">
        <span class="notice-dot"></span>
        <div class="notice-body">
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
            <span class="tag ${n.type === '通知' ? 'tag-blue' : n.type === '活动' ? 'tag-violet' : 'tag-amber'}" style="font-size:8px">${n.type}</span>
            <a href="#notice" style="font-size:12px">${escapeHTML(n.title)}</a>
          </div>
          <p style="font-size:10px;color:var(--muted);line-height:1.8;margin-top:3px">${escapeHTML(n.content)}</p>
          <time>${n.date}</time>
        </div>
      </div>`).join('');
  }

  function bindFaq() {
    $$('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const open = item.classList.contains('is-open');
        $$('.faq-item').forEach(i => i.classList.remove('is-open'));
        if (!open) item.classList.add('is-open');
      });
    });
  }

  function searchFaq(keyword) {
    const q = keyword.trim().toLowerCase();
    let hits = 0;
    $$('.faq-item').forEach(item => {
      const text = (item.textContent + ' ' + (item.dataset.keywords || '')).toLowerCase();
      const show = !q || text.includes(q);
      item.classList.toggle('is-hidden', !show);
      if (show) hits++;
    });
    $('#faqEmpty').classList.toggle('is-hidden', hits > 0);
    if (q && hits) {
      window.scrollTo({ top: $('#faq').getBoundingClientRect().top + window.scrollY - 88, behavior: 'smooth' });
    }
    if (!q) {
      $$('.faq-item').forEach((item, i) => item.classList.toggle('is-open', i === 0));
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderNotices();
    bindFaq();

    $('#helpSearchForm').addEventListener('submit', e => {
      e.preventDefault();
      const q = $('#helpSearchInput').value.trim();
      searchFaq(q);
      if (q) Lib.toast('已筛选常见问题', `找到与「${q}」相关的内容。`, 'info');
    });
    $('#helpSearchInput').addEventListener('input', e => {
      if (!e.target.value.trim()) searchFaq('');
    });

    $$('.help-nav a').forEach(link => {
      link.addEventListener('click', () => {
        $$('.help-nav a').forEach(l => l.classList.remove('is-active'));
        link.classList.add('is-active');
      });
    });

    const hash = location.hash.replace('#', '');
    if (hash) {
      const link = document.querySelector(`.help-nav a[href="#${hash}"]`);
      if (link) {
        $$('.help-nav a').forEach(l => l.classList.remove('is-active'));
        link.classList.add('is-active');
      }
    }
  });
})();
