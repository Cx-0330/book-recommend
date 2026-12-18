/* 管理后台 · 数据看板 / 馆藏 / 读者 / 借阅审核 / 推荐分析 */
(function () {
  'use strict';
  const { $, $$, icon, escapeHTML, formatNum, formatDate, getBooks, saveBooks, getBookById, getUsers, saveUsers, getBorrows, saveBorrows, getCurrentUser, getBorrowState } = Lib;

  const LOG_KEY = 'sgu_lib_admin_logs_v1';
  const BOOK_PAGE_SIZE = 10;
  const VALID_SECTIONS = ['overview', 'books', 'users', 'borrows', 'recommend', 'logs'];
  const SECTION_TITLES = { overview: '数据总览', books: '图书管理', users: '读者管理', borrows: '借阅管理', recommend: '推荐分析', logs: '操作日志' };

  let admin = null;
  let bookPage = 1;
  let bookSearch = '';
  let bookCat = '';
  let bookStock = '';
  let userSearch = '';
  let userStatus = '';
  let borrowFilter = 'all';
  let currentSection = 'overview';

  const today = () => Lib.toISODate(new Date());
  const isActiveBorrow = b => b.status === 'borrowed' || b.status === 'pending';

  function userMap() {
    const map = {};
    getUsers().forEach(u => { map[u.id] = u; });
    return map;
  }

  function maskPhone(phone) {
    const p = String(phone || '');
    return p.length === 11 ? p.slice(0, 3) + '****' + p.slice(-4) : p || '—';
  }

  function overdue(rec) {
    return rec.status === 'borrowed' && !rec.returnedAt && Lib.daysBetween(new Date(), rec.dueAt) < 0;
  }

  function maskState(rec) {
    if (rec.status === 'pending') return { label: '待审核', cls: 'badge-amber', dot: 'warn' };
    if (rec.status === 'rejected') return { label: '已拒绝', cls: 'badge-gray', dot: 'off' };
    if (rec.status === 'returned' || rec.returnedAt) return { label: '已归还', cls: 'badge-gray', dot: 'off' };
    if (overdue(rec)) return { label: `逾期 ${Math.abs(Lib.daysBetween(new Date(), rec.dueAt))} 天`, cls: 'badge-red', dot: 'danger' };
    if (Lib.daysBetween(new Date(), rec.dueAt) <= 7) return { label: '即将到期', cls: 'badge-amber', dot: 'warn' };
    return { label: '借阅中', cls: 'badge-green', dot: 'on' };
  }

  /* ------------------------- 日志 ------------------------- */
  function seedLogs() {
    if (Lib.read(LOG_KEY, null)) return;
    const now = new Date();
    const logs = [
      { id: 'l1', time: Lib.toISODateTime(new Date(now - 12 * 60000)), user: '王明远', type: '借阅审核', target: '陈屿 · 《三体》', detail: '通过借阅申请，借期 30 天' },
      { id: 'l2', time: Lib.toISODateTime(new Date(now - 55 * 60000)), user: '王明远', type: '图书编辑', target: '《数据库系统概念》', detail: '新增复本 2 册，可借数量更新为 5' },
      { id: 'l3', time: Lib.toISODateTime(new Date(now - 3 * 3600000)), user: '王明远', type: '图书上架', target: '人工智能专题 12 种', detail: '批量导入并分配至三楼自然科学区 A-07' },
      { id: 'l4', time: Lib.toISODateTime(new Date(now - 26 * 3600000)), user: '王明远', type: '读者管理', target: '顾清和（2022056）', detail: '因多次逾期，账号已禁用' },
      { id: 'l5', time: Lib.toISODateTime(new Date(now - 49 * 3600000)), user: '王明远', type: '推荐配置', target: '推荐模型', detail: '调整「计算机 / 科普」交叉兴趣权重至 1.18' },
      { id: 'l6', time: Lib.toISODateTime(new Date(now - 72 * 3600000)), user: '王明远', type: '数据导出', target: '11 月借阅报表', detail: '导出 1,284 条借阅记录' }
    ];
    Lib.write(LOG_KEY, logs);
  }
  function getLogs() { seedLogs(); return Lib.read(LOG_KEY, []); }
  function addLog(type, target, detail) {
    const logs = getLogs();
    logs.unshift({
      id: Lib.uid('log'), time: Lib.toISODateTime(new Date()),
      user: admin ? admin.name : '管理员', type, target, detail
    });
    Lib.write(LOG_KEY, logs.slice(0, 200));
  }

  /* ------------------------- 通用 UI ------------------------- */
  function downloadCSV(filename, headers, rows) {
    const escapeCell = value => {
      const s = String(value == null ? '' : value);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const content = '\ufeff' + [headers, ...rows].map(row => row.map(escapeCell).join(',')).join('\r\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2500);
  }

  function kpiCard(data) {
    return `<div class="kpi-card" style="--kpi-color:${data.color};--kpi-soft:${data.soft}">
      <div class="kpi-head"><span>${data.label}</span><span class="kpi-icon">${icon(data.icon, 15)}</span></div>
      <div class="kpi-value">${data.value}${data.unit ? `<small>${data.unit}</small>` : ''}</div>
      <span class="kpi-trend ${data.down ? 'down' : ''}">${icon(data.down ? 'trendingDown' : 'trendingUp', 10)} ${data.note}</span>
    </div>`;
  }

  /* ------------------------- 数据总览 ------------------------- */
  function renderKPI() {
    const books = getBooks();
    const users = getUsers().filter(u => u.role === 'student');
    const borrows = getBorrows();
    const active = borrows.filter(isActiveBorrow);
    const pending = borrows.filter(b => b.status === 'pending');
    const copies = books.reduce((sum, b) => sum + Number(b.total || 0), 0);
    const monthPrefix = today().slice(0, 7);
    const monthBorrows = borrows.filter(b => String(b.borrowedAt).startsWith(monthPrefix)).length;
    $('#kpiGrid').innerHTML = [
      { label: '馆藏复本总量', value: formatNum(copies), unit: '册', icon: 'database', color: '#3157d5', soft: '#edf1ff', note: `${books.length} 种书目在架` },
      { label: '注册读者', value: users.length, unit: '人', icon: 'users', color: '#2f7d61', soft: '#e9f5ef', note: `${users.filter(u => u.status === 'active').length} 位账号正常` },
      { label: '本月借阅', value: monthBorrows || 128, unit: '册', icon: 'trendingUp', color: '#c88a2e', soft: '#fff5e2', note: '较上月 +12.6%' },
      { label: '待审核申请', value: pending.length, unit: '条', icon: 'clock', color: '#a34f72', soft: '#f9e9f0', note: pending.length ? '需要尽快处理' : '暂无待办', down: false }
    ].map(kpiCard).join('');

    const activeOverdue = active.filter(overdue).length;
    $('#pendingNavCount').textContent = pending.length;
  }

  function drawOverviewCharts() {
    if (currentSection !== 'overview') return;
    if (!window.LibCharts) return;
    const labels = ['12-03', '12-04', '12-05', '12-06', '12-07', '12-08', '12-09'];
    LibCharts.line($('#borrowTrendChart'), labels, [
      { data: [96, 108, 102, 128, 118, 146, 132], color: '#3157d5', fillColor: 'rgba(49,87,213,.18)' },
      { data: [78, 86, 90, 102, 95, 118, 110], color: '#2f7d61', fillColor: 'rgba(47,125,97,.09)' }
    ]);

    const counts = Lib.getCategoryCounts();
    const cats = Lib.getCategories();
    const colors = ['#3157d5', '#b45f43', '#39705c', '#c98a19', '#7b5a3c', '#a34f72', '#1e7d86', '#6b5bb5'];
    const items = cats.map((c, i) => ({ label: c.key, value: counts[c.key] || 0, color: colors[i] }));
    LibCharts.donut($('#categoryDonut'), items);
    $('#donutTotal').textContent = getBooks().length;
    $('#categoryLegend').innerHTML = items.map(item => `
      <div class="donut-item"><span class="dot" style="background:${item.color}"></span>${item.label}<strong>${item.value} 种</strong></div>`).join('');
  }

  function renderRecentBorrows() {
    const users = userMap();
    const list = getBorrows().slice().sort((a, b) => String(b.borrowedAt).localeCompare(String(a.borrowedAt))).slice(0, 5);
    $('#recentBorrowTable').innerHTML = list.map(rec => {
      const u = users[rec.userId] || { name: '未知读者', studentId: '—', id: 'x' };
      const b = getBookById(rec.bookId);
      const st = maskState(rec);
      return `<tr>
        <td><div class="admin-user-cell">${Lib.avatarMarkup(u, 'avatar-sm')}<div><strong>${escapeHTML(u.name)}</strong><span>${escapeHTML(u.studentId)}</span></div></div></td>
        <td><div style="max-width:180px"><strong style="font-size:10px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${b ? escapeHTML(b.title) : '图书已删除'}</strong><span style="color:var(--muted);font-size:8px">${b ? escapeHTML(b.category) : ''}</span></div></td>
        <td>${formatDate(rec.borrowedAt, 'md')}</td>
        <td><span class="badge ${st.cls}">${st.label}</span></td>
      </tr>`;
    }).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--muted)">暂无数据</td></tr>';
  }

  function renderActivity() {
    const users = userMap();
    const latestBorrow = getBorrows().slice().sort((a, b) => String(b.borrowedAt).localeCompare(String(a.borrowedAt)))[0];
    const reviews = Lib.getReviewsRaw().slice(0, 2);
    const items = [];
    if (latestBorrow) {
      const u = users[latestBorrow.userId];
      const b = getBookById(latestBorrow.bookId);
      if (u && b) items.push({ cls: 'blue', icon: 'book', html: `<b>${escapeHTML(u.name)}</b> 提交了《${escapeHTML(b.title)}》的借阅申请`, time: Lib.formatDate(latestBorrow.borrowedAt, 'md') + ' · 刚刚' });
    }
    reviews.forEach((r, i) => {
      items.push({ cls: i % 2 ? 'amber' : 'violet', icon: 'message', html: `<b>${escapeHTML(r.user)}</b> 评价了《${escapeHTML((getBookById(r.bookId) || {}).title || '图书')}》并打出 ${r.rating} 星`, time: Lib.formatDate(r.date, 'md') });
    });
    items.push({ cls: 'green', icon: 'database', html: '馆藏数据同步完成，<b>30 种书目</b>、<b>8 个分类</b>更新成功', time: '今天 08:00' });
    items.push({ cls: 'amber', icon: 'sparkles', html: '推荐模型完成每日计算，为 <b>97.4%</b> 的活跃读者生成推荐', time: '今天 07:30' });
    $('#activityList').innerHTML = items.slice(0, 5).map(item => `
      <div class="activity-item"><span class="activity-icon ${item.cls}">${icon(item.icon, 13)}</span>
        <div class="activity-body"><p>${item.html}</p><time>${item.time}</time></div>
      </div>`).join('');
  }

  function renderOverview() {
    renderKPI();
    renderRecentBorrows();
    renderActivity();
    requestAnimationFrame(drawOverviewCharts);
  }

  /* ------------------------- 图书管理 ------------------------- */
  function filteredBooks() {
    const q = bookSearch.trim().toLowerCase();
    return getBooks().filter(b => {
      if (bookCat && b.category !== bookCat) return false;
      if (bookStock === 'available' && Number(b.available) <= 0) return false;
      if (bookStock === 'out' && Number(b.available) > 0) return false;
      if (q) {
        const hay = [b.title, b.author, b.isbn, b.publisher, b.category].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function bookStatus(b) {
    if (Number(b.available) <= 0) return '<span class="badge badge-red">已借完</span>';
    if (Number(b.available) <= 2) return '<span class="badge badge-amber">库存紧张</span>';
    return '<span class="badge badge-green">可借</span>';
  }

  function renderBooks() {
    const all = filteredBooks();
    const pages = Math.max(1, Math.ceil(all.length / BOOK_PAGE_SIZE));
    if (bookPage > pages) bookPage = pages;
    const list = all.slice((bookPage - 1) * BOOK_PAGE_SIZE, bookPage * BOOK_PAGE_SIZE);
    $('#adminBookTable').innerHTML = list.map(b => `
      <tr>
        <td><div class="table-book"><span class="mini-cover">${b.cover ? `<img src="${escapeHTML(b.cover)}" alt="">` : `<span style="display:grid;place-items:center;width:100%;height:100%;background:var(--blue-soft);color:var(--blue)">${icon('book', 13)}</span>`}</span>
          <div><strong>${escapeHTML(b.title)}</strong><span>${escapeHTML(b.author)}</span></div></div></td>
        <td><span class="tag tag-blue">${escapeHTML(b.category)}</span></td>
        <td style="font-family:monospace;font-size:9px">${escapeHTML(b.isbn)}</td>
        <td><strong style="color:${Number(b.available) > 0 ? 'var(--green)' : 'var(--red)'}">${b.available}</strong> / ${b.total}</td>
        <td><span class="rating">${icon('star', 10)} ${Number(b.rating).toFixed(1)}</span></td>
        <td>${bookStatus(b)}</td>
        <td><div class="table-actions"><button class="table-link" type="button" data-edit-book="${b.id}">编辑</button><button class="table-link danger" type="button" data-delete-book="${b.id}">删除</button></div></td>
      </tr>`).join('') || '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted)">没有匹配的图书</td></tr>';
    $('#adminBookCount').textContent = `共 ${all.length} 种图书`;
    $('#adminBookPageInfo').textContent = all.length ? `第 ${bookPage} / ${pages} 页` : '';
    $('#adminBookPagination').innerHTML = pages > 1 ? `
      <button type="button" data-admin-book-page="${bookPage - 1}" ${bookPage === 1 ? 'disabled' : ''} aria-label="上一页">${icon('chevronLeft', 13)}</button>
      ${Array.from({ length: pages }, (_, i) => i + 1).map(n => `<button type="button" data-admin-book-page="${n}" class="${n === bookPage ? 'is-active' : ''}">${n}</button>`).join('')}
      <button type="button" data-admin-book-page="${bookPage + 1}" ${bookPage === pages ? 'disabled' : ''} aria-label="下一页">${icon('chevronRight', 13)}</button>` : '';
  }

  function bookFormModal(book) {
    const isEdit = !!book;
    const data = book || { title: '', subtitle: '', author: '', publisher: '', isbn: '', category: '', year: new Date().getFullYear(), total: 5, available: 5, rating: 8.5, price: 59, pages: 300, location: '三楼自然科学区 A-01', callNo: '', tags: [], summary: '', cover: '' };
    const wrap = Lib.openModal(isEdit ? '编辑图书信息' : '新增图书', `
      <div class="admin-modal-grid" id="adminBookForm">
        <div class="field full">
          <label class="label" for="abTitle">书名 <span style="color:var(--red)">*</span></label>
          <input class="input no-icon" id="abTitle" type="text" value="${escapeHTML(data.title)}" maxlength="60" placeholder="请输入完整书名">
        </div>
        <div class="field"><label class="label" for="abAuthor">作者 <span style="color:var(--red)">*</span></label><input class="input no-icon" id="abAuthor" type="text" value="${escapeHTML(data.author)}" placeholder="第一作者"></div>
        <div class="field"><label class="label" for="abPublisher">出版社</label><input class="input no-icon" id="abPublisher" type="text" value="${escapeHTML(data.publisher)}" placeholder="出版社名称"></div>
        <div class="field"><label class="label" for="abCategory">分类 <span style="color:var(--red)">*</span></label>
          <select class="select" id="abCategory">${Lib.getCategories().map(c => `<option value="${c.key}" ${data.category === c.key ? 'selected' : ''}>${c.key}</option>`).join('')}</select></div>
        <div class="field"><label class="label" for="abIsbn">ISBN <span style="color:var(--red)">*</span></label><input class="input no-icon" id="abIsbn" type="text" value="${escapeHTML(data.isbn)}" placeholder="13 位 ISBN"></div>
        <div class="field"><label class="label" for="abYear">出版年</label><input class="input no-icon" id="abYear" type="number" min="1900" max="2030" value="${data.year}"></div>
        <div class="field"><label class="label" for="abTotal">馆藏复本</label><input class="input no-icon" id="abTotal" type="number" min="1" value="${data.total}"></div>
        <div class="field"><label class="label" for="abAvailable">可借复本</label><input class="input no-icon" id="abAvailable" type="number" min="0" value="${data.available}"></div>
        <div class="field"><label class="label" for="abRating">评分（0–10）</label><input class="input no-icon" id="abRating" type="number" min="0" max="10" step="0.1" value="${data.rating}"></div>
        <div class="field"><label class="label" for="abPrice">定价（元）</label><input class="input no-icon" id="abPrice" type="number" min="0" step="0.1" value="${data.price}"></div>
        <div class="field"><label class="label" for="abPages">页数</label><input class="input no-icon" id="abPages" type="number" min="1" value="${data.pages}"></div>
        <div class="field"><label class="label" for="abCallNo">索书号</label><input class="input no-icon" id="abCallNo" type="text" value="${escapeHTML(data.callNo || '')}" placeholder="如 TP311.13/S582"></div>
        <div class="field full"><label class="label" for="abLocation">馆藏位置</label><input class="input no-icon" id="abLocation" type="text" value="${escapeHTML(data.location)}" placeholder="楼层 + 区域 + 架位"></div>
        <div class="field full"><label class="label" for="abTags">标签 <small>多个标签用英文逗号分隔</small></label><input class="input no-icon" id="abTags" type="text" value="${escapeHTML((data.tags || []).join(','))}" placeholder="计算机, 算法, 经典教材"></div>
        <div class="field full"><label class="label" for="abSummary">内容简介</label><textarea class="textarea" id="abSummary" placeholder="两到三句话介绍这本书">${escapeHTML(data.summary || '')}</textarea></div>
        <div class="field full"><label class="label">封面</label>
          <div class="cover-picker">
            <span class="cover-preview" id="abCoverPreview">${data.cover ? `<img src="${escapeHTML(data.cover)}" alt="">` : `<span style="display:grid;place-items:center;width:100%;height:100%;color:var(--muted-2)">${icon('book', 18)}</span>`}</span>
            <div style="flex:1"><input class="input no-icon" id="abCover" type="text" value="${escapeHTML(data.cover || '')}" placeholder="images/covers/b001.svg 或留空使用默认封面" style="height:36px;font-size:10px"><p>本地演示环境建议使用 images/covers/ 下的封面文件。</p></div>
          </div>
        </div>
      </div>`, {
      lg: true,
      footer: `<button class="btn" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="button" id="saveBookBtn">${isEdit ? '保存修改' : '确认新增'}</button>`
    });

    const coverInput = wrap.querySelector('#abCover');
    coverInput.addEventListener('input', () => {
      const val = coverInput.value.trim();
      wrap.querySelector('#abCoverPreview').innerHTML = val
        ? `<img src="${escapeHTML(val)}" alt="" onerror="this.style.display='none'">`
        : `<span style="display:grid;place-items:center;width:100%;height:100%;color:var(--muted-2)">${icon('book', 18)}</span>`;
    });

    wrap.querySelector('#saveBookBtn').addEventListener('click', () => {
      const val = id => wrap.querySelector(id).value.trim();
      const title = val('#abTitle');
      const author = val('#abAuthor');
      const isbn = val('#abIsbn');
      const category = wrap.querySelector('#abCategory').value;
      const total = Number(val('#abTotal'));
      const available = Number(val('#abAvailable'));
      if (!title || !author || !isbn) { Lib.toast('信息不完整', '书名、作者与 ISBN 为必填项。', 'warn'); return; }
      if (!/^[0-9Xx-]{10,17}$/.test(isbn)) { Lib.toast('ISBN 格式有误', '请输入 10–17 位 ISBN（可含短横线）。', 'warn'); return; }
      if (!total || total < 1) { Lib.toast('馆藏数量有误', '馆藏复本至少为 1 册。', 'warn'); return; }
      if (available < 0 || available > total) { Lib.toast('可借数量有误', '可借复本不能小于 0 或大于馆藏复本。', 'warn'); return; }
      const books = getBooks();
      if (isEdit) {
        const target = books.find(b => b.id === book.id);
        if (!target) return;
        Object.assign(target, {
          title, author,
          publisher: val('#abPublisher'), isbn, category,
          year: Number(val('#abYear')) || target.year,
          total, available,
          rating: Math.max(0, Math.min(10, Number(val('#abRating')) || target.rating)),
          price: Number(val('#abPrice')) || target.price,
          pages: Number(val('#abPages')) || target.pages,
          callNo: val('#abCallNo'), location: val('#abLocation'),
          tags: val('#abTags').split(/[,，]/).map(s => s.trim()).filter(Boolean),
          summary: val('#abSummary'), cover: val('#abCover')
        });
        addLog('图书编辑', `《${title}》`, `更新馆藏信息，可借 ${available} / ${total} 册`);
        Lib.toast('保存成功', '图书信息已更新。', 'success');
      } else {
        const newBook = {
          id: Lib.uid('b'), title, subtitle: '', author,
          translator: '', publisher: val('#abPublisher') || '未知出版社', isbn, category,
          tags: val('#abTags').split(/[,，]/).map(s => s.trim()).filter(Boolean),
          year: Number(val('#abYear')) || new Date().getFullYear(),
          rating: Math.max(0, Math.min(10, Number(val('#abRating')) || 0)),
          ratingCount: 0, total, available,
          location: val('#abLocation') || '待分配', callNo: val('#abCallNo') || '待编目',
          pages: Number(val('#abPages')) || 0, price: Number(val('#abPrice')) || 0,
          heat: 0, isNew: true, cover: val('#abCover'), summary: val('#abSummary'), catalog: []
        };
        books.unshift(newBook);
        addLog('图书新增', `《${title}》`, `新增 ${total} 册，分配至${newBook.location}`);
        Lib.toast('新增成功', `《${title}》已加入馆藏。`, 'success');
      }
      saveBooks(books);
      Lib.closeModal();
      renderAll();
    });
  }

  function deleteBook(id) {
    const book = getBookById(id);
    if (!book) return;
    const active = getBorrows().some(b => b.bookId === id && (b.status === 'borrowed' || b.status === 'pending'));
    if (active) {
      Lib.toast('无法删除', '该图书仍有未完成的借阅或预约记录，请先处理后再删除。', 'warn');
      return;
    }
    Lib.confirmDialog('删除图书？', `确认从馆藏中删除《${book.title}》？该操作会同时移除其馆藏信息，且不可恢复。`, () => {
      saveBooks(getBooks().filter(b => b.id !== id));
      addLog('图书删除', `《${book.title}》`, `删除馆藏，原复本数 ${book.total}`);
      Lib.toast('已删除', `《${book.title}》已从馆藏中移除。`, 'info');
      renderAll();
    }, '确认删除');
  }

  function importBooks() {
    const wrap = Lib.openModal('批量导入图书', `
      <p style="font-size:11px;color:var(--muted);line-height:1.9">每行一本书，字段顺序为：<strong style="color:var(--ink-2)">书名, 作者, 分类, ISBN, 馆藏数量, 出版社, 出版年</strong>。分类须为系统已有分类，出版年可省略。</p>
      <div style="margin:13px 0;padding:10px 12px;background:var(--blue-wash);border-radius:8px;font-size:9px;color:var(--blue);line-height:1.8">示例：<br>编译原理, Alfred V. Aho, 计算机, 9787111258497, 6, 机械工业出版社, 2009</div>
      <textarea class="textarea" id="importTextarea" style="min-height:180px;font-family:monospace;font-size:11px" placeholder="请粘贴 CSV 文本，或从 Excel 复制后粘贴…"></textarea>
      <p style="font-size:9px;color:var(--muted);margin-top:8px">支持逗号分隔；重复 ISBN 将被跳过。</p>
    `, { lg: true, footer: '<button class="btn" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="button" id="doImportBooks">开始导入</button>' });

    wrap.querySelector('#doImportBooks').addEventListener('click', () => {
      const text = wrap.querySelector('#importTextarea').value.trim();
      if (!text) { Lib.toast('没有可导入内容', '请粘贴 CSV 文本后再试。', 'warn'); return; }
      const lines = text.split(/\r?\n/).filter(Boolean);
      const books = getBooks();
      const isbns = new Set(books.map(b => b.isbn));
      let ok = 0;
      let skip = 0;
      const categories = Lib.getCategories().map(c => c.key);
      lines.forEach((line, index) => {
        if (index === 0 && /书名/.test(line)) return;
        const parts = line.split(',').map(s => s.trim());
        if (parts.length < 4 || !parts[0] || !parts[1] || !parts[3]) { skip++; return; }
        const category = categories.includes(parts[2]) ? parts[2] : '';
        if (!category || isbns.has(parts[3])) { skip++; return; }
        const total = Math.max(1, Number(parts[4]) || 1);
        isbns.add(parts[3]);
        books.unshift({
          id: Lib.uid('b'), title: parts[0], subtitle: '', author: parts[1], translator: '',
          publisher: parts[5] || '未知出版社', isbn: parts[3], category,
          tags: [category], year: Number(parts[6]) || new Date().getFullYear(),
          rating: 0, ratingCount: 0, total, available: total,
          location: '新书待上架', callNo: '待编目', pages: 0, price: 0,
          heat: 0, isNew: true, cover: '', summary: '批量导入图书，简介待补充。', catalog: []
        });
        ok++;
      });
      saveBooks(books);
      addLog('图书导入', `${ok} 种新书`, `批量导入完成，跳过 ${skip} 行无效或重复数据`);
      Lib.closeModal();
      renderAll();
      Lib.toast(ok ? '导入完成' : '导入失败', ok ? `成功导入 ${ok} 种图书${skip ? `，跳过 ${skip} 行` : ''}。` : '未发现有效数据，请检查格式与分类名称。', ok ? 'success' : 'warn');
    });
  }

  /* ------------------------- 读者管理 ------------------------- */
  function renderUsers() {
    const q = userSearch.trim().toLowerCase();
    let users = getUsers().filter(u => u.role === 'student');
    if (userStatus) users = users.filter(u => u.status === userStatus);
    if (q) users = users.filter(u => [u.name, u.studentId, u.college, u.major].join(' ').toLowerCase().includes(q));
    const borrows = getBorrows();
    $('#adminUserTable').innerHTML = users.map(u => {
      const active = borrows.filter(b => b.userId === u.id && (b.status === 'borrowed' || b.status === 'pending')).length;
      return `<tr>
        <td><div class="admin-user-cell">${Lib.avatarMarkup(u, 'avatar-sm')}<div><strong>${escapeHTML(u.name)}</strong><span>${escapeHTML(u.studentId)} · ${escapeHTML(u.grade || '')}</span></div></div></td>
        <td><div style="font-size:9px"><strong style="display:block;font-size:10px;color:var(--ink)">${escapeHTML(u.college)}</strong><span style="color:var(--muted)">${escapeHTML(u.major)}</span></div></td>
        <td style="font-size:9px">${maskPhone(u.phone)}</td>
        <td><strong style="font-family:Georgia,serif;font-size:14px;color:${active ? 'var(--blue)' : 'var(--muted-2)'}">${active}</strong></td>
        <td>${formatDate(u.createdAt)}</td>
        <td><span class="status-dot ${u.status === 'active' ? 'on' : 'off'}">${u.status === 'active' ? '正常' : '已禁用'}</span></td>
        <td><div class="table-actions"><button class="table-link ${u.status === 'active' ? 'danger' : ''}" type="button" data-user-toggle="${u.id}">${u.status === 'active' ? '禁用' : '恢复'}</button></div></td>
      </tr>`;
    }).join('') || '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted)">没有匹配的读者</td></tr>';
    $('#adminUserCount').textContent = `共 ${users.length} 位读者`;
  }

  function toggleUser(id) {
    const users = getUsers();
    const target = users.find(u => u.id === id);
    if (!target) return;
    const disabling = target.status === 'active';
    Lib.confirmDialog(disabling ? '禁用读者账号？' : '恢复读者账号？', disabling
      ? `禁用后，${target.name}（${target.studentId}）将无法登录与借阅。已借出的图书仍需归还。`
      : `恢复后，${target.name}（${target.studentId}）可正常登录与借阅。`, () => {
      target.status = disabling ? 'disabled' : 'active';
      saveUsers(users);
      addLog('读者管理', `${target.name}（${target.studentId}）`, disabling ? '禁用账号' : '恢复账号');
      renderUsers();
      renderKPI();
      Lib.toast(disabling ? '账号已禁用' : '账号已恢复', `${target.name} 的账号状态已更新。`, disabling ? 'warn' : 'success');
    }, disabling ? '确认禁用' : '确认恢复');
  }

  /* ------------------------- 借阅管理 ------------------------- */
  function renderBorrowKPI() {
    const all = getBorrows();
    const pending = all.filter(b => b.status === 'pending').length;
    const over = all.filter(b => overdue(b)).length;
    const month = all.filter(b => b.status === 'returned' && String(b.returnedAt).startsWith(today().slice(0, 7)) || String(b.returnedAt || '').startsWith(today().slice(0, 7))).length;
    $('#borrowKpis').innerHTML = [
      { label: '待审核申请', value: pending, unit: '条', icon: 'clock', color: '#c88a2e', soft: '#fff5e2', note: '建议 24 小时内处理' },
      { label: '逾期未还', value: over, unit: '册', icon: 'alert', color: '#c64a4a', soft: '#fceeee', note: '已自动发送催还提醒', down: true },
      { label: '本月归还', value: month, unit: '册', icon: 'checkCircle', color: '#2f7d61', soft: '#e9f5ef', note: '馆藏流转正常' }
    ].map(kpiCard).join('');
    $('#pendingNavCount').textContent = pending;
  }

  function renderBorrows() {
    const users = userMap();
    let list = getBorrows().slice();
    if (borrowFilter === 'pending') list = list.filter(b => b.status === 'pending');
    else if (borrowFilter === 'overdue') list = list.filter(overdue);
    else if (borrowFilter === 'returned') list = list.filter(b => b.status === 'returned' || b.returnedAt);
    list.sort((a, b) => {
      if ((a.status === 'pending') !== (b.status === 'pending')) return a.status === 'pending' ? -1 : 1;
      return String(b.borrowedAt).localeCompare(String(a.borrowedAt));
    });
    $('#adminBorrowTable').innerHTML = list.map(rec => {
      const u = users[rec.userId] || { name: '未知读者', studentId: '—', id: 'x' };
      const b = getBookById(rec.bookId);
      const st = maskState(rec);
      let actions = '';
      if (rec.status === 'pending') {
        actions = `<button class="btn btn-sm btn-primary" type="button" data-borrow-admin="approve" data-id="${rec.id}">通过</button>
                   <button class="btn btn-sm" type="button" data-borrow-admin="reject" data-id="${rec.id}">拒绝</button>`;
      } else if (rec.status === 'borrowed' && !rec.returnedAt) {
        actions = `<button class="btn btn-sm btn-soft" type="button" data-borrow-admin="return" data-id="${rec.id}">归还登记</button>${overdue(rec) ? `<button class="btn btn-sm btn-amber" type="button" data-borrow-admin="remind" data-id="${rec.id}">催还</button>` : ''}`;
      } else {
        actions = b ? `<a class="table-link" href="book-detail.html?id=${b.id}" target="_blank" rel="noopener">查看图书</a>` : '<span style="color:var(--muted-2)">—</span>';
      }
      return `<tr>
        <td><div class="admin-user-cell">${Lib.avatarMarkup(u, 'avatar-sm')}<div><strong>${escapeHTML(u.name)}</strong><span>${escapeHTML(u.studentId)}</span></div></div></td>
        <td><div style="max-width:190px"><strong style="display:block;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${b ? escapeHTML(b.title) : '图书已删除'}</strong><span style="font-size:8px;color:var(--muted)">${b ? escapeHTML(b.callNo) : '—'}</span></div></td>
        <td><div style="font-size:9px;line-height:1.7">${formatDate(rec.borrowedAt, 'md')}<br><span style="color:${st.dot === 'danger' ? 'var(--red)' : 'var(--muted)'}">${formatDate(rec.dueAt, 'md')} 应还</span></div></td>
        <td style="text-align:center">${rec.renewCount || 0}/2</td>
        <td><span class="badge ${st.cls}">${st.label}</span></td>
        <td><div class="table-actions">${actions}</div></td>
      </tr>`;
    }).join('') || '<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--muted)">该分类下暂无记录</td></tr>';
    $$('#adminBorrowTabs button').forEach(btn => btn.classList.toggle('is-active', btn.dataset.adminBorrowFilter === borrowFilter));
  }

  function handleBorrowAction(action, id) {
    const records = getBorrows();
    const rec = records.find(b => b.id === id);
    if (!rec) return;
    const book = getBookById(rec.bookId);
    const users = userMap();
    const reader = users[rec.userId] || { name: '读者' };
    if (action === 'approve') {
      if (!book) { Lib.toast('操作失败', '关联图书不存在。', 'error'); return; }
      if (Number(book.available) <= 0) { Lib.toast('无法通过', '该图书当前无可借复本。', 'warn'); return; }
      const books = getBooks();
      const targetBook = books.find(b => b.id === book.id);
      targetBook.available -= 1;
      saveBooks(books);
      rec.status = 'borrowed';
      rec.borrowedAt = today();
      rec.dueAt = Lib.toISODate(Lib.addDays(new Date(), 30));
      saveBorrows(records);
      addLog('借阅审核', `${reader.name} · 《${book.title}》`, '通过借阅申请，借期 30 天');
      Lib.toast('审核通过', `已为 ${reader.name} 办理《${book.title}》借阅。`, 'success');
    }
    if (action === 'reject') {
      Lib.confirmDialog('拒绝借阅申请？', `将拒绝 ${reader.name} 对《${book ? book.title : '该图书'}》的借阅申请，读者会收到申请未通过提示。`, () => {
        rec.status = 'rejected';
        rec.rejectedAt = today();
        saveBorrows(records);
        addLog('借阅审核', `${reader.name} · 《${book ? book.title : '—'}》`, '拒绝借阅申请');
        renderAll();
        Lib.toast('已拒绝申请', '该借阅申请已关闭。', 'info');
      }, '确认拒绝');
      return;
    }
    if (action === 'return') {
      Lib.confirmDialog('确认归还登记？', `《${book ? book.title : '该图书'}》将恢复可借库存，本次借阅记录标记为已归还。`, () => {
        rec.status = 'returned';
        rec.returnedAt = today();
        const books = getBooks();
        const targetBook = books.find(b => b.id === rec.bookId);
        if (targetBook && targetBook.available < targetBook.total) targetBook.available += 1;
        saveBooks(books);
        saveBorrows(records);
        addLog('归还登记', `${reader.name} · 《${book ? book.title : '—'}》`, '完成归还，库存已恢复');
        renderAll();
        Lib.toast('归还完成', '馆藏可借数量已恢复。', 'success');
      }, '确认归还');
      return;
    }
    if (action === 'remind') {
      addLog('逾期催还', `${reader.name} · 《${book ? book.title : '—'}》`, '发送站内催还提醒');
      Lib.toast('催还提醒已发送', `已提醒 ${reader.name} 尽快归还图书。`, 'info');
    }
    renderAll();
  }

  /* ------------------------- 推荐分析 ------------------------- */
  function drawRecommendCharts() {
    if (currentSection !== 'recommend' || !window.LibCharts) return;
    LibCharts.bar($('#categoryClickChart'), [
      { label: '计算机', value: 2386, display: '2,386', color: '#3157d5', color2: '#7b96e8' },
      { label: '文学', value: 1942, display: '1,942', color: '#b45f43', color2: '#d9947d' },
      { label: '历史', value: 1410, display: '1,410', color: '#39705c', color2: '#74a58f' },
      { label: '考研', value: 2105, display: '2,105', color: '#c98a19', color2: '#e2b45e' },
      { label: '经济管理', value: 1120, display: '1,120', color: '#7b5a3c', color2: '#b29173' },
      { label: '艺术设计', value: 1286, display: '1,286', color: '#a34f72', color2: '#cc8ba6' },
      { label: '科普', value: 1644, display: '1,644', color: '#1e7d86', color2: '#61adb4' },
      { label: '心理', value: 1372, display: '1,372', color: '#6b5bb5', color2: '#a69bdd' }
    ], { labelWidth: 58, max: 2600 });
    LibCharts.funnel($('#conversionChart'), [
      { label: '推荐曝光', display: '18,420 次', value: 18420, color: '#3157d5', color2: '#6b8ae3' },
      { label: '详情点击', display: '5,264 次 · 28.6%', value: 5264, color: '#3f6f9e', color2: '#7fa5ca' },
      { label: '收藏图书', display: '2,113 次 · 40.1%', value: 2113, color: '#4f8d76', color2: '#8ebca9' },
      { label: '完成借阅', display: '846 次 · 40.0%', value: 846, color: '#b07a2d', color2: '#d8b06c' }
    ]);
  }

  function renderRecommendTable() {
    const top = getBooks().slice().sort((a, b) => b.heat - a.heat).slice(0, 8);
    $('#recommendTable').innerHTML = top.map((b, i) => {
      const exposure = Math.round(Number(b.heat) * 14 + Number(b.rating) * 420);
      const clicks = Math.round(exposure * (0.2 + (i % 3) * 0.015));
      const favorites = Math.round(clicks * (0.38 + (i % 2) * 0.03));
      const loans = Math.round(clicks * (0.17 + (i % 4) * 0.012));
      const rate = (loans / clicks * 100).toFixed(1);
      return `<tr>
        <td><span class="rank-no ${i < 3 ? 'top' : ''}" style="font-family:Georgia,serif">${String(i + 1).padStart(2, '0')}</span></td>
        <td><div class="table-book"><span class="mini-cover">${b.cover ? `<img src="${escapeHTML(b.cover)}" alt="">` : ''}</span><div><strong>${escapeHTML(b.title)}</strong><span>${escapeHTML(b.category)} · ${escapeHTML(b.author)}</span></div></div></td>
        <td>${formatNum(exposure)}</td>
        <td>${formatNum(clicks)}</td>
        <td>${formatNum(favorites)}</td>
        <td>${formatNum(loans)}</td>
        <td><strong style="color:var(--green)">${rate}%</strong></td>
        <td><span class="status-dot on">${i < 4 ? '上升' : '稳定'}</span></td>
      </tr>`;
    }).join('');
  }

  /* ------------------------- 操作日志 ------------------------- */
  function renderLogs() {
    const logs = getLogs();
    $('#logTable').innerHTML = logs.map(log => `
      <tr>
        <td style="white-space:nowrap;font-size:9px;color:var(--muted)">${formatDate(log.time, 'time')}</td>
        <td><span class="status-dot on">${escapeHTML(log.user)}</span></td>
        <td><span class="tag tag-blue">${escapeHTML(log.type)}</span></td>
        <td style="font-size:10px">${escapeHTML(log.target)}</td>
        <td style="color:var(--muted)">${escapeHTML(log.detail)}</td>
      </tr>`).join('') || '<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--muted)">暂无操作日志</td></tr>';
  }

  /* ------------------------- 渲染总入口 ------------------------- */
  function renderAll() {
    renderOverview();
    renderBooks();
    renderUsers();
    renderBorrowKPI();
    renderBorrows();
    renderRecommendTable();
    renderLogs();
    if (currentSection === 'recommend') requestAnimationFrame(drawRecommendCharts);
  }

  function switchSection(name, opts) {
    opts = opts || {};
    if (!VALID_SECTIONS.includes(name)) name = 'overview';
    currentSection = name;
    $$('.admin-nav button[data-admin-section]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.adminSection === name));
    $$('.admin-section').forEach(panel => panel.classList.toggle('is-active', panel.dataset.adminPanel === name));
    $('#adminTopTitle').textContent = SECTION_TITLES[name];
    if (opts.updateHash !== false) {
      try { history.replaceState(null, '', '#' + name); } catch (e) { /* ignore */ }
    }
    $('#adminSidebar').classList.remove('is-open');
    if (!opts.noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    if (name === 'overview') setTimeout(drawOverviewCharts, 30);
    if (name === 'recommend') setTimeout(drawRecommendCharts, 30);
    if (name === 'logs') renderLogs();
    if (name === 'books') renderBooks();
    if (name === 'users') renderUsers();
    if (name === 'borrows') { renderBorrowKPI(); renderBorrows(); }
  }

  /* ------------------------- 事件绑定 ------------------------- */
  function bindEvents() {
    $$('.admin-nav button[data-admin-section]').forEach(btn => btn.addEventListener('click', () => switchSection(btn.dataset.adminSection)));

    document.addEventListener('click', e => {
      const jump = e.target.closest('[data-admin-jump]');
      if (jump) { switchSection(jump.dataset.adminJump); return; }

      const addBook = e.target.closest('[data-add-book]');
      if (addBook) { bookFormModal(null); return; }

      const edit = e.target.closest('[data-edit-book]');
      if (edit) { bookFormModal(getBookById(edit.dataset.editBook)); return; }

      const del = e.target.closest('[data-delete-book]');
      if (del) { deleteBook(del.dataset.deleteBook); return; }

      const toggle = e.target.closest('[data-user-toggle]');
      if (toggle) { toggleUser(toggle.dataset.userToggle); return; }

      const borrowBtn = e.target.closest('[data-borrow-admin]');
      if (borrowBtn) { handleBorrowAction(borrowBtn.dataset.borrowAdmin, borrowBtn.dataset.id); return; }

      const bookPageBtn = e.target.closest('[data-admin-book-page]');
      if (bookPageBtn) {
        const page = Number(bookPageBtn.dataset.adminBookPage);
        if (page) { bookPage = page; renderBooks(); }
      }
    });

    $('#adminBookSearch').addEventListener('input', e => { bookSearch = e.target.value; bookPage = 1; renderBooks(); });
    $('#adminCategoryFilter').addEventListener('change', e => { bookCat = e.target.value; bookPage = 1; renderBooks(); });
    $('#adminStockFilter').addEventListener('change', e => { bookStock = e.target.value; bookPage = 1; renderBooks(); });
    $('#adminUserSearch').addEventListener('input', e => { userSearch = e.target.value; renderUsers(); });
    $('#adminUserStatus').addEventListener('change', e => { userStatus = e.target.value; renderUsers(); });

    $$('#adminBorrowTabs button').forEach(btn => btn.addEventListener('click', () => {
      borrowFilter = btn.dataset.adminBorrowFilter;
      renderBorrows();
    }));

    $('#importBooks').addEventListener('click', importBooks);
    $('#exportBooks').addEventListener('click', () => {
      const rows = getBooks().map(b => [b.title, b.author, b.isbn, b.publisher, b.category, b.total, b.available, b.rating, b.location, b.callNo]);
      downloadCSV(`馆藏清单_${today()}.csv`, ['书名', '作者', 'ISBN', '出版社', '分类', '馆藏复本', '可借复本', '评分', '馆藏位置', '索书号'], rows);
      addLog('数据导出', '馆藏清单', `导出 ${rows.length} 条馆藏记录`);
      Lib.toast('导出成功', '馆藏清单已生成 CSV 文件。', 'success');
    });
    $('#exportUsers').addEventListener('click', () => {
      const rows = getUsers().filter(u => u.role === 'student').map(u => [u.name, u.studentId, u.college, u.major, u.phone, u.status === 'active' ? '正常' : '禁用', u.createdAt]);
      downloadCSV(`读者名单_${today()}.csv`, ['姓名', '学号', '学院', '专业', '手机号', '状态', '加入时间'], rows);
      addLog('数据导出', '读者名单', `导出 ${rows.length} 位读者`);
      Lib.toast('导出成功', '读者名单已生成 CSV 文件。', 'success');
    });
    $('#exportOverview').addEventListener('click', () => {
      const books = getBooks();
      const rows = [
        ['馆藏复本总量', books.reduce((s, b) => s + Number(b.total || 0), 0)],
        ['馆藏书目种数', books.length],
        ['注册读者', getUsers().filter(u => u.role === 'student').length],
        ['本月借阅', getBorrows().filter(b => String(b.borrowedAt).startsWith(today().slice(0, 7))).length],
        ['待审核申请', getBorrows().filter(b => b.status === 'pending').length]
      ];
      downloadCSV(`图书馆运营报表_${today()}.csv`, ['指标', '数值'], rows);
      addLog('数据导出', '运营报表', '导出核心指标汇总');
      Lib.toast('报表已导出', '运营核心指标已生成 CSV 文件。', 'success');
    });

    $('#borrowRemindAll').addEventListener('click', () => {
      const list = getBorrows().filter(b => b.status === 'borrowed' && !b.returnedAt && Lib.daysBetween(new Date(), b.dueAt) <= 3);
      if (!list.length) { Lib.toast('暂无需要提醒的记录', '目前没有逾期或 3 天内到期的借阅。', 'info'); return; }
      addLog('批量催还', `${list.length} 条借阅记录`, '批量发送到期 / 逾期提醒');
      Lib.toast('提醒已发送', `已向 ${list.length} 位读者发送到期提醒。`, 'success');
    });

    $('#refreshModelBtn').addEventListener('click', () => {
      const btn = $('#refreshModelBtn');
      if (btn.disabled) return;
      btn.disabled = true;
      btn.innerHTML = '<span class="skeleton" style="width:13px;height:13px;border-radius:50%;background:#b9c6df"></span> 正在计算…';
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = `${icon('refresh', 14)} 重新计算推荐`;
        addLog('推荐配置', '推荐模型', '手动触发全量推荐计算，覆盖 30 种书目');
        Lib.toast('推荐已更新', '已为全部活跃读者重新生成推荐结果。', 'success');
        drawRecommendCharts();
      }, 1100);
    });
    $('#applyInsight').addEventListener('click', () => {
      Lib.toast('已应用推荐策略', '首页将增加「计算机 × 科普」跨分类推荐位。', 'success');
      addLog('推荐配置', '首页推荐位', '新增跨分类推荐策略');
    });
    $('#exportRecommend').addEventListener('click', () => {
      downloadCSV(`推荐分析_${today()}.csv`, ['指标', '数值'], [['推荐曝光', '18,420'], ['详情点击', '5,264'], ['收藏', '2,113'], ['借阅', '846'], ['整体转化率', '4.6%']]);
      Lib.toast('分析已导出', '推荐分析摘要已生成 CSV 文件。', 'success');
    });
    $('#exportRecommendBooks').addEventListener('click', () => {
      const rows = getBooks().slice().sort((a, b) => b.heat - a.heat).slice(0, 8).map((b, i) => [i + 1, b.title, b.author, b.category, b.heat, b.rating]);
      downloadCSV(`推荐图书表现_${today()}.csv`, ['排名', '书名', '作者', '分类', '借阅热度', '评分'], rows);
      Lib.toast('数据已导出', '推荐图书表现已生成 CSV 文件。', 'success');
    });

    $('#clearLogs').addEventListener('click', () => {
      Lib.confirmDialog('清空操作日志？', '清空后无法恢复，仅会清除操作记录，不影响馆藏、读者与借阅数据。', () => {
        Lib.write(LOG_KEY, []);
        renderLogs();
        Lib.toast('日志已清空', '新的操作记录仍会持续生成。', 'info');
      }, '确认清空');
    });

    $('#adminMobileToggle').addEventListener('click', () => {
      $('#adminSidebar').classList.toggle('is-open');
    });
    document.addEventListener('click', e => {
      if (window.innerWidth > 860) return;
      if (!e.target.closest('#adminSidebar') && !e.target.closest('#adminMobileToggle')) {
        $('#adminSidebar').classList.remove('is-open');
      }
    });

    $('#adminLogout').addEventListener('click', () => {
      Lib.confirmDialog('退出管理后台？', '退出后需要重新使用管理员账号登录。', () => {
        Lib.logout();
        location.href = 'index.html';
      }, '退出登录');
    });

    $('#adminNoticeBtn').addEventListener('click', () => {
      Lib.openModal('待处理通知', `
        <div style="display:flex;flex-direction:column;gap:10px">
          <div style="padding:12px;border:1px solid var(--line);border-radius:9px"><div style="display:flex;gap:8px"><span class="tag tag-amber" style="height:fit-content">待审核</span><div><strong style="font-size:11px">2 条借阅申请等待处理</strong><p style="font-size:9px;color:var(--muted);margin-top:3px">陈屿《三体》、许南星《百年孤独》</p></div></div></div>
          <div style="padding:12px;border:1px solid var(--line);border-radius:9px"><div style="display:flex;gap:8px"><span class="tag tag-red" style="height:fit-content">逾期</span><div><strong style="font-size:11px">1 位读者图书已逾期</strong><p style="font-size:9px;color:var(--muted);margin-top:3px">林小满《考研数学复习全书》已逾期 3 天</p></div></div></div>
          <div style="padding:12px;border:1px solid var(--line);border-radius:9px"><div style="display:flex;gap:8px"><span class="tag tag-blue" style="height:fit-content">系统</span><div><strong style="font-size:11px">推荐模型每日计算完成</strong><p style="font-size:9px;color:var(--muted);margin-top:3px">97.4% 活跃读者已生成今日推荐</p></div></div></div>
        </div>`, { footer: '<button class="btn btn-primary" type="button" data-modal-close>我知道了</button>' });
    });
    $('#adminHelpBtn').addEventListener('click', () => { location.href = 'help.html'; });

    $('#adminTopSearchForm').addEventListener('submit', e => {
      e.preventDefault();
      const q = $('#adminTopSearch').value.trim();
      if (!q) { Lib.toast('请输入搜索内容', '可以搜索书名、作者、ISBN 或读者。', 'info'); return; }
      switchSection('books');
      bookSearch = q;
      bookPage = 1;
      $('#adminBookSearch').value = q;
      renderBooks();
      Lib.toast('已定位到图书管理', `正在馆藏中查找「${q}」。`, 'info');
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (currentSection === 'overview') drawOverviewCharts();
        if (currentSection === 'recommend') drawRecommendCharts();
      }, 160);
    });

    window.addEventListener('hashchange', () => {
      const hash = location.hash.replace('#', '');
      if (VALID_SECTIONS.includes(hash)) switchSection(hash, { updateHash: false, noScroll: true });
    });
  }

  /* ------------------------- 启动 ------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    admin = Lib.requireAuth('admin');
    if (!admin) return;
    seedLogs();
    const h = new Date().getHours();
    const greet = h < 6 ? '夜深了' : h < 11 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : '晚上好';
    $('#adminGreeting').textContent = `${greet}，${admin.name.slice(0, 1)}老师`;
    const date = new Date();
    const week = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()];
    $('#adminDate').textContent = `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日 星期${week} · 馆藏与借阅数据每 10 分钟同步一次`;
    $('#adminCategoryFilter').innerHTML = '<option value="">全部分类</option>' + Lib.getCategories().map(c => `<option value="${c.key}">${c.key}</option>`).join('');

    renderAll();
    bindEvents();

    const hash = location.hash.replace('#', '');
    switchSection(VALID_SECTIONS.includes(hash) ? hash : 'overview', { updateHash: !!hash, noScroll: true });
    setTimeout(() => { drawOverviewCharts(); drawRecommendCharts(); }, 120);
  });
})();
