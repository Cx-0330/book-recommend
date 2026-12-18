/* 个人中心 · 借阅 / 收藏 / 浏览历史 / 书评 / 推荐偏好 */
(function () {
  'use strict';
  const { $, $$, icon, escapeHTML, formatDate, formatNum, coverMarkup, getBookById, getCurrentUser } = Lib;

  let user = null;
  let borrowFilter = 'all';
  let prefsDraft = [];
  let settingsDraft = {};

  const VALID_SECTIONS = ['overview', 'borrows', 'favorites', 'history', 'reviews', 'preferences'];

  function maskPhone(phone) {
    const p = String(phone || '');
    return p.length === 11 ? p.slice(0, 3) + '****' + p.slice(-4) : p || '未填写';
  }

  function readingLevel(total) {
    if (total >= 10) return { name: '书香达人', level: 8 };
    if (total >= 6) return { name: '深度阅读者', level: 5 };
    if (total >= 3) return { name: '阅读探索者', level: 4 };
    if (total >= 1) return { name: '阅读新芽', level: 2 };
    return { name: '新读者', level: 1 };
  }

  function myBorrows() {
    return Lib.getBorrows().filter(b => b.userId === user.id);
  }

  function myReviews() {
    return Lib.getReviewsRaw().filter(r => r.userId === user.studentId);
  }

  function activeBorrows() {
    return myBorrows().filter(b => b.status !== 'returned' && !b.returnedAt);
  }

  function renderHero() {
    const all = myBorrows();
    const active = activeBorrows();
    const favCount = Lib.getFavoriteIds().length;
    const lvl = readingLevel(all.length);
    $('#userProfile').innerHTML = `
      ${Lib.avatarMarkup(user, 'avatar-lg')}
      <div>
        <span class="badge">${icon('award', 12)} ${lvl.name} · Lv.${lvl.level}</span>
        <h1>${escapeHTML(user.name)}</h1>
        <p>
          <span>${escapeHTML(user.studentId)}</span><i class="sep"></i>
          <span>${escapeHTML(user.college || '未填写学院')}</span><i class="sep"></i>
          <span>${escapeHTML(user.major || '未填写专业')}</span><i class="sep"></i>
          <span>${escapeHTML(user.grade || '')}</span>
        </p>
      </div>
      <button class="btn btn-sm profile-edit-hero" type="button" id="editProfileHero">编辑个人资料</button>`;
    $('#editProfileHero').addEventListener('click', openEditProfile);
    $('#userHeroStats').innerHTML = `
      <div class="user-hero-stat"><strong>${active.length}</strong><span>正在借阅</span></div>
      <div class="user-hero-stat"><strong>${all.length}</strong><span>累计借阅</span></div>
      <div class="user-hero-stat"><strong>${favCount}</strong><span>收藏图书</span></div>`;
  }

  function renderStats() {
    const active = activeBorrows();
    const overdue = active.filter(b => Lib.getBorrowState(b).key === 'overdue').length;
    const stats = [
      { label: '在借图书', value: active.length, unit: '本', icon: 'book', color: '#3157d5', soft: '#edf1ff', note: overdue ? `含 ${overdue} 本逾期` : '全部在借期内', alert: overdue > 0 },
      { label: '收藏图书', value: Lib.getFavoriteIds().length, unit: '本', icon: 'heart', color: '#a34f72', soft: '#f9e9f0', note: '用于兴趣建模' },
      { label: '浏览记录', value: Lib.getBrowseRaw().length, unit: '条', icon: 'eye', color: '#2f7d61', soft: '#e9f5ef', note: '最近 30 天行为' },
      { label: '评分书评', value: myReviews().length, unit: '篇', icon: 'message', color: '#c88a2e', soft: '#fff5e2', note: '帮助推荐更准确' }
    ];
    $('#statsGrid').innerHTML = stats.map(s => `
      <div class="stat-card" style="--stat-color:${s.color};--stat-soft:${s.soft}">
        <div class="stat-top"><span>${s.label}</span><span class="stat-icon">${icon(s.icon, 15)}</span></div>
        <strong>${s.value}<small>${s.unit}</small></strong>
        <em class="${s.alert ? '' : 'up'}" style="${s.alert ? 'color:var(--red)' : ''}">${icon(s.alert ? 'alert' : 'checkCircle', 10)} ${s.note}</em>
      </div>`).join('');
  }

  function borrowCard(rec) {
    const book = getBookById(rec.bookId);
    if (!book) return '';
    const state = Lib.getBorrowState(rec);
    const total = Math.max(1, Lib.daysBetween(rec.borrowedAt, rec.dueAt));
    let elapsed = Math.max(0, Lib.daysBetween(rec.borrowedAt, new Date()));
    if (state.key === 'returned') elapsed = total;
    const pct = Math.min(100, Math.round(elapsed / total * 100));
    const barClass = state.key === 'overdue' ? 'danger' : state.key === 'soon' ? 'warn' : '';
    const canRenew = rec.status !== 'pending' && state.key !== 'returned' && state.key !== 'overdue' && rec.renewCount < 2;
    return `<div class="current-borrow">
      <a class="borrow-cover" href="book-detail.html?id=${book.id}">${coverMarkup(book)}</a>
      <div class="borrow-body">
        <div class="borrow-top">
          <div><strong>${escapeHTML(book.title)}</strong><span>${escapeHTML(book.author)} · ${escapeHTML(book.callNo)}</span></div>
          <span class="badge badge-${state.tone}">${state.label}</span>
        </div>
        <div class="borrow-meta">
          <span>借出 <b>${formatDate(rec.borrowedAt, 'md')}</b></span>
          <span>应还 <b>${formatDate(rec.dueAt)}</b></span>
          <span>续借 <b>${rec.renewCount || 0}/2 次</b></span>
          ${state.key === 'overdue' ? '<span style="color:var(--red)">已产生逾期记录</span>' : ''}
        </div>
        ${state.key !== 'pending' && state.key !== 'rejected' ? `<div class="borrow-progress"><span class="${barClass}" style="width:${pct}%"></span></div>` : state.key === 'rejected' ? '<div class="borrow-alert" style="color:var(--muted)">'+icon('info', 12)+' 借阅申请未通过，可联系图书馆了解原因</div>' : '<div class="borrow-alert">'+icon('clock', 12)+' 预约申请已提交，等待管理员审核</div>'}
        <div class="borrow-actions">
          ${state.key === 'returned'
            ? `<a class="btn btn-sm btn-soft" href="book-detail.html?id=${book.id}">再次借阅</a><a class="btn btn-sm btn-ghost" href="book-detail.html?id=${book.id}#reviews">查看书评</a>`
            : rec.status === 'pending'
              ? `<button class="btn btn-sm btn-ghost" type="button" disabled>等待审核</button>`
              : rec.status === 'rejected'
                ? `<a class="btn btn-sm btn-ghost" href="book-detail.html?id=${book.id}">重新借阅</a>`
                : `<button class="btn btn-sm btn-soft" type="button" data-borrow-action="renew" data-id="${rec.id}" ${canRenew ? '' : 'disabled title="当前不可续借"'}>${icon('refresh', 12)} 续借</button>
                 <button class="btn btn-sm" type="button" data-borrow-action="return" data-id="${rec.id}">${icon('checkCircle', 12)} 归还登记</button>`}
          <a class="btn btn-sm btn-ghost" href="book-detail.html?id=${book.id}">图书详情</a>
        </div>
      </div>
    </div>`;
  }

  function emptyState(iconName, title, text, cta, href) {
    return `<div class="empty-state" style="border:0;padding:38px 15px">
      <div class="empty-icon">${icon(iconName, 23)}</div>
      <h3>${title}</h3><p>${text}</p>
      ${cta ? `<a class="btn btn-primary btn-sm" href="${href}">${cta}</a>` : ''}
    </div>`;
  }

  function renderCurrentBorrows() {
    const active = activeBorrows().slice().sort((a, b) => String(a.dueAt).localeCompare(String(b.dueAt)));
    $('#currentBorrows').innerHTML = active.length
      ? active.slice(0, 2).map(borrowCard).join('') + (active.length > 2 ? `<button class="btn btn-sm btn-ghost" type="button" data-goto="borrows" style="margin-top:12px">查看全部 ${active.length} 本借阅 →</button>` : '')
      : emptyState('book', '书架还是空的', '去馆藏里挑一本想读的书吧，借阅记录会帮助系统更懂你。', '去检索图书', 'search.html');
  }

  function renderBorrowList() {
    const all = myBorrows().slice().sort((a, b) => String(b.borrowedAt).localeCompare(String(a.borrowedAt)));
    const list = all.filter(b => {
      if (borrowFilter === 'active') return b.status !== 'returned' && !b.returnedAt;
      if (borrowFilter === 'returned') return b.status === 'returned' || !!b.returnedAt;
      return true;
    });
    $('#borrowList').innerHTML = list.length
      ? list.map(borrowCard).join('')
      : emptyState('clock', borrowFilter === 'returned' ? '还没有归还记录' : '这里还没有借阅记录', '借阅成功后，图书会出现在这里，并支持在线续借。', '去借一本书', 'search.html');
    $$('#borrowTabs button').forEach(btn => btn.classList.toggle('is-active', btn.dataset.borrowFilter === borrowFilter));
  }

  function renderRecommendations() {
    const recs = Lib.getRecommendations(4, { exclude: activeBorrows().map(b => b.bookId) });
    $('#overviewRecs').innerHTML = recs.map(r => Lib.bookCard(r.book, { reason: r.reason, match: r.match })).join('');
    Lib.initReveal($('#overviewRecs'));
  }

  function renderFavorites() {
    const items = Lib.getFavoritesRaw()
      .slice()
      .sort((a, b) => String(b.time).localeCompare(String(a.time)))
      .map(f => ({ ...f, book: getBookById(f.bookId) }))
      .filter(x => x.book);
    $('#favoritesGrid').innerHTML = items.length
      ? items.map(x => Lib.bookCard(x.book)).join('')
      : emptyState('heart', '收藏夹还是空的', '在图书详情页点击「加入收藏」，感兴趣的书就会出现在这里。', '去发现好书', 'search.html');
    Lib.initReveal($('#favoritesGrid'));
  }

  function renderHistory() {
    const items = Lib.getBrowseRaw()
      .slice()
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .map(x => ({ ...x, book: getBookById(x.bookId) }))
      .filter(x => x.book);
    $('#historySubtitle').textContent = items.length ? `共 ${items.length} 条记录 · 清除后不会影响借阅记录` : '暂无浏览记录';
    $('#clearHistory').disabled = !items.length;
    $('#historyList').innerHTML = items.length
      ? items.map(x => `<div class="history-row">
          <span class="history-date">${Lib.timeAgo(x.time)}</span>
          <a class="history-cover" href="book-detail.html?id=${x.book.id}">${coverMarkup(x.book)}</a>
          <div class="history-body">
            <a href="book-detail.html?id=${x.book.id}"><strong>${escapeHTML(x.book.title)}</strong></a>
            <span>${escapeHTML(x.book.category)} · ${escapeHTML(x.book.author)}</span>
          </div>
          <span class="rating" style="flex:0 0 auto">${icon('star', 11)} ${Number(x.book.rating).toFixed(1)}</span>
          <a class="btn btn-sm btn-ghost history-action" href="book-detail.html?id=${x.book.id}">再次浏览</a>
        </div>`).join('')
      : emptyState('eye', '还没有浏览记录', '你点开过的图书会自动记录在这里，用于生成个性化推荐。', '去逛逛馆藏', 'search.html');
  }

  function renderMyReviews() {
    const items = myReviews().slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    $('#myReviews').innerHTML = items.length
      ? `<div style="display:flex;flex-direction:column">${items.map(r => {
          const book = getBookById(r.bookId);
          if (!book) return '';
          return `<div class="history-row" style="align-items:flex-start;padding:15px 0">
            <a class="history-cover" style="width:42px;height:56px" href="book-detail.html?id=${book.id}">${coverMarkup(book)}</a>
            <div class="history-body">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
                <div><a href="book-detail.html?id=${book.id}"><strong style="font-size:13px">《${escapeHTML(book.title)}》</strong></a>
                  <span style="display:flex;align-items:center;gap:6px;margin-top:3px">${Lib.starsMarkup(r.rating)} <b style="font-size:9px;color:var(--muted);font-weight:400">${r.rating}.0</b> · ${formatDate(r.date)}${r.edited ? ' · 已编辑' : ''}</span>
                </div>
                <a class="table-link" href="book-detail.html?id=${book.id}#reviews">查看/编辑</a>
              </div>
              <p style="font-size:11px;color:var(--ink-2);line-height:1.9;margin-top:7px">${escapeHTML(r.content)}</p>
              <div style="display:flex;gap:14px;margin-top:7px;color:var(--muted);font-size:9px">
                <span>${icon('thumbsUp', 10)} ${r.likes || 0} 人觉得有用</span>
                <span>${book.category}</span>
              </div>
            </div>
          </div>`;
        }).join('')}</div>`
      : emptyState('message', '还没有写过书评', '读完一本书后，写下几句感受。你的评分会让推荐越来越准确。', '去写第一条书评', 'index.html#recommend');
  }

  function renderPreferences() {
    const prefs = prefsDraft.length ? prefsDraft : Lib.getPrefs();
    $('#prefChips').innerHTML = Lib.getCategories().map(c => `
      <button class="pref-chip ${prefs.includes(c.key) ? 'is-active' : ''}" type="button" data-pref="${escapeHTML(c.key)}">${escapeHTML(c.key)}</button>
    `).join('');
    $$('#prefChips [data-pref]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.pref;
        if (prefsDraft.includes(key)) prefsDraft = prefsDraft.filter(p => p !== key);
        else prefsDraft.push(key);
        btn.classList.toggle('is-active', prefsDraft.includes(key));
      });
    });
    const settings = Object.keys(settingsDraft).length ? settingsDraft : Lib.getSettings();
    $('#prefPersonalized').checked = settings.personalized !== false;
    $('#prefBorrowNotice').checked = settings.borrowNotice !== false;
    $('#prefEmailNotice').checked = settings.emailNotice !== false;
  }

  function renderCounts() {
    const active = activeBorrows().length;
    const fav = Lib.getFavoriteIds().length;
    const browse = Lib.getBrowseRaw().length;
    const reviews = myReviews().length;
    $('#navBorrowCount').textContent = active;
    $('#navFavCount').textContent = fav;
    $('#navBrowseCount').textContent = browse;
    $('#navReviewCount').textContent = reviews;
  }

  function refreshAll() {
    renderHero();
    renderStats();
    renderCurrentBorrows();
    renderBorrowList();
    renderFavorites();
    renderHistory();
    renderMyReviews();
    renderCounts();
  }

  function switchSection(name, opts) {
    opts = opts || {};
    if (!VALID_SECTIONS.includes(name)) name = 'overview';
    $$('.user-nav-item[data-section]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.section === name));
    $$('.user-panel-section').forEach(panel => panel.classList.toggle('is-active', panel.dataset.panel === name));
    if (name === 'favorites') renderFavorites();
    if (name === 'history') renderHistory();
    if (name === 'reviews') renderMyReviews();
    if (name === 'preferences') renderPreferences();
    if (opts.updateHash !== false) {
      try { history.replaceState(null, '', '#' + name); } catch (e) { /* ignore */ }
    }
    if (opts.scroll) {
      const top = $('.user-layout').getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  function bindStaticEvents() {
    $$('.user-nav-item[data-section]').forEach(btn => btn.addEventListener('click', () => switchSection(btn.dataset.section, { scroll: true })));
    document.addEventListener('click', e => {
      const goto = e.target.closest('[data-goto]');
      if (goto) switchSection(goto.dataset.goto, { scroll: true });
    });

    $('#editProfileBtn').addEventListener('click', openEditProfile);

    $$('#borrowTabs button').forEach(btn => btn.addEventListener('click', () => {
      borrowFilter = btn.dataset.borrowFilter;
      renderBorrowList();
    }));

    document.addEventListener('click', e => {
      const actionBtn = e.target.closest('[data-borrow-action]');
      if (!actionBtn) return;
      e.preventDefault();
      const id = actionBtn.dataset.id;
      const rec = Lib.getBorrows().find(b => b.id === id);
      if (!rec) return;
      if (actionBtn.dataset.borrowAction === 'renew') {
        Lib.confirmDialog('确认续借？', '续借后应还日期将延长 30 天，每册图书最多可续借 2 次。', () => {
          const result = Lib.renewBorrow(id);
          if (!result.ok) { Lib.toast('无法续借', result.message, 'warn'); return; }
          refreshAll();
          Lib.toast('续借成功', `新的应还日期为 ${result.dueAt}。`, 'success');
        }, '确认续借');
      }
      if (actionBtn.dataset.borrowAction === 'return') {
        Lib.confirmDialog('归还登记', '演示环境将直接完成归还登记，并恢复该书的可借库存。实际归还请到图书馆自助借还机办理。', () => {
          const result = Lib.returnBook(id);
          if (!result.ok) { Lib.toast('操作失败', result.message, 'error'); return; }
          refreshAll();
          Lib.toast('归还成功', '感谢你按时归还，馆藏已恢复可借。', 'success');
        }, '确认归还');
      }
    });

    // 收藏页取消收藏后同步移除卡片
    document.addEventListener('click', e => {
      if (e.target.closest('#favoritesGrid [data-fav]')) {
        setTimeout(() => {
          if ($('.user-panel-section[data-panel="favorites"]').classList.contains('is-active')) {
            renderFavorites();
            renderCounts();
            renderHero();
          }
        }, 260);
      }
    });

    $('#clearHistory').addEventListener('click', () => {
      if (!Lib.getBrowseRaw().length) return;
      Lib.confirmDialog('清空浏览历史？', '清空后将无法恢复，但不会影响你的借阅记录与收藏。推荐系统会从之后的行为重新学习。', () => {
        const all = Lib.read(Lib.KEY.browse, []);
        Lib.write(Lib.KEY.browse, all.filter(x => x.userId !== user.id));
        renderHistory();
        renderCounts();
        Lib.toast('浏览历史已清空', '之后打开图书详情仍会重新记录。', 'info');
      }, '确认清空');
    });

    $('#savePrefs').addEventListener('click', () => {
      if (!prefsDraft.length) { Lib.toast('至少选择一个兴趣学科', '这样推荐系统才能更好地理解你的偏好。', 'warn'); return; }
      Lib.savePrefs(prefsDraft);
      const next = {
        personalized: $('#prefPersonalized').checked,
        borrowNotice: $('#prefBorrowNotice').checked,
        emailNotice: $('#prefEmailNotice').checked
      };
      Lib.saveSettings(next);
      settingsDraft = next;
      Lib.toast('偏好已保存', '首页推荐将在下次刷新时应用新的偏好。', 'success');
    });

    $('#logoutBtn').addEventListener('click', () => {
      Lib.confirmDialog('退出登录？', '退出后需要重新输入学号和密码才能查看借阅与推荐。', () => {
        Lib.logout();
        location.href = 'index.html';
      }, '退出登录');
    });

    window.addEventListener('hashchange', () => {
      const hash = location.hash.replace('#', '');
      if (VALID_SECTIONS.includes(hash)) switchSection(hash, { updateHash: false });
    });
  }

  function updateHeaderUser() {
    const trigger = document.querySelector('.nav-user .user-trigger');
    if (!trigger) return;
    const oldAvatar = trigger.querySelector('.avatar');
    if (oldAvatar) oldAvatar.outerHTML = Lib.avatarMarkup(user);
    const nameEl = trigger.querySelector('.user-meta strong');
    if (nameEl) nameEl.textContent = user.name;
  }

  function readImage(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) { reject(new Error('请选择图片文件')); return; }
      if (file.size > 4 * 1024 * 1024) { reject(new Error('图片不能超过 4MB')); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const size = 160;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const side = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', .82));
        };
        img.onerror = () => reject(new Error('图片读取失败'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('图片读取失败'));
      reader.readAsDataURL(file);
    });
  }

  function openEditProfile() {
    let avatarData = user.avatar || '';
    const colleges = ['计算机学院', '文学院', '历史文化学院', '经济管理学院', '艺术设计学院', '物理与电子学院', '数学与统计学院', '外国语学院', '法学院', '其他学院'];
    const wrap = Lib.openModal('编辑个人资料', `
      <div class="profile-upload">
        <span id="editAvatarPreview">${Lib.avatarMarkup(user, 'avatar')}</span>
        <div>
          <button class="btn btn-sm" type="button" id="uploadAvatar">${icon('upload', 13)} 上传新头像</button>
          <input type="file" id="avatarFile" accept="image/*" hidden>
          <p>支持 JPG / PNG，建议正方形图片，不超过 4MB</p>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label class="label" for="editStudentId">学号</label>
          <input class="input no-icon" type="text" id="editStudentId" value="${escapeHTML(user.studentId)}" readonly>
        </div>
        <div class="field">
          <label class="label" for="editName">姓名</label>
          <input class="input no-icon" type="text" id="editName" value="${escapeHTML(user.name)}" readonly>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label class="label" for="editCollege">学院</label>
          <select class="select" id="editCollege">${colleges.map(c => `<option ${c === user.college ? 'selected' : ''}>${c}</option>`).join('')}</select>
        </div>
        <div class="field">
          <label class="label" for="editMajor">专业</label>
          <input class="input no-icon" type="text" id="editMajor" value="${escapeHTML(user.major || '')}" maxlength="20">
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label class="label" for="editPhone">手机号</label>
          <input class="input no-icon" type="tel" id="editPhone" value="${escapeHTML(user.phone || '')}" maxlength="11" placeholder="用于借阅到期提醒">
        </div>
        <div class="field">
          <label class="label" for="editGrade">年级</label>
          <select class="select" id="editGrade">
            ${['2022 级', '2023 级', '2024 级', '2025 级', '2026 级', '研究生'].map(g => `<option ${g === user.grade ? 'selected' : ''}>${g}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field">
        <label class="label">账号安全</label>
        <div style="display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid var(--line);border-radius:9px;background:#fafbfc">
          ${icon('shield', 16)}
          <div style="flex:1"><strong style="display:block;font-size:10px">登录密码已设置</strong><span style="font-size:9px;color:var(--muted)">如需修改密码，请前往图书馆服务台办理</span></div>
          <a class="table-link" href="help.html#account">帮助</a>
        </div>
      </div>
      <p style="font-size:9px;color:var(--muted);line-height:1.8">提示：手机号仅用于借阅到期提醒，不会展示给其他读者。头像与资料仅保存在本地浏览器。</p>
    `, {
      footer: `<button class="btn" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="button" id="saveProfile">保存修改</button>`
    });

    const preview = wrap.querySelector('#editAvatarPreview');
    wrap.querySelector('#uploadAvatar').addEventListener('click', () => wrap.querySelector('#avatarFile').click());
    wrap.querySelector('#avatarFile').addEventListener('change', async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        avatarData = await readImage(file);
        preview.innerHTML = `<img class="avatar avatar-photo" src="${avatarData}" alt="头像预览">`;
        Lib.toast('头像已选择', '点击「保存修改」后生效。', 'info');
      } catch (err) {
        Lib.toast('上传失败', err.message, 'error');
      }
    });

    wrap.querySelector('#saveProfile').addEventListener('click', () => {
      const major = wrap.querySelector('#editMajor').value.trim();
      const phone = wrap.querySelector('#editPhone').value.trim();
      if (major.length < 2) { Lib.toast('请填写专业', '专业名称至少需要 2 个字符。', 'warn'); return; }
      if (!/^1[3-9]\d{9}$/.test(phone)) { Lib.toast('手机号格式不正确', '请输入 11 位中国大陆手机号。', 'warn'); return; }
      const next = Lib.updateCurrentUser({
        college: wrap.querySelector('#editCollege').value,
        major,
        phone,
        grade: wrap.querySelector('#editGrade').value,
        avatar: avatarData
      });
      if (!next) { Lib.toast('保存失败', '登录状态已过期，请重新登录。', 'error'); return; }
      user = next;
      Lib.closeModal();
      updateHeaderUser();
      renderHero();
      Lib.toast('资料已更新', '你的个人资料已成功保存。', 'success');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    user = Lib.requireAuth('student');
    if (!user) return;
    document.title = '个人中心 · 书香云图';
    prefsDraft = Lib.getPrefs().slice();
    settingsDraft = Lib.getSettings();
    refreshAll();
    renderRecommendations();
    renderPreferences();
    bindStaticEvents();

    const hash = location.hash.replace('#', '');
    switchSection(VALID_SECTIONS.includes(hash) ? hash : 'overview', { updateHash: !!hash });

    const params = new URLSearchParams(location.search);
    if (params.get('welcome') === '1') {
      setTimeout(() => Lib.toast('欢迎加入书香云图', '这是你的个人中心，先设置兴趣偏好，让推荐更懂你。', 'success'), 400);
      try { history.replaceState(null, '', location.pathname + '#overview'); } catch (e) { /* ignore */ }
    }
  });
})();
