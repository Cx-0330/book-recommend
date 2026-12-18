/* 登录页交互 */
(function () {
  'use strict';
  const { $, toast } = Lib;
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let captcha = '';

  function makeCaptcha() {
    captcha = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    $('#captchaText').textContent = captcha;
    $('#captchaInput').value = '';
  }

  function setError(message) {
    const box = $('#authError');
    box.classList.add('is-visible');
    $('#authErrorText').textContent = message;
    box.style.animation = 'none';
    void box.offsetWidth;
    box.style.animation = 'toastIn .25s ease';
  }

  function clearError() {
    $('#authError').classList.remove('is-visible');
  }

  function setLoading(loading) {
    const btn = $('#loginBtn');
    btn.disabled = loading;
    btn.innerHTML = loading ? '<span class="skeleton" style="width:16px;height:16px;border-radius:50%;background:rgba(255,255,255,.3)"></span> 正在登录…' : '登录书香云图';
  }

  document.addEventListener('DOMContentLoaded', () => {
    makeCaptcha();

    $('#captchaBox').addEventListener('click', makeCaptcha);

    $('#togglePassword').addEventListener('click', () => {
      const input = $('#password');
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      $('#togglePassword').innerHTML = showing
        ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
        : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 3 18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.1"/><path d="M6.6 6.6A17.6 17.6 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 4.1-.9"/></svg>';
      $('#togglePassword').setAttribute('aria-label', showing ? '显示密码' : '隐藏密码');
    });

    document.querySelectorAll('.demo-account').forEach(btn => {
      btn.addEventListener('click', () => {
        $('#account').value = btn.dataset.account;
        $('#password').value = btn.dataset.password;
        $('#captchaInput').value = captcha;
        clearError();
        toast('演示账号已填充', '点击「登录书香云图」即可进入。', 'info');
      });
    });

    $('#forgotLink').addEventListener('click', e => {
      e.preventDefault();
      Lib.openModal('找回登录密码', `
        <p style="font-size:12px;color:var(--ink-2);line-height:1.9">为保障账号安全，密码重置需核验校园身份。请任选一种方式：</p>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:16px">
          <div style="padding:13px;border:1px solid var(--line);border-radius:10px;display:flex;gap:11px">
            <span class="tag tag-blue" style="height:fit-content">方式一</span>
            <div><strong style="font-size:11px">到馆办理</strong><p style="font-size:10px;color:var(--muted);margin-top:3px">携带校园卡至图书馆一楼服务台，即时重置。</p></div>
          </div>
          <div style="padding:13px;border:1px solid var(--line);border-radius:10px;display:flex;gap:11px">
            <span class="tag tag-amber" style="height:fit-content">方式二</span>
            <div><strong style="font-size:11px">电话核验</strong><p style="font-size:10px;color:var(--muted);margin-top:3px">拨打 0754-8650 2233，提供学号与姓名进行核验。</p></div>
          </div>
        </div>`, { footer: '<button class="btn btn-primary" type="button" data-modal-close>我知道了</button>' });
    });

    $('#loginForm').addEventListener('submit', e => {
      e.preventDefault();
      clearError();
      const account = $('#account').value.trim();
      const password = $('#password').value;
      const code = $('#captchaInput').value.trim().toUpperCase();
      if (!account) { setError('请输入学号或工号'); $('#account').focus(); return; }
      if (!password) { setError('请输入登录密码'); $('#password').focus(); return; }
      if (!code) { setError('请输入验证码'); $('#captchaInput').focus(); return; }
      if (code !== captcha) {
        setError('验证码不正确，请重新输入');
        makeCaptcha();
        $('#captchaInput').focus();
        return;
      }
      setLoading(true);
      setTimeout(() => {
        const result = Lib.login(account, password, $('#remember').checked);
        if (!result.ok) {
          setLoading(false);
          setError(result.message);
          makeCaptcha();
          return;
        }
        const redirect = new URLSearchParams(location.search).get('redirect');
        const target = redirect && !redirect.includes('login.html') && !redirect.includes('register.html')
          ? decodeURIComponent(redirect)
          : (result.user.role === 'admin' ? 'admin.html' : 'index.html');
        toast('登录成功', `欢迎回来，${result.user.name}。`, 'success');
        setTimeout(() => { location.href = target; }, 420);
      }, 560);
    });

    ['#account', '#password', '#captchaInput'].forEach(sel => {
      $(sel).addEventListener('input', clearError);
    });
  });
})();
