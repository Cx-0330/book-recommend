/* 注册页校验 */
(function () {
  'use strict';
  const { $, $$, toast } = Lib;

  function showError(message) {
    const box = $('#registerError');
    box.classList.add('is-visible');
    $('#registerErrorText').textContent = message;
  }
  function clearError() { $('#registerError').classList.remove('is-visible'); }

  function field(name) { return document.querySelector(`[data-field="${name}"]`); }
  function mark(name, error) {
    const f = field(name);
    if (!f) return;
    f.classList.toggle('has-error', !!error);
    const input = f.querySelector('.input, .select');
    if (input) input.classList.toggle('is-error', !!error);
  }
  function valid(name, ok) { mark(name, !ok); return ok; }

  function updateStrength() {
    const value = $('#regPassword').value;
    const el = $('#strength');
    let level = 0;
    if (value.length >= 6) level = 1;
    if (value.length >= 8 && /[a-zA-Z]/.test(value) && /\d/.test(value)) level = 2;
    if (value.length >= 10 && /[a-zA-Z]/.test(value) && /\d/.test(value) && /[^a-zA-Z0-9]/.test(value)) level = 3;
    el.className = 'strength' + (value ? ' s' + level : '');
  }

  function validate() {
    const studentId = $('#studentId').value.trim();
    const name = $('#name').value.trim();
    const college = $('#college').value;
    const major = $('#major').value.trim();
    const phone = $('#phone').value.trim();
    const grade = $('#grade').value;
    const password = $('#regPassword').value;
    const confirm = $('#confirmPassword').value;
    let first = null;
    let ok = true;
    const check = (key, condition, focus) => {
      if (!valid(key, condition)) { ok = false; if (!first) first = focus; }
    };
    check('studentId', /^\d{6,12}$/.test(studentId), '#studentId');
    check('name', name.length >= 2 && name.length <= 12, '#name');
    check('college', !!college, '#college');
    check('major', major.length >= 2, '#major');
    check('phone', /^1[3-9]\d{9}$/.test(phone), '#phone');
    check('grade', !!grade, '#grade');
    check('password', password.length >= 6, '#regPassword');
    check('confirm', confirm.length >= 6 && confirm === password, '#confirmPassword');
    if (!$('#agree').checked) {
      ok = false;
      if (!first) first = '#agree';
    }
    if (first === '#agree') {
      showError('请先阅读并同意用户服务协议');
      $('#agree').focus();
      return false;
    }
    if (!ok && first) {
      clearError();
      const msg = {
        '#studentId': '请输入 6–12 位数字学号',
        '#name': '请输入真实姓名（2–12 个字符）',
        '#college': '请选择所在学院',
        '#major': '请输入专业名称',
        '#phone': '请输入正确的 11 位手机号',
        '#grade': '请选择年级',
        '#regPassword': '密码至少需要 6 位',
        '#confirmPassword': '两次输入的密码不一致'
      }[first];
      if (msg) showError(msg);
      document.querySelector(first).focus();
    }
    return ok;
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('#toggleRegPassword').addEventListener('click', () => {
      const input = $('#regPassword');
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      $('#toggleRegPassword').setAttribute('aria-label', showing ? '显示密码' : '隐藏密码');
    });

    $('#regPassword').addEventListener('input', updateStrength);
    $$('input, select').forEach(el => el.addEventListener('input', () => {
      clearError();
      const fieldEl = el.closest('[data-field]');
      if (fieldEl) {
        fieldEl.classList.remove('has-error');
        el.classList.remove('is-error');
      }
    }));

    $('#termsLink').addEventListener('click', e => {
      e.preventDefault();
      Lib.openModal('用户服务协议', `
        <div style="font-size:11px;line-height:2;color:var(--ink-2)">
          <p><strong>一、服务说明</strong><br>书香云图面向本校师生提供图书检索、借阅与个性化推荐服务。本项目为课程设计演示，不接入真实图书馆业务系统。</p>
          <p style="margin-top:10px"><strong>二、账号使用</strong><br>读者应使用本人学号注册，妥善保管账号与密码，不得出借账号。</p>
          <p style="margin-top:10px"><strong>三、行为数据</strong><br>系统会记录借阅、收藏、浏览与评分行为，仅用于生成个性化推荐与统计，数据保存在本地浏览器。</p>
          <p style="margin-top:10px"><strong>四、借阅规则</strong><br>每册图书借期 30 天，可续借 2 次；逾期将暂停借阅权限，具体以图书馆公告为准。</p>
        </div>`, { footer: '<button class="btn btn-primary" type="button" data-modal-close>我已阅读</button>' });
    });
    $('#privacyLink').addEventListener('click', e => {
      e.preventDefault();
      Lib.openModal('个人信息保护说明', `
        <div style="font-size:11px;line-height:2;color:var(--ink-2)">
          <p>我们仅收集完成图书推荐与借阅服务所必需的信息：学号、姓名、学院、专业、手机号，以及借阅、收藏、浏览与评分记录。</p>
          <p style="margin-top:10px">上述信息不会上传至任何服务器，不使用第三方统计工具，仅通过浏览器 localStorage / sessionStorage 保存在本机。</p>
          <p style="margin-top:10px">你可以随时在「个人中心 - 推荐偏好」中关闭个性化推荐，或在浏览器设置中清除本地数据。</p>
        </div>`, { footer: '<button class="btn btn-primary" type="button" data-modal-close>我知道了</button>' });
    });

    $('#registerForm').addEventListener('submit', e => {
      e.preventDefault();
      clearError();
      if (!validate()) return;
      const btn = $('#registerBtn');
      btn.disabled = true;
      btn.textContent = '正在创建账号…';
      setTimeout(() => {
        const result = Lib.register({
          studentId: $('#studentId').value.trim(),
          name: $('#name').value.trim(),
          college: $('#college').value,
          major: $('#major').value.trim(),
          phone: $('#phone').value.trim(),
          grade: $('#grade').value,
          password: $('#regPassword').value
        });
        if (!result.ok) {
          btn.disabled = false;
          btn.textContent = '创建账号，开始阅读';
          showError(result.message);
          return;
        }
        toast('注册成功', '欢迎加入书香云图，正在为你准备第一份书单。', 'success');
        setTimeout(() => { location.href = 'user-center.html?welcome=1'; }, 650);
      }, 500);
    });
  });
})();
