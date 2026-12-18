/* =========================================================
   书香云图 · 公共脚本
   登录态 / 本地数据 / 导航 / 图书卡片 / 推荐算法 / 行为埋点
   ========================================================= */
(function () {
  'use strict';

  const KEY = {
    books: 'sgu_lib_books_v1',
    users: 'sgu_lib_users_v1',
    session: 'sgu_lib_session',
    remember: 'sgu_lib_remember',
    borrows: 'sgu_lib_borrows_v1',
    favorites: 'sgu_lib_favorites_v1',
    browse: 'sgu_lib_browse_v1',
    reviews: 'sgu_lib_reviews_v1',
    prefs: 'sgu_lib_prefs_v1',
    settings: 'sgu_lib_settings_v1'
  };
  const VERSION = '1.0';
  const CATEGORY_META = {};
  (LIB_DATA.categories || []).forEach(c => { CATEGORY_META[c.key] = c; });

  /* ------------------------- 图标 ------------------------- */
  const ICONS = {
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    library: '<path d="m3 21 18 0"/><path d="M5 21V8l7-4 7 4v13"/><path d="M9 21v-5h6v5"/><path d="M9 11h.01M15 11h.01"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    sparkles: '<path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5Z"/><path d="M5 16.5 4 19l-2.5 1L4 21l1 2.5L6 21l2.5-1L6 19Z"/><path d="M19 15.5 18 18l-2.5 1L18 20l1 2.5L20 20l2.5-1L20 18Z"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    arrowUpRight: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 14 0v1"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="m3 3 18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.1"/><path d="M6.6 6.6A17.6 17.6 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 4.1-.9"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    idCard: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c.7-1.3 1.7-2 3-2s2.3.7 3 2"/><path d="M14 10h5M14 14h5"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    graduation: '<path d="m22 9-10-5L2 9l10 5 10-5Z"/><path d="M6 11.5V17c3 2 9 2 12 0v-5.5"/><path d="M22 9v6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8Z"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    bookmark: '<path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
    barChart: '<path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="1"/><rect x="12" y="6" width="3" height="11" rx="1"/><rect x="17" y="13" width="3" height="4" rx="1"/>',
    trendingUp: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    trendingDown: '<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
    code: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>',
    feather: '<path d="M20.2 3.8a5.5 5.5 0 0 0-7.8 0L4 12.2V20h7.8l8.4-8.4a5.5 5.5 0 0 0 0-7.8Z"/><path d="M16 8 3 21M17.5 15H9"/>',
    landmark: '<path d="M3 22h18M6 18V11M10 18V11M14 18V11M18 18V11"/><path d="m12 2 9 6H3Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.5a4.5 4.5 0 0 0 4.5-4.5A10 10 0 0 0 12 2Z"/>',
    planet: '<circle cx="12" cy="12" r="7"/><path d="M5 8c-2 .6-3 1.6-2.6 2.7C3 12.8 8 15 14 14.7s9-3 8.6-4.3c-.2-1-2-1.6-5-1.9"/>',
    message: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-4-.9L3 21l2-4.5A8.4 8.4 0 1 1 21 11.5Z"/>',
    thumbsUp: '<path d="M7 10v12"/><path d="M15 5.9 14 10h5.8a2 2 0 0 1 2 2.3l-1.4 8a2 2 0 0 1-2 1.7H7V10l4-7a2.4 2.4 0 0 1 4 2.9Z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.7 6.8-3.4M8.6 13.3l6.8 3.4"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="m8.4 13.3-1.9 8 5.5-3 5.5 3-1.9-8"/>',
    flame: '<path d="M12 22c4.4 0 8-3.6 8-8 0-4-2.5-7.5-8-12 0 4-2 6-2 6-1-2-3-3.5-3-3.5C6 7 4 10 4 14c0 4.4 3.6 8 8 8Z"/><path d="M12 18c1.7 0 3-1.3 3-3 0-1.5-1-2.8-3-4.5 0 1.5-.8 2.2-.8 2.2-.4-.7-1.2-1.3-1.2-1.3-.7 1-1 2.2-1 3.6 0 1.7 1.3 3 3 3Z"/>'
  };

  function icon(name, size) {
    const body = ICONS[name] || ICONS.info;
    return `<svg width="${size || 18}" height="${size || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  /* ------------------------- 工具 ------------------------- */
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const escapeHTML = str => String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const formatNum = n => {
    n = Number(n) || 0;
    if (n >= 10000) return (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + '万';
    if (n >= 1000) return n.toLocaleString('zh-CN');
    return String(n);
  };
  const pad = n => String(n).padStart(2, '0');
  function toISODate(d) {
    const date = d instanceof Date ? d : new Date(d);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  function toISODateTime(d) {
    const date = d instanceof Date ? d : new Date(d);
    return `${toISODate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
  }
  function parseDate(str) {
    if (str instanceof Date) {
      return new Date(str.getFullYear(), str.getMonth(), str.getDate());
    }
    if (!str) return new Date();
    const text = String(str).slice(0, 10);
    const m = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const fallback = new Date(str);
    return isNaN(fallback.getTime()) ? new Date() : fallback;
  }
  function addDays(date, days) {
    const d = date instanceof Date ? new Date(date) : parseDate(date);
    d.setDate(d.getDate() + days);
    return d;
  }
  function daysBetween(a, b) {
    const start = parseDate(a).getTime();
    const end = parseDate(b).getTime();
    return Math.round((end - start) / 86400000);
  }
  function formatDate(str, style) {
    if (!str) return '—';
    const d = parseDate(str);
    if (style === 'cn') return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
    if (style === 'md') return `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    if (style === 'time') {
      const raw = new Date(str);
      return `${toISODate(raw)} ${pad(raw.getHours())}:${pad(raw.getMinutes())}`;
    }
    return toISODate(d);
  }
  function timeAgo(str) {
    const t = new Date(str).getTime();
    if (isNaN(t)) return '';
    const diff = Date.now() - t;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
    if (diff < 86400000 * 7) return Math.floor(diff / 86400000) + ' 天前';
    return formatDate(str, 'md');
  }
  const uid = prefix => (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ------------------------- 存储 ------------------------- */
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      toast('存储空间不足', '浏览器本地存储写入失败，请清理后重试。', 'error');
      return false;
    }
  }
  function seedStore() {
    if (!read(KEY.books, null)) write(KEY.books, clone(LIB_DATA.books));
    if (!read(KEY.users, null)) write(KEY.users, clone(defaultUsers()));
    if (!read(KEY.reviews, null)) write(KEY.reviews, clone(LIB_DATA.seedReviews));
    if (!read(KEY.favorites, null)) write(KEY.favorites, [
      { bookId: 'b002', time: toISODateTime(addDays(new Date(), -12)), userId: 'u2024001' },
      { bookId: 'b008', time: toISODateTime(addDays(new Date(), -9)), userId: 'u2024001' },
      { bookId: 'b021', time: toISODateTime(addDays(new Date(), -5)), userId: 'u2024001' },
      { bookId: 'b027', time: toISODateTime(addDays(new Date(), -2)), userId: 'u2024001' }
    ]);
    if (!read(KEY.prefs, null)) write(KEY.prefs, { u2024001: ['计算机', '文学', '科普'] });
    if (!read(KEY.settings, null)) write(KEY.settings, { personalized: true, emailNotice: true, borrowNotice: true });
    if (!read(KEY.borrows, null)) write(KEY.borrows, seedBorrows());
    if (!read(KEY.browse, null)) write(KEY.browse, seedBrowse());
  }
  function defaultUsers() {
    return [
      { id: 'u2024001', studentId: '2024001', name: '林知夏', college: '计算机学院', major: '软件工程', phone: '13812346621', password: '123456', role: 'student', status: 'active', grade: '2024 级', createdAt: toISODate(addDays(new Date(), -400)) },
      { id: 'u2024002', studentId: '2024002', name: '陈屿', college: '文学院', major: '汉语言文学', phone: '13945673082', password: '123456', role: 'student', status: 'active', grade: '2024 级', createdAt: toISODate(addDays(new Date(), -390)) },
      { id: 'u2023008', studentId: '2023008', name: '周予安', college: '计算机学院', major: '计算机科学与技术', phone: '13678907719', password: '123456', role: 'student', status: 'active', grade: '2023 级', createdAt: toISODate(addDays(new Date(), -760)) },
      { id: 'u2023021', studentId: '2023021', name: '林小满', college: '艺术设计学院', major: '视觉传达设计', phone: '13711222045', password: '123456', role: 'student', status: 'active', grade: '2023 级', createdAt: toISODate(addDays(new Date(), -720)) },
      { id: 'u2023033', studentId: '2023033', name: '江临', college: '物理与电子学院', major: '应用物理学', phone: '13588998890', password: '123456', role: 'student', status: 'active', grade: '2023 级', createdAt: toISODate(addDays(new Date(), -700)) },
      { id: 'u2024019', studentId: '2024019', name: '许南星', college: '经济管理学院', major: '工商管理', phone: '18866771123', password: '123456', role: 'student', status: 'active', grade: '2024 级', createdAt: toISODate(addDays(new Date(), -320)) },
      { id: 'u2022056', studentId: '2022056', name: '顾清和', college: '历史文化学院', major: '历史学', phone: '15943014301', password: '123456', role: 'student', status: 'disabled', grade: '2022 级', createdAt: toISODate(addDays(new Date(), -1100)) },
      { id: 'uadmin', studentId: 'admin', name: '王明远', college: '图书馆', major: '读者服务部', phone: '0754-8650****', password: 'admin123', role: 'admin', status: 'active', grade: '', createdAt: '2020-09-01' }
    ];
  }
  function seedBorrows() {
    const now = new Date();
    return [
      { id: 'br001', userId: 'u2024001', bookId: 'b001', borrowedAt: toISODate(addDays(now, -21)), dueAt: toISODate(addDays(now, 9)), returnedAt: '', status: 'borrowed', renewCount: 0 },
      { id: 'br002', userId: 'u2024001', bookId: 'b011', borrowedAt: toISODate(addDays(now, -38)), dueAt: toISODate(addDays(now, -8)), returnedAt: '', status: 'borrowed', renewCount: 1 },
      { id: 'br003', userId: 'u2024001', bookId: 'b017', borrowedAt: toISODate(addDays(now, -70)), dueAt: toISODate(addDays(now, -40)), returnedAt: toISODate(addDays(now, -48)), status: 'returned', renewCount: 0 },
      { id: 'br004', userId: 'u2024001', bookId: 'b004', borrowedAt: toISODate(addDays(now, -160)), dueAt: toISODate(addDays(now, -130)), returnedAt: toISODate(addDays(now, -135)), status: 'returned', renewCount: 0 },
      { id: 'br005', userId: 'u2024002', bookId: 'b025', borrowedAt: toISODate(now), dueAt: toISODate(addDays(now, 30)), returnedAt: '', status: 'pending', renewCount: 0 },
      { id: 'br006', userId: 'u2024019', bookId: 'b009', borrowedAt: toISODate(now), dueAt: toISODate(addDays(now, 30)), returnedAt: '', status: 'pending', renewCount: 0 },
      { id: 'br007', userId: 'u2023008', bookId: 'b002', borrowedAt: toISODate(addDays(now, -12)), dueAt: toISODate(addDays(now, 18)), returnedAt: '', status: 'borrowed', renewCount: 0 },
      { id: 'br008', userId: 'u2023021', bookId: 'b014', borrowedAt: toISODate(addDays(now, -33)), dueAt: toISODate(addDays(now, -3)), returnedAt: '', status: 'borrowed', renewCount: 0 }
    ];
  }
  function seedBrowse() {
    const now = new Date();
    return [
      { bookId: 'b001', time: toISODateTime(addDays(now, -1)), userId: 'u2024001' },
      { bookId: 'b003', time: toISODateTime(addDays(now, -2)), userId: 'u2024001' },
      { bookId: 'b011', time: toISODateTime(addDays(now, -3)), userId: 'u2024001' },
      { bookId: 'b024', time: toISODateTime(addDays(now, -4)), userId: 'u2024001' },
      { bookId: 'b007', time: toISODateTime(addDays(now, -5)), userId: 'u2024001' },
      { bookId: 'b027', time: toISODateTime(addDays(now, -6)), userId: 'u2024001' },
      { bookId: 'b002', time: toISODateTime(addDays(now, -7)), userId: 'u2024001' },
      { bookId: 'b012', time: toISODateTime(addDays(now, -9)), userId: 'u2024001' },
      { bookId: 'b014', time: toISODateTime(addDays(now, -11)), userId: 'u2024001' },
      { bookId: 'b021', time: toISODateTime(addDays(now, -13)), userId: 'u2024001' }
    ];
  }

  /* ------------------------- 用户与登录态 ------------------------- */
  function getUsers() { return read(KEY.users, clone(defaultUsers())); }
  function saveUsers(users) { return write(KEY.users, users); }
  function getCurrentUser() {
    try {
      const session = JSON.parse(sessionStorage.getItem(KEY.session) || 'null');
      if (session && session.id) return session;
    } catch (e) { /* ignore */ }
    const remembered = read(KEY.remember, null);
    return remembered && remembered.id ? remembered : null;
  }
  function saveSession(user, remember) {
    try { sessionStorage.setItem(KEY.session, JSON.stringify(user)); } catch (e) { /* ignore */ }
    if (remember) write(KEY.remember, user);
    else { try { localStorage.removeItem(KEY.remember); } catch (e) { /* ignore */ } }
  }
  function login(account, password, remember) {
    const users = getUsers();
    const user = users.find(u => String(u.studentId).toLowerCase() === String(account).trim().toLowerCase());
    if (!user) return { ok: false, message: '账号不存在，请检查学号 / 工号' };
    if (user.password !== password) return { ok: false, message: '密码不正确，请重新输入' };
    if (user.status === 'disabled') return { ok: false, message: '该账号已被管理员禁用，请联系图书馆' };
    const safe = { id: user.id, studentId: user.studentId, name: user.name, college: user.college, major: user.major, phone: user.phone, role: user.role, grade: user.grade, avatar: user.avatar || '' };
    saveSession(safe, !!remember);
    return { ok: true, user: safe };
  }
  function register(data) {
    const users = getUsers();
    if (users.some(u => String(u.studentId) === String(data.studentId))) {
      return { ok: false, message: '该学号已注册，可直接登录' };
    }
    const user = {
      id: uid('u'), studentId: String(data.studentId), name: data.name, college: data.college,
      major: data.major || '未填写', phone: data.phone, password: data.password,
      role: 'student', status: 'active', grade: data.grade || '2024 级', createdAt: toISODate(new Date())
    };
    users.push(user);
    saveUsers(users);
    const safe = { id: user.id, studentId: user.studentId, name: user.name, college: user.college, major: user.major, phone: user.phone, role: user.role, grade: user.grade, avatar: '' };
    saveSession(safe, true);
    return { ok: true, user: safe };
  }
  function logout() {
    try { sessionStorage.removeItem(KEY.session); } catch (e) { /* ignore */ }
    try { localStorage.removeItem(KEY.remember); } catch (e) { /* ignore */ }
  }
  function updateCurrentUser(patch) {
    const current = getCurrentUser();
    if (!current) return null;
    const next = Object.assign({}, current, patch);
    const users = getUsers();
    const idx = users.findIndex(u => u.id === current.id);
    if (idx > -1) {
      users[idx] = Object.assign({}, users[idx], patch);
      saveUsers(users);
    }
    saveSession(next, !!read(KEY.remember, null));
    return next;
  }
  function requireAuth(role) {
    const user = getCurrentUser();
    if (!user) {
      toast('请先登录', '登录后即可继续使用该功能。', 'info');
      const redirect = encodeURIComponent(location.pathname.split('/').pop() + location.search + location.hash);
      setTimeout(() => { location.href = 'login.html?redirect=' + redirect; }, 700);
      return null;
    }
    if (role && user.role !== role) {
      toast('没有访问权限', '当前账号无权访问该页面，已返回首页。', 'error');
      setTimeout(() => { location.href = 'index.html'; }, 900);
      return null;
    }
    return user;
  }

  function initials(name) {
    if (!name) return '书';
    const cleaned = String(name).trim();
    if (/^[a-zA-Z]/.test(cleaned)) {
      return cleaned.split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
    }
    return cleaned.slice(-2);
  }
  function avatarMarkup(user, cls) {
    if (!user) return `<span class="avatar ${cls || ''}">书</span>`;
    if (user.avatar && /^(data:|https?:|images\/)/.test(user.avatar)) {
      return `<img class="avatar avatar-photo ${cls || ''}" src="${escapeHTML(user.avatar)}" alt="${escapeHTML(user.name)}的头像">`;
    }
    const palettes = [
      ['#3157d5', '#6f8be6'], ['#a34f72', '#c9829e'], ['#2f7d61', '#66a78e'],
      ['#b4762a', '#d4a15e'], ['#5e55a5', '#8b82ce'], ['#236b78', '#56a4af']
    ];
    const seed = String(user.id || user.name || 'x').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const p = palettes[seed % palettes.length];
    return `<span class="avatar ${cls || ''}" style="background:linear-gradient(145deg,${p[0]},${p[1]})">${escapeHTML(initials(user.name))}</span>`;
  }

  /* ------------------------- 数据访问 ------------------------- */
  const getBooks = () => read(KEY.books, clone(LIB_DATA.books));
  const saveBooks = books => write(KEY.books, books);
  const getBookById = id => getBooks().find(b => b.id === id);
  const getCategories = () => LIB_DATA.categories;
  const getNotices = () => LIB_DATA.notices;
  const getBorrows = () => read(KEY.borrows, []);
  const saveBorrows = list => write(KEY.borrows, list);
  const getCurrentId = () => (getCurrentUser() || {}).id;
  const getFavoritesRaw = () => {
    const uidNow = getCurrentId();
    if (!uidNow) return [];
    return read(KEY.favorites, []).filter(f => typeof f === 'object' && f.userId === uidNow);
  };
  const getFavoriteIds = () => getFavoritesRaw().map(f => typeof f === 'string' ? f : f.bookId);
  const isFavorite = id => getFavoriteIds().includes(id);
  const getBrowseRaw = () => {
    const uidNow = getCurrentId();
    if (!uidNow) return [];
    return read(KEY.browse, []).filter(x => x.userId === uidNow);
  };
  const getReviewsRaw = () => read(KEY.reviews, []);
  const getPrefs = () => {
    const map = read(KEY.prefs, {});
    if (Array.isArray(map)) return map;
    return map[getCurrentId()] || [];
  };
  const savePrefs = prefs => {
    const map = read(KEY.prefs, {});
    const next = Array.isArray(map) ? {} : Object.assign({}, map);
    next[getCurrentId()] = prefs;
    return write(KEY.prefs, next);
  };
  const getSettings = () => read(KEY.settings, { personalized: true, emailNotice: true, borrowNotice: true });
  const saveSettings = s => write(KEY.settings, s);

  function toggleFavorite(bookId) {
    const user = getCurrentUser();
    if (!user) { openLoginPrompt('收藏这本书', '登录后即可收藏图书，系统会结合你的收藏生成更准确的推荐。'); return { ok: false, auth: false }; }
    const all = read(KEY.favorites, []);
    const mine = all.filter(f => f.userId === user.id);
    const others = all.filter(f => f.userId !== user.id);
    const list = mine.filter(f => f.bookId !== bookId);
    let added = false;
    if (list.length === mine.length) {
      list.unshift({ bookId, time: toISODateTime(new Date()), userId: user.id });
      added = true;
    }
    write(KEY.favorites, others.concat(list));
    document.querySelectorAll(`[data-fav="${bookId}"]`).forEach(btn => {
      btn.classList.toggle('is-active', added);
      btn.setAttribute('aria-pressed', String(added));
      const label = btn.querySelector('span');
      if (label) label.textContent = added ? '已收藏' : '收藏';
      if (btn.dataset.labelOnly !== undefined) btn.title = added ? '取消收藏' : '收藏';
    });
    toast(added ? '已加入收藏' : '已取消收藏', added ? '可在「个人中心 - 我的收藏」中查看。' : '这本书已从收藏夹移除。', added ? 'success' : 'info');
    return { ok: true, added };
  }

  function addBrowse(bookId) {
    const user = getCurrentUser();
    if (!user) return;
    const all = read(KEY.browse, []);
    const others = all.filter(x => !(x.userId === user.id && x.bookId === bookId));
    const mineCount = all.filter(x => x.userId === user.id).length;
    others.unshift({ bookId, time: toISODateTime(new Date()), userId: user.id });
    // 每位读者最多保留 80 条，避免本地存储无限增长
    const trimmed = [];
    let count = 0;
    for (const item of others) {
      if (item.userId === user.id) {
        if (count >= 80) continue;
        count++;
      }
      trimmed.push(item);
    }
    write(KEY.browse, trimmed);
  }

  function getActiveBorrow(bookId) {
    const user = getCurrentUser();
    if (!user) return null;
    return getBorrows().find(b => b.userId === user.id && b.bookId === bookId && !b.returnedAt && (b.status === 'borrowed' || b.status === 'pending'));
  }

  function borrowBook(bookId) {
    const user = getCurrentUser();
    if (!user) { openLoginPrompt('借阅这本书', '登录后即可在线借阅，借阅记录会用于生成个性化推荐。'); return { ok: false, auth: false }; }
    const books = getBooks();
    const book = books.find(b => b.id === bookId);
    if (!book) return { ok: false, message: '图书不存在' };
    if (book.available <= 0) return { ok: false, message: '当前馆藏已全部借出，请稍后再试' };
    if (getActiveBorrow(bookId)) return { ok: false, message: '你已借阅或预约了这本书' };
    book.available -= 1;
    saveBooks(books);
    const borrow = {
      id: uid('br'), userId: user.id, bookId, borrowedAt: toISODate(new Date()),
      dueAt: toISODate(addDays(new Date(), 30)), returnedAt: '', status: 'borrowed', renewCount: 0
    };
    const list = getBorrows();
    list.unshift(borrow);
    saveBorrows(list);
    return { ok: true, borrow, dueAt: borrow.dueAt };
  }

  function renewBorrow(borrowId) {
    const list = getBorrows();
    const rec = list.find(b => b.id === borrowId);
    if (!rec) return { ok: false, message: '借阅记录不存在' };
    if (rec.renewCount >= 2) return { ok: false, message: '每本图书最多续借 2 次' };
    rec.dueAt = toISODate(addDays(rec.dueAt, 30));
    rec.renewCount = (rec.renewCount || 0) + 1;
    saveBorrows(list);
    return { ok: true, dueAt: rec.dueAt, renewCount: rec.renewCount };
  }

  function returnBook(borrowId) {
    const list = getBorrows();
    const rec = list.find(b => b.id === borrowId);
    if (!rec) return { ok: false, message: '借阅记录不存在' };
    rec.returnedAt = toISODate(new Date());
    rec.status = 'returned';
    saveBorrows(list);
    const books = getBooks();
    const book = books.find(b => b.id === rec.bookId);
    if (book && book.available < book.total) book.available += 1;
    saveBooks(books);
    return { ok: true };
  }

  function getReviews(bookId) {
    const all = getReviewsRaw().filter(r => r.bookId === bookId);
    return all.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function addReview(bookId, rating, content) {
    const user = getCurrentUser();
    if (!user) { openLoginPrompt('写下书评', '登录后即可评分并发表书评。'); return { ok: false, auth: false }; }
    rating = Math.max(1, Math.min(5, Number(rating) || 5));
    if (!content || content.trim().length < 5) return { ok: false, message: '书评至少需要 5 个字' };
    const all = getReviewsRaw();
    const existing = all.find(r => r.bookId === bookId && r.userId === user.studentId);
    if (existing) {
      existing.rating = rating;
      existing.content = content.trim();
      existing.date = toISODate(new Date());
      existing.edited = true;
    } else {
      all.unshift({
        id: uid('r'), bookId, user: user.name, userId: user.studentId,
        rating, content: content.trim(), date: toISODate(new Date()), likes: 0, verified: true
      });
    }
    write(KEY.reviews, all);
    const books = getBooks();
    const book = books.find(b => b.id === bookId);
    if (book && !existing) {
      const count = Number(book.ratingCount) || 0;
      const oldTotal = Number(book.rating) * count;
      book.rating = Math.round(((oldTotal + rating) / (count + 1)) * 10) / 10;
      book.ratingCount = count + 1;
      saveBooks(books);
    }
    return { ok: true };
  }

  function getBorrowState(rec) {
    if (!rec) return { key: 'unknown', label: '未知', tone: 'gray' };
    if (rec.status === 'returned' || rec.returnedAt) return { key: 'returned', label: '已归还', tone: 'gray' };
    if (rec.status === 'rejected') return { key: 'rejected', label: '申请未通过', tone: 'gray' };
    if (rec.status === 'pending') return { key: 'pending', label: '待审核', tone: 'amber' };
    const left = daysBetween(new Date(), rec.dueAt);
    if (left < 0) return { key: 'overdue', label: `逾期 ${Math.abs(left)} 天`, tone: 'red', left };
    if (left <= 7) return { key: 'soon', label: `还剩 ${left} 天`, tone: 'amber', left };
    return { key: 'normal', label: `还剩 ${left} 天`, tone: 'green', left };
  }

  /* ------------------------- 推荐算法（前端演示） ------------------------- */
  function buildProfile() {
    const user = getCurrentUser();
    const scores = {};
    const tagScores = {};
    const add = (cat, n) => { if (cat) scores[cat] = (scores[cat] || 0) + n; };
    if (!user) return { scores, tagScores, isGuest: true, disabled: false };
    if (getSettings().personalized === false) return { scores, tagScores, isGuest: true, disabled: true };
    getPrefs().forEach(c => add(c, 5));
    getFavoriteIds().forEach(id => {
      const b = getBookById(id); if (!b) return;
      add(b.category, 2.5);
      (b.tags || []).forEach(t => { tagScores[t] = (tagScores[t] || 0) + 1.6; });
    });
    getBorrows().filter(b => b.userId === user.id).forEach(r => {
      const b = getBookById(r.bookId); if (!b) return;
      add(b.category, r.status === 'returned' ? 1.4 : 3.2);
      (b.tags || []).forEach(t => { tagScores[t] = (tagScores[t] || 0) + 1.3; });
    });
    getBrowseRaw().slice(0, 25).forEach((r, i) => {
      const b = getBookById(r.bookId); if (!b) return;
      add(b.category, Math.max(.4, 1.8 - i * .05));
      (b.tags || []).forEach(t => { tagScores[t] = (tagScores[t] || 0) + .45; });
    });
    getReviewsRaw().filter(r => r.userId === user.studentId).forEach(r => {
      const b = getBookById(r.bookId); if (!b) return;
      add(b.category, 2.1);
    });
    return { scores, tagScores, isGuest: false, disabled: false };
  }

  function getRecommendations(limit, opts) {
    opts = opts || {};
    const books = getBooks();
    const profile = buildProfile();
    const exclude = new Set(opts.exclude || []);
    const borrowed = new Set(getBorrows().filter(b => b.status !== 'returned' && b.userId === (getCurrentUser() || {}).id).map(b => b.bookId));
    const prefCats = getPrefs();
    const catEntries = Object.entries(profile.scores || {}).sort((a, b) => b[1] - a[1]);

    let list = books.filter(b => !exclude.has(b.id));
    list = list.map(b => {
      let score = Number(b.rating) * 2.2 + Number(b.heat) / 120;
      (b.tags || []).forEach(t => { score += (profile.tagScores[t] || 0) * 2.4; });
      if (profile.scores[b.category]) score += profile.scores[b.category] * 4.2;
      if (prefCats.includes(b.category)) score += 6;
      if (borrowed.has(b.id)) score -= 4;
      if (b.available <= 0) score -= 1.2;
      // 轻微的稳定扰动，避免总是同样的顺序
      score += ((b.id.charCodeAt(3) || 0) % 7) * .15;
      return { book: b, score };
    }).sort((a, b) => b.score - a.score);

    const reasons = (b) => {
      if (profile.isGuest) return '全馆高口碑精选';
      if (!Object.keys(profile.scores || {}).length) return '新读者热门精选';
      const cat = profile.scores[b.category] ? b.category : (catEntries[0] ? catEntries[0][0] : '');
      if (cat && profile.scores[cat] >= 6) return `你常读「${cat}」类图书`;
      const fav = getFavoriteIds().map(getBookById).find(f => f && (f.tags || []).some(t => (b.tags || []).includes(t)));
      if (fav) return `与你收藏的《${fav.title}》相似`;
      if (profile.tagScores) {
        const tag = (b.tags || []).find(t => profile.tagScores[t] > 1.2);
        if (tag) return `匹配你的兴趣标签「${tag}」`;
      }
      if (Number(b.heat) >= 900) return '与你相似的同学都在借';
      return '同专业同学借阅较多';
    };

    // 多样性重排：同一分类最多连续推荐 2 本，避免首页被单一学科占满
    const limitCount = limit || 8;
    const diversified = [];
    const catCounter = {};
    list.forEach(item => {
      if (diversified.length >= limitCount) return;
      const cat = item.book.category;
      catCounter[cat] = catCounter[cat] || 0;
      if (catCounter[cat] >= 2) return;
      catCounter[cat] += 1;
      diversified.push(item);
    });
    for (const item of list) {
      if (diversified.length >= limitCount) break;
      if (!diversified.includes(item)) diversified.push(item);
    }

    return diversified.slice(0, limitCount).map((item, i) => ({
      book: item.book,
      match: Math.min(99, Math.round(76 + Math.min(20, item.score / 7) - i * .6)),
      reason: reasons(item.book)
    }));
  }

  function getSimilar(book, limit) {
    if (!book) return [];
    return getBooks()
      .filter(b => b.id !== book.id)
      .map(b => {
        let score = 0;
        if (b.category === book.category) score += 10;
        (b.tags || []).forEach(t => { if ((book.tags || []).includes(t)) score += 3.4; });
        if (b.author === book.author) score += 4;
        score += Number(b.rating) * .4;
        return { book: b, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit || 4)
      .map(x => x.book);
  }

  function getCategoryCounts() {
    const map = {};
    getBooks().forEach(b => { map[b.category] = (map[b.category] || 0) + 1; });
    return map;
  }

  /* ------------------------- 渲染片段 ------------------------- */
  function starsMarkup(rating, cls) {
    const raw = Number(rating) || 0;
    const normalized = raw > 5 ? raw / 2 : raw;
    const full = Math.round(normalized);
    let html = `<span class="stars ${cls || ''}" aria-label="${raw.toFixed(1)} 分">`;
    for (let i = 1; i <= 5; i++) html += `<span class="${i <= full ? '' : 'off'}">${icon('star', 12)}</span>`;
    return html + '</span>';
  }
  function coverMarkup(book, cls) {
    if (book.cover) {
      return `<img ${cls || ''} src="${escapeHTML(book.cover)}" alt="${escapeHTML(book.title)}封面" loading="lazy">`;
    }
    return `<div class="cover-fallback ${cls || ''}"><small>SGU LIBRARY</small><strong>${escapeHTML(book.title)}</strong><small>${escapeHTML(book.category)}</small></div>`;
  }
  function stockLabel(book) {
    if (book.available <= 0) return '<span class="stock out">暂无库存</span>';
    if (book.available <= 2) return `<span class="stock low">仅剩 ${book.available} 本</span>`;
    return `<span class="stock">可借 ${book.available} 本</span>`;
  }
  function bookCard(book, opts) {
    opts = opts || {};
    const favorite = isFavorite(book.id);
    const badge = book.available <= 0
      ? '<span class="cover-badge">暂时借完</span>'
      : book.isNew ? '<span class="cover-badge gold">新书上架</span>'
        : Number(book.rating) >= 9.2 ? '<span class="cover-badge green">高分好评</span>' : '';
    return `<article class="book-card" data-book-card="${book.id}">
      <div class="book-cover-wrap">
        ${badge}
        <button class="cover-fav ${favorite ? 'is-active' : ''}" data-fav="${book.id}" data-label-only aria-label="${favorite ? '取消收藏' : '收藏'}${escapeHTML(book.title)}" aria-pressed="${favorite}" title="${favorite ? '取消收藏' : '收藏'}">${icon('heart', 15)}</button>
        <a href="book-detail.html?id=${book.id}" aria-label="查看《${escapeHTML(book.title)}》详情">${coverMarkup(book)}</a>
        ${opts.match ? `<span class="match-pill">${opts.match}% 匹配</span>` : ''}
      </div>
      <div class="book-info">
        <span class="book-cat">${escapeHTML(book.category)}</span>
        <h3 class="book-title"><a href="book-detail.html?id=${book.id}">${escapeHTML(book.title)}</a></h3>
        <p class="book-author">${escapeHTML(book.author)}</p>
        <div class="book-meta">
          <span class="rating">${icon('star', 12)} ${Number(book.rating).toFixed(1)} <small>(${formatNum(book.ratingCount)})</small></span>
          ${stockLabel(book)}
        </div>
        ${opts.reason ? `<div class="book-reason">${icon('sparkles', 12)} ${escapeHTML(opts.reason)}</div>` : ''}
      </div>
    </article>`;
  }
  function bookRow(book, index) {
    return `<a class="book-row" href="book-detail.html?id=${book.id}">
      <span class="book-row-rank ${index < 3 ? 'top' : ''}">${pad(index + 1)}</span>
      <span class="book-row-cover">${coverMarkup(book)}</span>
      <span class="book-row-body"><strong>${escapeHTML(book.title)}</strong><span>${escapeHTML(book.author)}</span></span>
      <span class="rating">${icon('star', 11)} ${Number(book.rating).toFixed(1)}</span>
    </a>`;
  }

  /* ------------------------- 导航与页脚 ------------------------- */
  function activePage() {
    return document.body.dataset.page || (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  }
  function navLinks(user) {
    const page = activePage();
    const active = key => page === key || (key === 'search' && page === 'book-detail') ? 'is-active' : '';
    if (user && user.role === 'admin') {
      return `
        <a class="${active('index')}" href="index.html">首页</a>
        <a class="${active('search')}" href="search.html">图书检索</a>
        <a class="${active('admin')}" href="admin.html">管理后台</a>
        <a class="${active('help')}" href="help.html">服务指南</a>`;
    }
    return `
      <a class="${active('index')}" href="index.html">首页</a>
      <a class="${active('search')}" href="search.html">图书检索</a>
      <a href="index.html#recommend">智能推荐</a>
      <a class="${active('user-center')}" href="user-center.html#borrows">我的借阅</a>
      <a class="${active('help')}" href="help.html">服务指南</a>`;
  }
  function navHTML(user) {
    const guest = !user;
    return `
    <header class="site-header">
      <div class="container nav-shell">
        <a class="brand" href="index.html" aria-label="书香云图首页">
          <span class="brand-mark">${icon('book', 20)}</span>
          <span class="brand-text"><span class="brand-name">书香云图</span><span class="brand-sub">SMART LIBRARY</span></span>
        </a>
        <nav class="main-nav" aria-label="主导航">${navLinks(user)}</nav>
        <div class="nav-actions">
          <form class="nav-search" data-search-form role="search">
            ${icon('search', 15)}
            <input type="search" name="q" placeholder="搜索书名、作者、ISBN" aria-label="全站搜索">
            <kbd>/</kbd>
          </form>
          <button class="icon-btn nav-notice" type="button" data-notice-open aria-label="通知">${icon('bell', 18)}</button>
          ${guest ? `<a class="btn btn-primary btn-sm nav-login" href="login.html">登录 / 注册</a>` : `
            <div class="nav-user" data-user-menu>
              <button class="user-trigger" type="button" aria-expanded="false" aria-haspopup="true">
                ${avatarMarkup(user)}
                <span class="user-meta"><strong>${escapeHTML(user.name)}</strong><small>${user.role === 'admin' ? '图书馆管理员' : escapeHTML(user.college || '在校学生')}</small></span>
                ${icon('chevronDown', 13)}
              </button>
              <div class="user-menu" role="menu">
                <div class="user-menu-head"><strong>${escapeHTML(user.name)}</strong><span>${escapeHTML(user.studentId)} · ${user.role === 'admin' ? '管理员' : '学生'}</span></div>
                ${user.role === 'admin' ? `
                  <a href="admin.html" role="menuitem">${icon('barChart', 15)} 管理后台</a>
                  <a href="admin.html#books" role="menuitem">${icon('library', 15)} 图书管理</a>
                  <a href="help.html" role="menuitem">${icon('help', 15)} 服务指南</a>
                ` : `
                  <a href="user-center.html" role="menuitem">${icon('user', 15)} 个人中心</a>
                  <a href="user-center.html#borrows" role="menuitem">${icon('clock', 15)} 我的借阅</a>
                  <a href="user-center.html#favorites" role="menuitem">${icon('heart', 15)} 我的收藏</a>
                `}
                <div class="menu-sep"></div>
                <button type="button" class="menu-danger" data-logout role="menuitem">${icon('logout', 15)} 退出登录</button>
              </div>
            </div>`}
          <button class="icon-btn mobile-toggle" type="button" data-mobile-open aria-label="打开菜单">${icon('menu', 21)}</button>
        </div>
      </div>
    </header>
    <div class="mobile-nav" data-mobile-nav>
      <div class="mobile-nav-panel">
        <div class="mobile-nav-head">
          <a class="brand" href="index.html"><span class="brand-mark">${icon('book', 19)}</span><span class="brand-text"><span class="brand-name">书香云图</span><span class="brand-sub">SMART LIBRARY</span></span></a>
          <button class="icon-btn" type="button" data-mobile-close aria-label="关闭菜单">${icon('x', 20)}</button>
        </div>
        <form class="mobile-search" data-search-form role="search">
          <input type="search" name="q" placeholder="搜索书名、作者、ISBN" aria-label="全站搜索">
        </form>
        <nav class="mobile-nav-links" aria-label="移动端导航">
          ${navLinks(user)}
          <a href="user-center.html#favorites">${icon('heart', 17)} 我的收藏</a>
          <a href="user-center.html#preferences">${icon('settings', 17)} 推荐偏好</a>
          <a href="help.html">${icon('help', 17)} 帮助中心</a>
        </nav>
        <div class="mobile-nav-foot">
          ${guest ? `<a class="btn btn-primary btn-block" href="login.html">登录 / 注册</a>` : `
            <div class="user-menu-head" style="border:0;padding:0 0 12px"><strong>${escapeHTML(user.name)}</strong><span>${escapeHTML(user.college || '')} · ${escapeHTML(user.studentId)}</span></div>
            <a class="btn btn-block" href="user-center.html">进入个人中心</a>
            <button class="btn btn-ghost btn-block" type="button" data-logout style="margin-top:6px;color:var(--red)">退出登录</button>`}
        </div>
      </div>
    </div>`;
  }
  function footerHTML() {
    return `<footer class="site-footer">
      <div class="container">
        <div class="footer-main">
          <div class="footer-brand">
            <a class="brand" href="index.html"><span class="brand-mark">${icon('book', 20)}</span><span class="brand-text"><span class="brand-name">书香云图</span><span class="brand-sub">SMART LIBRARY</span></span></a>
            <p>把每一次借阅、停留与收藏，变成下一次恰好的相遇。为高校读者提供更懂你的图书推荐与借阅服务。</p>
            <div class="footer-social"><span>${icon('message', 15)}</span><span>${icon('mail', 15)}</span><span>${icon('compass', 15)}</span></div>
          </div>
          <div class="footer-col"><h4>发现</h4><a href="search.html">图书检索</a><a href="index.html#recommend">个性化推荐</a><a href="index.html#hot">借阅榜单</a><a href="index.html#new">新书上架</a></div>
          <div class="footer-col"><h4>服务</h4><a href="user-center.html#borrows">我的借阅</a><a href="user-center.html#favorites">我的收藏</a><a href="help.html#rules">借阅须知</a><a href="help.html#faq">常见问题</a></div>
          <div class="footer-col"><h4>联系图书馆</h4><p>开放时间：周一至周日 08:00–22:30</p><p>服务电话：0754-8650 2233</p><p>邮箱：library@sgu.edu.cn</p><p>地址：广东省汕头市大学路 243 号</p></div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} 书香云图 · 高校图书智能推荐系统 · 课程设计演示</span>
          <span>${icon('shield', 12)} 数据仅存储于本地浏览器，不上传服务器</span>
        </div>
      </div>
    </footer>`;
  }
  function mobileBottomHTML(user) {
    const page = activePage();
    const active = key => page === key || (key === 'search' && page === 'book-detail') ? 'is-active' : '';
    return `<nav class="mobile-bottom-nav" aria-label="快捷导航">
      <a class="${active('index')}" href="index.html">${icon('home', 19)}<span>首页</span></a>
      <a class="${active('search')}" href="search.html">${icon('search', 19)}<span>检索</span></a>
      <a href="index.html#recommend">${icon('sparkles', 19)}<span>推荐</span></a>
      <a class="${active('user-center')}" href="${user ? 'user-center.html' : 'login.html'}">${icon('user', 19)}<span>我的</span></a>
    </nav>`;
  }

  function initChrome() {
    const user = getCurrentUser();
    const headerSlot = $('#siteHeader');
    if (headerSlot) headerSlot.innerHTML = navHTML(user);
    const footerSlot = $('#siteFooter');
    if (footerSlot) footerSlot.innerHTML = footerHTML();
    if (document.body.dataset.page !== 'admin' && !document.body.classList.contains('auth-page')) {
      if (!document.querySelector('.mobile-bottom-nav')) {
        document.body.insertAdjacentHTML('beforeend', mobileBottomHTML(user));
      }
    }
    document.body.classList.add('js-ready');
  }

  function closeMenus() {
    $$('[data-user-menu] .user-menu').forEach(m => m.classList.remove('is-open'));
    $$('[data-user-menu] .user-trigger').forEach(t => t.setAttribute('aria-expanded', 'false'));
    $$('[data-mobile-nav]').forEach(n => n.classList.remove('is-open'));
    document.body.classList.remove('no-scroll');
  }

  function initEvents() {
    document.addEventListener('click', e => {
      const trigger = e.target.closest('[data-user-menu] .user-trigger');
      if (trigger) {
        const menu = trigger.parentElement.querySelector('.user-menu');
        const open = !menu.classList.contains('is-open');
        $$('.user-menu.is-open').forEach(m => { if (m !== menu) m.classList.remove('is-open'); });
        menu.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', String(open));
        return;
      }
      if (!e.target.closest('[data-user-menu]')) {
        $$('.user-menu.is-open').forEach(m => m.classList.remove('is-open'));
      }

      const favBtn = e.target.closest('[data-fav]');
      if (favBtn) {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(favBtn.dataset.fav);
        return;
      }

      if (e.target.closest('[data-mobile-open]')) {
        const nav = $('[data-mobile-nav]');
        if (nav) { nav.classList.add('is-open'); document.body.classList.add('no-scroll'); }
        return;
      }
      if (e.target.closest('[data-mobile-close]') || e.target.matches('[data-mobile-nav]')) {
        $('[data-mobile-nav]')?.classList.remove('is-open');
        document.body.classList.remove('no-scroll');
        return;
      }
      if (e.target.closest('[data-logout]')) {
        e.preventDefault();
        logout();
        toast('已安全退出', '期待下次在书香云图与你相遇。', 'info');
        setTimeout(() => { location.href = 'index.html'; }, 500);
        return;
      }
      if (e.target.closest('[data-notice-open]')) {
        const notices = getNotices().slice(0, 3);
        openModal('馆内通知', notices.map(n => `<div style="display:flex;gap:9px;padding:10px 0;border-bottom:1px solid var(--line)"><span class="tag tag-blue" style="height:fit-content">${n.type}</span><div><strong style="font-size:12px">${escapeHTML(n.title)}</strong><p style="font-size:10px;color:var(--muted);margin-top:3px">${escapeHTML(n.content)}</p></div></div>`).join(''), { icon: 'bell' });
        return;
      }
    });

    document.addEventListener('submit', e => {
      const form = e.target.closest('[data-search-form]');
      if (!form) return;
      e.preventDefault();
      const q = new FormData(form).get('q') || '';
      location.href = 'search.html?q=' + encodeURIComponent(String(q).trim());
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeMenus();
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        const input = $('.nav-search input');
        if (input) { e.preventDefault(); input.focus(); }
      }
    });

    window.addEventListener('resize', () => { if (window.innerWidth > 860) closeMenus(); });
  }

  /* ------------------------- 提示 / 弹窗 ------------------------- */
  function toast(title, message, type) {
    let stack = $('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    type = type || 'success';
    const iconName = type === 'error' ? 'x' : type === 'info' ? 'info' : type === 'warn' ? 'alert' : 'check';
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = `<div class="toast-icon">${icon(iconName, 15)}</div>
      <div class="toast-body"><strong>${escapeHTML(title)}</strong>${message ? `<p>${escapeHTML(message)}</p>` : ''}</div>
      <button class="toast-close" type="button" aria-label="关闭">${icon('x', 14)}</button>`;
    stack.appendChild(el);
    const remove = () => {
      if (!el.isConnected) return;
      el.classList.add('is-out');
      setTimeout(() => el.remove(), 260);
    };
    el.querySelector('.toast-close').addEventListener('click', remove);
    setTimeout(remove, 4200);
  }

  function openModal(title, body, opts) {
    opts = opts || {};
    closeModal();
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.setAttribute('aria-hidden', 'false');
    wrap.innerHTML = `<div class="modal ${opts.lg ? 'modal-lg' : ''}" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-head">
        <div><h3 id="modalTitle">${escapeHTML(title)}</h3>${opts.subtitle ? `<p>${escapeHTML(opts.subtitle)}</p>` : ''}</div>
        <button class="modal-close" type="button" data-modal-close aria-label="关闭">${icon('x', 18)}</button>
      </div>
      <div class="modal-body">${body}</div>
      ${opts.footer ? `<div class="modal-foot">${opts.footer}</div>` : ''}
    </div>`;
    document.body.appendChild(wrap);
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => wrap.classList.add('is-open'));
    wrap.addEventListener('click', e => {
      if (e.target === wrap || e.target.closest('[data-modal-close]')) closeModal();
    });
    return wrap;
  }
  function closeModal() {
    $$('.modal-backdrop').forEach(w => {
      w.classList.remove('is-open');
      setTimeout(() => w.remove(), 260);
    });
    document.body.classList.remove('no-scroll');
  }

  function openLoginPrompt(title, text) {
    const body = `<div class="auth-prompt-icon">${icon('lock', 24)}</div>
      <p style="font-size:13px;line-height:1.9;color:var(--ink-2)">${escapeHTML(text || '登录后即可使用完整功能。')}</p>
      <div style="display:flex;gap:9px;margin-top:22px">
        <a class="btn btn-primary" href="login.html?redirect=${encodeURIComponent(location.pathname.split('/').pop() + location.search + location.hash)}">立即登录</a>
        <button class="btn" type="button" data-modal-close>稍后再说</button>
      </div>`;
    openModal(title || '登录后继续', body, { icon: 'lock' });
  }

  function confirmDialog(title, message, onConfirm, confirmText) {
    const wrap = openModal(title, `<p style="font-size:12px;color:var(--ink-2);line-height:1.9">${escapeHTML(message)}</p>`, {
      footer: `<button class="btn" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="button" data-confirm>${escapeHTML(confirmText || '确认')}</button>`
    });
    wrap.querySelector('[data-confirm]').addEventListener('click', () => {
      closeModal();
      onConfirm();
    });
  }

  function initReveal(root) {
    const items = $$('.reveal', root || document).filter(el => !el.dataset.revealBound);
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('is-visible')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => { el.dataset.revealBound = '1'; io.observe(el); });
    // 兜底：无头浏览器、低性能设备或 IO 回调延迟时，保证内容最终可见
    setTimeout(() => {
      items.forEach(el => {
        if (el.isConnected) el.classList.add('is-visible');
      });
    }, 900);
  }

  /* ------------------------- 对外 API ------------------------- */
  window.Lib = {
    KEY, icon, escapeHTML, formatNum, formatDate, timeAgo, toISODate, toISODateTime, parseDate, addDays, daysBetween, uid,
    $, $$, read, write,
    getBooks, saveBooks, getBookById, getCategories, getNotices,
    getCurrentUser, saveSession, login, register, logout, updateCurrentUser, requireAuth, getUsers, saveUsers,
    getBorrows, saveBorrows, getBorrowState, borrowBook, renewBorrow, returnBook, getActiveBorrow,
    getFavoriteIds, isFavorite, toggleFavorite, getFavoritesRaw,
    getBrowseRaw, addBrowse,
    getReviews, addReview, getReviewsRaw,
    getPrefs, savePrefs, getSettings, saveSettings,
    getRecommendations, getSimilar, getCategoryCounts, buildProfile,
    starsMarkup, coverMarkup, stockLabel, bookCard, bookRow, avatarMarkup, initials,
    toast, openModal, closeModal, openLoginPrompt, confirmDialog, initReveal,
    CATEGORY_META
  };

  /* ------------------------- 启动 ------------------------- */
  seedStore();
  initChrome();
  initEvents();
  initReveal();
  document.addEventListener('DOMContentLoaded', function () {
    initReveal();
    // 若导航中用户信息被其他页面脚本更新，重新渲染
    const user = getCurrentUser();
    if (user && $('.nav-user .user-meta strong') && $('.nav-user .user-meta strong').textContent !== user.name) {
      initChrome();
    }
  });
})();
