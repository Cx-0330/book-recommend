/* 轻量 Canvas 图表 · 无第三方依赖（可平滑替换为 ECharts） */
(function () {
  'use strict';

  const FONT = '"Inter", "Noto Sans SC", "Microsoft YaHei", sans-serif';

  function prepare(canvas) {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(120, rect.width || canvas.parentElement.clientWidth || 300);
    const h = Math.max(100, rect.height || canvas.parentElement.clientHeight || 200);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function niceMax(value) {
    if (value <= 0) return 10;
    const pow = Math.pow(10, Math.floor(Math.log10(value)));
    const unit = value / pow;
    let nice;
    if (unit <= 1.2) nice = 1.2;
    else if (unit <= 2) nice = 2;
    else if (unit <= 3) nice = 3;
    else if (unit <= 5) nice = 5;
    else if (unit <= 7.5) nice = 7.5;
    else nice = 10;
    return nice * pow;
  }

  function smoothLine(ctx, pts) {
    if (!pts.length) return;
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const mx = (p1.x + p2.x) / 2;
      ctx.bezierCurveTo(mx, p1.y, mx, p2.y, p2.x, p2.y);
    }
  }

  function line(canvas, labels, series) {
    const env = prepare(canvas);
    if (!env) return;
    const { ctx, w, h } = env;
    const pad = { left: 38, right: 14, top: 18, bottom: 27 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;
    let maxValue = 0;
    series.forEach(s => s.data.forEach(v => { maxValue = Math.max(maxValue, v); }));
    const max = niceMax(maxValue * 1.08);
    const steps = 4;

    ctx.font = `9px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= steps; i++) {
      const y = pad.top + ch - (ch / steps) * i;
      ctx.strokeStyle = i === 0 ? '#e2e7ef' : '#eef1f6';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y + .5);
      ctx.lineTo(w - pad.right, y + .5);
      ctx.stroke();
      ctx.fillStyle = '#9aa5b5';
      ctx.fillText(String(Math.round(max / steps * i)), pad.left - 8, y);
    }

    const n = Math.max(1, labels.length - 1);
    const xAt = i => pad.left + (cw / n) * i;
    const yAt = v => pad.top + ch - (v / max) * ch;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    labels.forEach((label, i) => {
      const every = labels.length > 12 ? 4 : 1;
      if (i % every !== 0 && i !== labels.length - 1) return;
      ctx.fillStyle = '#9aa5b5';
      ctx.font = `9px ${FONT}`;
      ctx.fillText(label, xAt(i), h - pad.bottom + 9);
    });

    series.forEach(s => {
      const pts = s.data.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
      if (s.fill !== false) {
        const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
        grad.addColorStop(0, s.fillColor || 'rgba(49,87,213,.18)');
        grad.addColorStop(1, 'rgba(49,87,213,0)');
        ctx.beginPath();
        smoothLine(ctx, pts);
        ctx.lineTo(pts[pts.length - 1].x, pad.top + ch);
        ctx.lineTo(pts[0].x, pad.top + ch);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }
      ctx.beginPath();
      smoothLine(ctx, pts);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
      pts.forEach((p, i) => {
        if (i % (pts.length > 15 ? 3 : 1) !== 0 && i !== pts.length - 1) return;
        ctx.beginPath();
        ctx.arc(p.x, p.y, i === pts.length - 1 ? 3.6 : 2.4, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 1.7;
        ctx.stroke();
      });
    });
  }

  function donut(canvas, items) {
    const env = prepare(canvas);
    if (!env) return;
    const { ctx, w, h } = env;
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) / 2 - 17;
    const thickness = Math.max(13, radius * .27);
    const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
    let angle = -Math.PI / 2;
    const gap = .032;
    ctx.lineCap = 'butt';
    items.forEach(item => {
      const sweep = (item.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, angle + gap / 2, angle + sweep - gap / 2);
      ctx.strokeStyle = item.color;
      ctx.lineWidth = thickness;
      ctx.stroke();
      angle += sweep;
    });
    // 内圈细线，增加层次
    ctx.beginPath();
    ctx.arc(cx, cy, radius - thickness / 2 - 4, 0, Math.PI * 2);
    ctx.strokeStyle = '#f1f4f8';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function bar(canvas, items, opts) {
    opts = opts || {};
    const env = prepare(canvas);
    if (!env) return;
    const { ctx, w, h } = env;
    const pad = { left: opts.labelWidth || 62, right: 42, top: 12, bottom: 10 };
    const cw = w - pad.left - pad.right;
    const rowH = (h - pad.top - pad.bottom) / Math.max(1, items.length);
    const max = opts.max || 100;
    ctx.textBaseline = 'middle';
    items.forEach((item, i) => {
      const y = pad.top + i * rowH + rowH / 2;
      ctx.font = `9px ${FONT}`;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#657185';
      ctx.fillText(item.label, pad.left - 9, y);
      const trackY = y - 4;
      roundRect(ctx, pad.left, trackY, cw, 8, 4);
      ctx.fillStyle = '#f0f3f8';
      ctx.fill();
      const width = Math.max(4, (item.value / max) * cw);
      const grad = ctx.createLinearGradient(pad.left, 0, pad.left + width, 0);
      grad.addColorStop(0, item.color || '#3157d5');
      grad.addColorStop(1, item.color2 || '#7795e8');
      roundRect(ctx, pad.left, trackY, width, 8, 4);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#536174';
      ctx.font = `600 9px ${FONT}`;
      ctx.fillText(item.display || (item.value + '%'), pad.left + cw + 8, y);
    });
  }

  function funnel(canvas, steps) {
    const env = prepare(canvas);
    if (!env) return;
    const { ctx, w, h } = env;
    const padX = 30;
    const top = 16;
    const bottom = 12;
    const rowH = (h - top - bottom) / steps.length;
    const max = Math.max(...steps.map(s => s.value));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    steps.forEach((step, i) => {
      const ratio = step.value / max;
      const inset = (1 - ratio) * ((w - padX * 2) * .32);
      const x = padX + inset;
      const bw = w - padX * 2 - inset * 2;
      const y = top + i * rowH + 5;
      const bh = rowH - 10;
      const grad = ctx.createLinearGradient(x, 0, x + bw, 0);
      grad.addColorStop(0, step.color);
      grad.addColorStop(1, step.color2 || step.color);
      roundRect(ctx, x, y, bw, bh, 5);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.94)';
      ctx.font = `600 10px ${FONT}`;
      ctx.fillText(step.label, x + bw / 2, y + bh / 2 - 5);
      ctx.font = `8px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.fillText(step.display, x + bw / 2, y + bh / 2 + 8);
    });
  }

  window.LibCharts = { line, donut, bar, funnel };
})();
