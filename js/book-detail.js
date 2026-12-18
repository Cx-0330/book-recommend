/* 图书详情 · 馆藏信息、借阅、收藏、评分与关联推荐 */
(function () {
  'use strict';
  const { $, $$, icon, escapeHTML, getBookById, getCurrentUser, coverMarkup, formatNum, formatDate, getSimilar } = Lib;

  let book = null;
  let similar = [];

  function notFound() {
    $('#detailMain').innerHTML = `<div class="empty-state" style="grid-column:1/-1;border:0;padding:80px 24px">
      <div class="empty-icon">${icon('book', 26)}</div>
      <h3>这本书暂时不在馆藏中</h3>
      <p>链接可能已失效，或图书已下架。正在为你返回检索页…</p>
      <a class="btn btn-primary" href="search.html">去检索其他图书</a>
    </div>`;
    setTimeout(() => { location.replace('404.html'); }, 1800);
  }

  function shelfCode() {
    const match = String(book.location || '').match(/[A-Z]-\d+/);
    return match ? match[0] : 'A-03';
  }

  function activeBorrow() {
    return Lib.getActiveBorrow(book.id);
  }

  function renderMain() {
    const borrow = activeBorrow();
    const favorite = Lib.isFavorite(book.id);
    const out = Number(book.available) <= 0;
    const cat = Lib.CATEGORY_META[book.category] || {};
    document.title = `${book.title} · 书香云图`;
    $('#detailBreadcrumb').innerHTML = `<a href="index.html">首页</a> <span>/</span>
      <a href="search.html">图书检索</a> <span>/</span>
      <a href="search.html?category=${encodeURIComponent(book.category)}">${escapeHTML(book.category)}</a> <span>/</span>
      <span>${escapeHTML(book.title)}</span>`;

    $('#detailMain').innerHTML = `
      <div class="detail-cover-col">
        <div class="detail-cover">${coverMarkup(book)}</div>
        <div class="detail-cover-actions">
          <button class="btn btn-sm" type="button" id="shareBook">${icon('share', 14)} 分享</button>
          <a class="btn btn-sm" href="search.html?category=${encodeURIComponent(book.category)}">${icon('grid', 14)} 同类书</a>
        </div>
        <div class="detail-shelf">
          <span class="shelf-icon">${icon('mapPin', 15)}</span>
          <div><strong>馆藏位置</strong><span>${escapeHTML(book.location)}</span></div>
        </div>
      </div>
      <div class="detail-info">
        <div class="detail-cat-row">
          <a class="tag tag-blue" href="search.html?category=${encodeURIComponent(book.category)}">${escapeHTML(book.category)}</a>
          ${book.isNew ? '<span class="tag tag-amber">新书上架</span>' : ''}
          ${Number(book.rating) >= 9.2 ? '<span class="tag tag-green">高分好评</span>' : ''}
          <span class="tag">馆藏 ${book.total} 册</span>
        </div>
        <h1 class="detail-title">${escapeHTML(book.title)}</h1>
        ${book.subtitle ? `<p class="detail-subtitle">${escapeHTML(book.subtitle)}</p>` : ''}
        <div class="detail-author">
          <span>著</span><strong>${escapeHTML(book.author)}</strong>
          ${book.translator ? `<span class="sep">|</span><span>译</span><strong>${escapeHTML(book.translator)}</strong>` : ''}
          <span class="sep">|</span><span>${escapeHTML(book.publisher)}</span>
          <span class="sep">|</span><span>${book.year} 年</span>
        </div>
        <div class="detail-rating-row">
          <div class="rating-big"><strong>${Number(book.rating).toFixed(1)}</strong><span>/ 10</span></div>
          <div>
            ${Lib.starsMarkup(book.rating, 'stars-lg')}
            <div class="detail-rating-meta"><strong>${formatNum(book.ratingCount)} 人评价</strong>92% 的读者给出好评</div>
          </div>
          <div class="rating-divider"></div>
          <div class="detail-rating-meta"><strong>${formatNum(book.heat)} 次</strong>累计借阅</div>
          <div class="rating-divider"></div>
          <div class="detail-rating-meta"><strong>${book.available > 0 ? '可借阅' : '已借完'}</strong>${out ? '预计 12 月归还' : '支持在线预借'}</div>
        </div>
        <div class="detail-kv">
          <div class="kv-item"><span>ISBN</span><strong>${escapeHTML(book.isbn)}</strong></div>
          <div class="kv-item"><span>出版年</span><strong>${book.year} 年</strong></div>
          <div class="kv-item"><span>页数</span><strong>${book.pages} 页</strong></div>
          <div class="kv-item"><span>定价</span><strong>¥ ${Number(book.price).toFixed(2)}</strong></div>
          <div class="kv-item"><span>索书号</span><strong>${escapeHTML(book.callNo)}</strong></div>
          <div class="kv-item"><span>馆藏位置</span><strong>${escapeHTML(book.location)}</strong></div>
        </div>
        <div class="detail-stock-row ${out ? 'out' : ''}">
          <span class="stock-main ${out ? 'out' : ''}">${icon(out ? 'alert' : 'checkCircle', 15)} ${out ? '当前无可借复本' : '当前可借'}</span>
          <strong class="stock-num">${book.available}</strong>
          <span class="stock-note">/ 共 ${book.total} 册 · 借期 30 天</span>
          ${book.available > 0 && book.available <= 2 ? '<span class="tag tag-amber">库存紧张</span>' : ''}
          ${borrow ? `<span class="badge ${borrow.status === 'pending' ? 'badge-amber' : 'badge-green'}">${borrow.status === 'pending' ? '预约审核中' : '你已借阅'}</span>` : ''}
        </div>
        <div class="detail-actions">
          <button class="btn btn-primary btn-lg btn-main" type="button" id="borrowBtn" ${out && !borrow ? 'disabled' : ''}>
            ${icon(borrow ? 'checkCircle' : 'book', 17)}
            ${borrow ? (borrow.status === 'pending' ? '预约审核中' : '已借阅，查看记录') : (out ? '暂无可借复本' : '立即借阅')}
          </button>
          <button class="btn btn-lg btn-fav ${favorite ? 'is-active' : ''}" type="button" data-fav="${book.id}" aria-pressed="${favorite}">
            ${icon('heart', 17)} <span>${favorite ? '已收藏' : '加入收藏'}</span>
          </button>
          <button class="btn btn-lg" type="button" id="writeReviewBtn">${icon('message', 16)} 写书评</button>
        </div>
      </div>`;

    $('#shelfMarker').textContent = shelfCode();
    $('#shelfInfo').innerHTML = `${icon('mapPin', 14)} <span>${escapeHTML(book.location)}<br>索书号 ${escapeHTML(book.callNo)} · 请按架标查找</span>`;
    bindMainEvents();
  }

  function bindMainEvents() {
    $('#shareBook').addEventListener('click', async () => {
      const url = location.href;
      try {
        if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
          await navigator.share({ title: `《${book.title}》`, text: `${book.title} · ${book.author}`, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        Lib.toast('链接已复制', '分享给同学，一起发现好书。', 'success');
      } catch (e) {
        Lib.toast('分享链接', url, 'info');
      }
    });

    $('#writeReviewBtn').addEventListener('click', () => {
      switchTab('reviews');
      setTimeout(() => { $('#reviewTextarea')?.focus(); }, 120);
    });

    $('#borrowBtn').addEventListener('click', () => {
      const borrow = activeBorrow();
      if (borrow) { location.href = 'user-center.html#borrows'; return; }
      if (Number(book.available) <= 0) { Lib.toast('库存不足', '当前馆藏已全部借出，请关注归还提醒。', 'warn'); return; }
      const result = Lib.borrowBook(book.id);
      if (!result.ok) {
        if (result.message) Lib.toast('借阅未完成', result.message, 'warn');
        return;
      }
      book = getBookById(book.id);
      renderMain();
      renderSide();
      const wrap = Lib.openModal('借阅成功', `
        <div style="text-align:center;padding:8px 0 4px">
          <div style="width:62px;height:62px;border-radius:50%;background:var(--green-soft);color:var(--green);display:grid;place-items:center;margin:0 auto 15px">
            ${icon('check', 28)}
          </div>
          <h3 style="font-family:var(--serif);font-size:20px">《${escapeHTML(book.title)}》</h3>
          <p style="color:var(--muted);font-size:11px;margin-top:5px">已成功加入你的借阅书架，请于 3 日内到馆取书</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:18px;text-align:left">
            <div style="padding:11px;border-radius:9px;background:var(--paper)"><span style="font-size:9px;color:var(--muted)">应还日期</span><strong style="display:block;font-size:12px;margin-top:2px">${formatDate(result.dueAt, 'cn')}</strong></div>
            <div style="padding:11px;border-radius:9px;background:var(--paper)"><span style="font-size:9px;color:var(--muted)">取书位置</span><strong style="display:block;font-size:12px;margin-top:2px">${escapeHTML(book.location)}</strong></div>
          </div>
          <div style="margin-top:14px;padding:10px;border-radius:8px;background:var(--amber-soft);color:#8a5a12;font-size:9px;line-height:1.7">逾期未还将暂停借阅权限，可在个人中心办理续借。</div>
        </div>`, { footer: `<a class="btn" href="book-detail.html?id=${book.id}">继续浏览</a><a class="btn btn-primary" href="user-center.html#borrows">查看我的借阅</a>` });
      wrap.querySelectorAll('[data-modal-close]').forEach(b => b.addEventListener('click', Lib.closeModal));
      Lib.toast('借阅成功', `应还日期 ${formatDate(result.dueAt)}，请按时归还。`, 'success');
    });
  }

  function renderIntro() {
    const who = {
      '计算机': '适合计算机相关专业学生、准备进入互联网行业的开发者，以及希望补齐底层知识的学习者。',
      '文学': '适合喜欢在故事中理解人性的读者，也适合希望重建文学阅读习惯的同学。',
      '历史': '适合对文明演进、制度变迁感兴趣的读者，以及希望建立宏观视野的通识学习者。',
      '考研': '适合正在准备研究生入学考试的同学，建议配合真题与课程讲义同步使用。',
      '经济管理': '适合经济管理类专业学生，以及对商业、市场与公共政策保持好奇的读者。',
      '艺术设计': '适合设计专业学生、艺术爱好者，以及希望提升审美判断力的读者。',
      '科普': '适合对宇宙、科技与未来保持好奇的读者，不需要专业数学基础也能阅读。',
      '心理': '适合希望更理解自己与他人、改善亲密关系与沟通方式的读者。'
    }[book.category] || '适合所有希望拓展视野、保持阅读习惯的同学。';
    $('#introPanel').innerHTML = `
      <div class="prose">
        <p>${escapeHTML(book.summary)}</p>
        <p>本书馆藏于${escapeHTML(book.location)}，索书号 <strong>${escapeHTML(book.callNo)}</strong>。当前馆藏 ${book.total} 册，可借 ${book.available} 册。借阅后可在线阅读进度管理，并在到期前 3 天收到站内提醒。</p>
        <h3>适合谁读</h3>
        <p>${escapeHTML(who)}</p>
        <blockquote>“好书不会替你做决定，它只是把看世界的另一种方式递到你手里。”</blockquote>
        <div class="book-tags">${(book.tags || []).map(t => `<a class="tag tag-blue" href="search.html?q=${encodeURIComponent(t)}"># ${escapeHTML(t)}</a>`).join('')}</div>
      </div>`;
  }

  function renderCatalog() {
    const list = Array.isArray(book.catalog) && book.catalog.length ? book.catalog : ['第一章', '第二章', '第三章', '第四章'];
    $('#catalogPanel').innerHTML = `
      <div class="catalog-grid">
        ${list.map((item, i) => `<div class="catalog-item"><span>${String(i + 1).padStart(2, '0')}</span><div>${escapeHTML(item)}</div></div>`).join('')}
      </div>
      <p style="font-size:9px;color:var(--muted);margin-top:14px;text-align:center">目录信息仅供参考，以馆藏实物为准</p>`;
  }

  function distribution(rating, reviewCount) {
    const r = Number(rating);
    let p5, p4, p3, p2;
    if (r >= 9.2) { p5 = 78; p4 = 16; p3 = 4; p2 = 1; }
    else if (r >= 8.8) { p5 = 68; p4 = 22; p3 = 7; p2 = 2; }
    else if (r >= 8.4) { p5 = 55; p4 = 28; p3 = 12; p2 = 3; }
    else { p5 = 42; p4 = 31; p3 = 18; p2 = 6; }
    const p1 = Math.max(0, 100 - p5 - p4 - p3 - p2);
    return [p5, p4, p3, p2, p1];
  }

  function reviewItem(review) {
    const user = { id: review.userId, name: review.user };
    return `<div class="review-item">
      ${Lib.avatarMarkup(user, 'avatar-sm')}
      <div class="review-main">
        <div class="review-head">
          <strong>${escapeHTML(review.user)}</strong>
          ${review.verified ? '<span class="tag tag-green" style="font-size:8px;padding:2px 6px">已借阅</span>' : ''}
          ${review.edited ? '<span class="tag" style="font-size:8px;padding:2px 6px">已编辑</span>' : ''}
          <span style="margin-left:2px">${Lib.starsMarkup(review.rating)}</span>
          <time>${formatDate(review.date, 'md')}</time>
        </div>
        <p>${escapeHTML(review.content)}</p>
        <div class="review-actions">
          <button type="button" data-like-review="${review.id}">${icon('thumbsUp', 12)} 有用 ${review.likes || 0}</button>
          <button type="button">${icon('message', 12)} 回复</button>
        </div>
      </div>
    </div>`;
  }

  function renderReviews() {
    const reviews = Lib.getReviews(book.id);
    const dist = distribution(book.rating, book.ratingCount);
    $('#reviewTabCount').textContent = reviews.length ? `(${reviews.length})` : '';
    $('#reviewsPanel').innerHTML = `
      <div class="review-summary">
        <div class="review-score"><strong>${Number(book.rating).toFixed(1)}</strong><span>满分 10 分</span><div style="margin-top:5px">${Lib.starsMarkup(book.rating)}</div></div>
        <div class="score-bars">
          ${dist.map((p, i) => `<div class="score-bar"><span>${5 - i} 星</span><div class="bar"><span style="width:${p}%"></span></div><span>${p}%</span></div>`).join('')}
        </div>
        <div style="text-align:center;padding-left:6px;border-left:1px solid var(--line)">
          <strong style="display:block;font-family:Georgia,serif;font-size:18px">${formatNum(book.ratingCount)}</strong>
          <span style="font-size:9px;color:var(--muted)">人参与评价</span>
        </div>
      </div>
      <div class="review-list" id="reviewList">
        ${reviews.length ? reviews.map(reviewItem).join('') : `<div class="empty-state" style="border:0;padding:30px 10px"><div class="empty-icon">${icon('message', 22)}</div><h3>还没有读者书评</h3><p>成为第一个分享阅读感受的人。</p></div>`}
      </div>
      ${reviewFormMarkup()}`;
    bindReviewEvents();
  }

  function reviewFormMarkup() {
    const user = getCurrentUser();
    if (!user || user.role === 'admin') {
      return `<div class="review-form" style="display:flex;align-items:center;gap:13px">
        <span class="auth-prompt-icon" style="width:38px;height:38px;border-radius:10px;margin:0">${icon('lock', 18)}</span>
        <div><strong style="display:block;font-size:11px">登录后参与评分</strong><span style="font-size:9px;color:var(--muted)">你的评分会帮助系统更懂你的阅读口味。</span></div>
        <a class="btn btn-sm btn-primary" style="margin-left:auto" href="login.html?redirect=${encodeURIComponent('book-detail.html?id=' + book.id)}">去登录</a>
      </div>`;
    }
    const mine = Lib.getReviews(book.id).find(r => r.userId === user.studentId);
    return `<div class="review-form" id="reviewForm">
      <div class="review-form-head">
        <strong>${mine ? '修改我的书评' : '写下你的阅读感受'}</strong>
        <div class="rate-input" id="rateInput" role="radiogroup" aria-label="评分">
          ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${n <= (mine ? mine.rating : 5) ? 'is-on' : ''}" data-rate="${n}" aria-label="${n} 星">${icon('star', 18)}</button>`).join('')}
        </div>
      </div>
      <textarea class="textarea" id="reviewTextarea" maxlength="300" placeholder="说说这本书带给你的感受，至少 5 个字…">${mine ? escapeHTML(mine.content) : ''}</textarea>
      <div class="review-form-foot">
        <span><b id="reviewCharCount">${mine ? mine.content.length : 0}</b>/300 · 书评提交后将公开展示</span>
        <button class="btn btn-sm btn-primary" type="button" id="submitReview">${mine ? '更新书评' : '发布书评'}</button>
      </div>
    </div>`;
  }

  function bindReviewEvents() {
    const rateWrap = $('#rateInput');
    let rating = 5;
    if (rateWrap) {
      rateWrap.querySelectorAll('[data-rate]').forEach(btn => {
        if (btn.classList.contains('is-on')) rating = Number(btn.dataset.rate);
        btn.addEventListener('click', () => {
          rating = Number(btn.dataset.rate);
          rateWrap.querySelectorAll('[data-rate]').forEach(b => b.classList.toggle('is-on', Number(b.dataset.rate) <= rating));
        });
      });
    }
    const textarea = $('#reviewTextarea');
    if (textarea) {
      textarea.addEventListener('input', () => { $('#reviewCharCount').textContent = textarea.value.length; });
    }
    const submit = $('#submitReview');
    if (submit) {
      submit.addEventListener('click', () => {
        const result = Lib.addReview(book.id, rating, textarea.value);
        if (!result.ok) {
          if (result.message) Lib.toast('提交失败', result.message, 'warn');
          return;
        }
        book = getBookById(book.id);
        renderReviews();
        Lib.toast('书评已发布', '感谢分享，你的评分将影响后续推荐。', 'success');
      });
    }
    $$('[data-like-review]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('is-liked')) return;
        const match = btn.textContent.match(/\d+/);
        const n = match ? Number(match[0]) + 1 : 1;
        btn.innerHTML = `${icon('thumbsUp', 12)} 有用 ${n}`;
        btn.classList.add('is-liked');
        btn.style.color = 'var(--blue)';
        Lib.toast('感谢反馈', '你的「有用」会让优质书评更容易被发现。', 'info');
      });
    });
  }

  function renderSide() {
    const related = similar.slice(0, 3);
    $('#sideRelated').innerHTML = related.map(b => `
      <a class="related-row" href="book-detail.html?id=${b.id}">
        <span class="related-cover">${coverMarkup(b)}</span>
        <span class="related-info"><strong>${escapeHTML(b.title)}</strong><span>${escapeHTML(b.author)}</span><span class="rating" style="margin-top:2px">${icon('star', 10)} ${Number(b.rating).toFixed(1)}</span></span>
        ${icon('chevronRight', 13)}
      </a>`).join('');
  }

  function renderSimilar() {
    $('#similarGrid').innerHTML = similar.map(b => Lib.bookCard(b, { reason: b.category === book.category ? `同为「${book.category}」高分好书` : '相似读者也在读' })).join('');
    $('#similarGrid').querySelectorAll('.book-card').forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = i * 45 + 'ms';
    });
    Lib.initReveal($('#similarGrid'));
  }

  function switchTab(name) {
    $$('.tab-nav button').forEach(btn => {
      const active = btn.dataset.tab === name;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    [['intro', '#introPanel'], ['catalog', '#catalogPanel'], ['reviews', '#reviewsPanel']].forEach(([key, sel]) => {
      $(sel).classList.toggle('is-hidden', key !== name);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const id = new URLSearchParams(location.search).get('id');
    book = id ? getBookById(id) : null;
    if (!book) { notFound(); return; }
    similar = getSimilar(book, 4);
    renderMain();
    renderIntro();
    renderCatalog();
    renderReviews();
    renderSide();
    renderSimilar();

    $$('.tab-nav button').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));

    // 行为埋点：进入详情页自动记录一条浏览行为（登录用户）
    Lib.addBrowse(book.id);

    if (location.hash === '#reviews') switchTab('reviews');
  });
})();
