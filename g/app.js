/* 입주자 안내 화면 — v1 */
(function () {
  const API = window.GUIDE_CONFIG.API_URL;
  const LANGS = ['ko', 'en', 'ja', 'zh'];
  const IMG = { map: 'img/map.png', street: 'img/street.jpg', building: 'img/building.jpg', elevator: 'img/elevator.jpg', door: 'img/door.jpg',
    dryer: 'img/dryer-filter.png', recycling: 'img/recycling.png' };
  const MAP = { naver: 'https://naver.me/G38oyXpM', google: 'https://maps.app.goo.gl/YGCrgVttinSVxT3s7' };
  const FAQ_ORDER = ['location', 'internet', 'kitchen', 'trash', 'laundry', 'room', 'life', 'contact', 'contract'];

  let lang = pickLang();
  let token = pickToken();
  let data = null;      // view 응답
  let faq = null;
  let complaintUrl = 'https://btssadang-png.github.io/bts-link/complaint/?k=bts2026';
  let tab = 'guide';
  let errCode = '';
  const coPhotos = {};  // slot index -> {id, url}
  let stFiles = [];     // 상태확인 첨부 [{id,url}]

  const $ = s => document.querySelector(s);
  const T = () => window.I18N[lang];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
  const roomText = r => /^\d+$/.test(String(r || '')) ? fmt(T().room_val, { r }) : (r || '-');
  const won = n => fmt(T().won, { n: Number(n || 0).toLocaleString('ko-KR') });
  function floorText(f) {
    if (!f) return T().floor_any;
    return lang === 'en' ? f + (f === '1' ? 'st' : f === '2' ? 'nd' : f === '3' ? 'rd' : 'th') : f;
  }

  function pickLang() {
    try { const s = localStorage.getItem('g_lang'); if (LANGS.indexOf(s) >= 0) return s; } catch (e) {}
    const n = (navigator.language || 'ko').toLowerCase();
    if (n.indexOf('ko') === 0) return 'ko';
    if (n.indexOf('ja') === 0) return 'ja';
    if (n.indexOf('zh') === 0) return 'zh';
    return 'en';
  }
  function pickToken() {
    const u = new URLSearchParams(location.search).get('t');
    try {
      if (u) { localStorage.setItem('g_token', u); return u; }
      return localStorage.getItem('g_token') || '';
    } catch (e) { return u || ''; }
  }

  async function api(body) {
    const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ lang }, body)) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  function toast(m) {
    const t = $('#toast'); t.textContent = m; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2400);
  }
  function busy(on) { $('#busy').classList.toggle('on', !!on); }

  /* ---------- 시작 ---------- */
  async function start() {
    renderShell();
    $('#main').innerHTML = `<div class="center muted">${esc(T().loading)}</div>`;
    try {
      if (token) {
        const r = await api({ action: 'view', t: token });
        if (r.ok) { data = r; faq = r.faq; complaintUrl = r.complaint || complaintUrl; }
        else {
          errCode = r.code || 'invalid';
          if (errCode === 'invalid' || errCode === 'expired' || errCode === 'stopped' || errCode === 'cancelled') { try { localStorage.removeItem('g_token'); } catch (e) {} }
          await loadFaq();
          tab = 'faq';
        }
      } else { await loadFaq(); tab = 'faq'; }
      render();
    } catch (e) {
      $('#main').innerHTML = `<div class="card center"><p>${esc(T().err_net)}</p><button class="btn" id="retry">${esc(T().retry)}</button></div>`;
      $('#retry').onclick = start;
    }
  }
  async function loadFaq() {
    const r = await api({ action: 'faq' });
    if (r.ok) { faq = r.faq; complaintUrl = r.complaint || complaintUrl; }
  }

  /* ---------- 공통 틀 ---------- */
  function renderShell() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = T().brand;
    $('#brand').textContent = T().brand;
    $('#langs').innerHTML = LANGS.map(l => `<button data-l="${l}" class="${l === lang ? 'on' : ''}">${window.I18N[l].langName}</button>`).join('');
    $('#langs').querySelectorAll('button').forEach(b => b.onclick = () => {
      lang = b.dataset.l; try { localStorage.setItem('g_lang', lang); } catch (e) {}
      renderShell(); if (faq || data) render();
    });
    $('#complaint').textContent = T().complaint;
    $('#complaint').href = complaintUrl;
  }

  function render() {
    renderShell();
    const tabs = data ? [['guide', T().nav_guide], ['faq', T().nav_faq], ['checkout', T().nav_checkout]]
      : [['way', T().nav_way], ['faq', T().nav_faq]];
    if (!data && tab !== 'way') tab = 'faq';
    $('#nav').innerHTML = tabs.map(([k, l]) => `<button data-k="${k}" class="${k === tab ? 'on' : ''}">${esc(l)}</button>`).join('');
    $('#nav').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.k; render(); window.scrollTo(0, 0); });
    let html = '';
    if (!data && errCode) html += `<div class="card warn">${esc(T()['err_' + (errCode === 'cancelled' ? 'stopped' : errCode)] || T().err_invalid)}</div>`;
    if (tab === 'guide') html += guideHtml();
    else if (tab === 'checkout') html += checkoutHtml();
    else if (tab === 'way') html += wayHtml(true);
    else html += (!data && !errCode ? `<div class="card note">${esc(T().public_note)}</div>` : '') + faqHtml();
    $('#main').innerHTML = html;
    bind();
  }

  /* ---------- 입실안내 ---------- */
  function guideHtml() {
    const t = T(), r = data.resident, a = data.access, q = data.requests;
    const fl = floorText(r.floor);
    let h = `<section class="hero"><h1>${esc(r.name ? fmt(t.welcome, { name: r.name }) : t.welcome_noname)}</h1><p>${esc(t.welcome_sub)}</p><p class="muted small">${esc(t.a2hs)}</p></section>`;
    h += `<section class="card"><h2>${esc(t.info_title)}</h2><dl class="kv">
      <dt>${esc(t.info_checkin)}</dt><dd>${r.checkin ? esc(fmt(t.info_checkin_val, { d: r.checkin })) : '-'}</dd>
      <dt>${esc(t.info_end)}</dt><dd>${esc(r.end || '-')}</dd>
      <dt>${esc(t.info_room)}</dt><dd>${esc(roomText(r.room))}</dd></dl></section>`;
    h += wayHtml(false, fl);
    h += `<section class="card"><h2>${esc(t.access_title)}</h2><dl class="kv">
      <dt>${esc(fmt(t.access_front, { f: fl }))}</dt><dd>${secret(a.front)}</dd>
      <dt>${esc(t.access_room)}</dt><dd>${esc(roomText(r.room))}</dd>
      <dt>${esc(t.access_init)}</dt><dd>${secret(a.init)}</dd></dl>
      <p class="alert">⚠️ ${esc(t.access_warn)}</p>
      <h3>${esc(t.pw_title)}</h3><ol>${t.pw_steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></section>`;
    h += `<section class="card"><h2>${esc(t.wifi_title)}</h2><dl class="kv">
      <dt>${esc(t.wifi_ssid)}</dt><dd>${esc(fmt(t.wifi_ssid_val, { r: r.room }))}</dd>
      <dt>${esc(t.wifi_pw)}</dt><dd>${secret(a.wifi, true)}</dd></dl></section>`;
    // 상태 확인
    h += `<section class="card" id="st"><h2>⭐ ${esc(t.st_title)}</h2><p>${esc(t.st_desc)}</p>
      <p class="chips">${t.st_items.map(s => `<span>${esc(s)}</span>`).join('')}</p><p class="muted small">${esc(t.st_warn)}</p>`;
    if (q.status) h += `<p class="done">✔ ${esc(fmt(t.st_done, { at: q.status.at }))}</p><p class="muted small">${esc(t.st_after)}</p>`;
    else h += `<div class="row"><button class="btn primary" id="stOk">${esc(t.st_ok)}</button><button class="btn" id="stIssueBtn">${esc(t.st_issue)}</button></div>
      <div id="stIssue" class="hidden"><p class="small">${esc(t.st_pick)}</p>
        <div class="checks">${t.st_items.map((s, i) => `<label><input type="checkbox" value="${i}">${esc(s)}</label>`).join('')}</div>
        <textarea id="stNote" placeholder="${esc(t.st_note)}"></textarea>
        <div class="thumbs" id="stThumbs"></div>
        <label class="btn small-btn">📷 ${esc(t.add_photo)}<input type="file" accept="image/*" multiple id="stFile" hidden></label>
        <p class="muted small">${esc(t.video_note)}</p>
        <button class="btn primary" id="stSend">${esc(t.send)}</button></div>`;
    h += `</section>`;
    // 디퓨저
    h += `<section class="card"><h2>${esc(t.df_title)}</h2><p>${esc(t.df_desc)}</p>` +
      (q.diffuser ? `<p class="done">✔ ${esc(fmt(t.df_done, { at: q.diffuser.at }))}</p>` : `<button class="btn" id="dfBtn">${esc(t.df_btn)}</button>`) + `</section>`;
    // 준비물·침구
    const prices = { pillow: 15000, blanket: 30000, set: 40000 };
    h += `<section class="card"><h2>${esc(t.sp_title)}</h2><p>${esc(t.sp_desc)}</p><p>${esc(t.bd_desc)}</p>
      <div class="radios">${Object.keys(prices).map((k, i) => `<label><input type="radio" name="bd" value="${k}" ${i === 2 ? 'checked' : ''}>${esc(t.bd_items[k])} <b>${won(prices[k])}</b></label>`).join('')}</div>
      <button class="btn" id="bdBtn">${esc(t.bd_btn)}</button>
      ${q.bedding.map(b => `<p class="done">✔ ${esc(fmt(t.bd_done, { v: b.item, at: b.at }))}</p>`).join('')}</section>`;
    // 연장
    h += `<section class="card"><h2>${esc(t.ex_title)}</h2><p>${esc(t.ex_desc)}</p>
      ${r.extendDeadline ? `<p><b>${esc(t.ex_deadline)}: ${esc(r.extendDeadline)}</b></p>` : ''}
      <div class="row"><button class="btn" data-ex="extend">${esc(t.ex_yes)}</button><button class="btn" data-ex="leave">${esc(t.ex_no)}</button></div>
      ${q.extend ? `<p class="done">✔ ${esc(fmt(t.ex_done, { v: q.extend.choice === 'extend' ? t.ex_yes : t.ex_no, at: q.extend.at }))}</p>` : ''}</section>`;
    h += rulesHtml();
    return h;
  }
  function secret(v, copy) {
    if (!v) return '-';
    return `<button class="secret" data-v="${esc(v)}" data-copy="${copy ? 1 : ''}">${esc(T().tap_show)}</button>`;
  }
  function wayHtml(standalone, fl) {
    const t = T();
    fl = fl || floorText('');
    const steps = [IMG.map, IMG.street, IMG.building, IMG.elevator, IMG.door];
    return `<section class="card"><h2>${esc(t.way_title)}</h2>
      <p><b>${esc(t.way_addr)}</b><br>${esc(t.way_subway)}</p>
      <div class="row">${mapButtons()}</div>${t.way_tip ? `<p class="muted small">${esc(t.way_tip)}</p>` : ''}
      <p class="muted small">↔ ${esc(t.way_swipe)}</p>
      <div class="carousel">${steps.map((src, i) => `<figure><img src="${src}" alt="" loading="lazy" data-zoom><figcaption><b>${i + 1}.</b> ${esc(fmt(t.way_steps[i], { f: fl }))}</figcaption></figure>`).join('')}</div>
      </section>`;
  }
  function mapButtons() {
    const t = T();
    const nv = `<a class="btn" href="${MAP.naver}" target="_blank" rel="noopener">${esc(t.way_naver)}</a>`;
    const gg = `<a class="btn" href="${MAP.google}" target="_blank" rel="noopener">${esc(t.way_google)}</a>`;
    return nv + gg;
  }
  function rulesHtml() {
    const t = T();
    const grp = (ti, list, extra) => `<h3>${esc(ti)}</h3><ul>${list.map(s => `<li>${esc(s)}</li>`).join('')}</ul>${extra || ''}`;
    return `<section class="card rules"><h2>${esc(t.rules_title)}</h2>
      ${grp('🚭 ' + t.r_smoke_t, t.r_smoke)}
      ${grp('👟 ' + t.r_shoe_t, t.r_shoe)}
      ${grp('🗑 ' + t.r_trash_t, t.r_trash, `<button class="btn small-btn" data-img="${IMG.recycling}">♻ ${esc(t.img_recycle)}</button>`)}
      ${grp('🍳 ' + t.r_kitchen_t, t.r_kitchen, `<button class="btn small-btn" data-img="${IMG.dryer}">🧺 ${esc(t.img_dryer)}</button>`)}
      ${grp('🪟 ' + t.r_window_t, t.r_window)}
      ${grp('📋 ' + t.r_etc_t, t.r_etc)}
      <details><summary>⛔ ${esc(t.r_force_t)}</summary><ol>${t.r_force.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>
      </section>`;
  }

  /* ---------- FAQ ---------- */
  function faqHtml() {
    const t = T();
    if (!faq) return '';
    const by = {};
    faq.forEach(f => { (by[f.cat] = by[f.cat] || []).push(f); });
    const cats = FAQ_ORDER.filter(c => by[c]).concat(Object.keys(by).filter(c => FAQ_ORDER.indexOf(c) < 0));
    return `<section class="card"><h2>${esc(t.faq_title)}</h2>
      <div class="chips cats">${cats.map(c => `<a href="#cat-${c}">${esc(t.faq_cats[c] || c)}</a>`).join('')}</div></section>` +
      cats.map(c => `<section class="card" id="cat-${c}"><h2>${esc(t.faq_cats[c] || c)}</h2>` +
        by[c].map(f => `<details class="qa"><summary>${esc(f.q[lang] || f.q.ko)}</summary><div>${answer(f.a[lang] || f.a.ko)}${faqImg(f.img)}</div></details>`).join('') +
        `</section>`).join('');
  }
  function answer(s) {
    return esc(s).replace(/\n/g, '<br>')
      .replace(/\[\[complaint\]\]/g, `<a class="btn small-btn" href="${esc(complaintUrl)}" target="_blank" rel="noopener">📝 ${esc(T().complaint)}</a>`)
      .replace(/\[\[map\]\]/g, `<span class="row">${mapButtons()}</span>`);
  }
  function faqImg(k) {
    if (!k) return '';
    if (k === 'way') return `<div class="carousel">${[IMG.map, IMG.street, IMG.building, IMG.elevator, IMG.door].map(s => `<figure><img src="${s}" loading="lazy" data-zoom alt=""></figure>`).join('')}</div>`;
    const src = IMG[k] || k;
    return `<img class="faq-img" src="${esc(src)}" loading="lazy" data-zoom alt="">`;
  }

  /* ---------- 퇴실안내 ---------- */
  function checkoutHtml() {
    const t = T(), r = data.resident, acc = data.account, co = data.checkout || {};
    const when = (co.when || '').split(' ');
    const d0 = when[0] || r.end || '', t0 = when[1] || '11:00';
    let h = `<section class="hero"><h1>${esc(t.co_title)}</h1><p>${esc(t.co_hello)}</p><p><b>${esc(t.info_end)}: ${esc(r.end || '-')}</b></p></section>`;
    h += `<section class="card"><h2>${esc(t.co_date_t)}</h2>
      <p>${esc(t.co_rule)}</p><p class="muted small">${esc(t.co_fee)}</p>
      <div class="grid2"><label>${esc(t.co_date)}<input type="date" id="coDate" value="${esc(d0)}"></label>
      <label>${esc(t.co_time)}<input type="time" id="coTime" value="${esc(t0)}" step="600"></label></div>
      <p class="alert hidden" id="coLate">⚠️ ${esc(t.co_late)}</p>
      <h3>${esc(t.co_acc_t)}</h3>`;
    if (acc.has) {
      h += `<div class="radios"><label><input type="radio" name="acc" value="keep" checked>${esc(t.co_acc_saved)}: <b>${esc(acc.bank)} ${esc(acc.masked)} ${esc(acc.holder)}</b></label>
        <label><input type="radio" name="acc" value="new">${esc(t.co_acc_change)}</label></div>`;
    }
    h += `<div id="accNew" class="${acc.has ? 'hidden' : ''}"><div class="grid3">
        <label>${esc(t.co_bank)}<input id="coBank" value="${esc(co.bank && !acc.has ? co.bank : '')}"></label>
        <label>${esc(t.co_acc)}<input id="coAcc" inputmode="numeric"></label>
        <label>${esc(t.co_holder)}<input id="coHolder" value="${esc(co.holder && !acc.has ? co.holder : '')}"></label></div>
        ${co.accountMasked ? `<p class="muted small">${esc(co.bank)} ${esc(co.accountMasked)} ${esc(co.holder)}</p>` : ''}</div>`;
    if (r.deposit) h += `<p><b>${esc(t.co_refund)}:</b> ${esc(fmt(t.co_refund_val, { dep: won(r.deposit), fee: won(r.cleaningFee), ref: won(r.refund) }))}</p>`;
    h += `<p class="muted small">${esc(t.co_refund_note)}</p>
      ${co.applyAt ? `<p class="done">✔ ${esc(fmt(t.co_applied, { at: co.applyAt }))}<br>${esc(co.when)}</p>` : ''}
      <button class="btn primary" id="coApply">${esc(co.applyAt ? t.co_reapply : t.co_apply)}</button></section>`;
    h += `<section class="card"><h2>${esc(t.co_check_t)}</h2><div class="checks col">${t.co_checks.map((s, i) =>
      `<label><input type="checkbox" class="coChk" value="${i}">${esc(s)}</label>`).join('')}</div>
      <p class="muted small">${esc(T().access_init)}: ${secret(data.access.init)}</p></section>`;
    h += `<section class="card"><h2>${esc(t.co_photo_t)}</h2><p class="small">${esc(t.co_photo_desc)}</p><div class="slots">` +
      t.co_slots.map((s, i) => `<label class="slot ${coPhotos[i] ? 'has' : ''}" style="${coPhotos[i] ? `background-image:url(${coPhotos[i].url})` : ''}">
        <input type="file" accept="image/*" capture="environment" data-slot="${i}" hidden><span>${i + 1}. ${esc(s)}</span></label>`).join('') +
      `</div>${co.doneAt ? `<p class="done">✔ ${esc(fmt(t.co_done_at, { at: co.doneAt }))}</p><p>${esc(t.co_done)}</p>` : ''}
      <button class="btn primary" id="coDone" ${Object.keys(coPhotos).length ? '' : 'disabled'}>${esc(t.co_done_btn)}</button></section>`;
    return h;
  }

  /* ---------- 이벤트 ---------- */
  function bind() {
    document.querySelectorAll('.secret').forEach(b => b.onclick = () => {
      if (b.classList.contains('shown')) {
        if (b.dataset.copy && navigator.clipboard) navigator.clipboard.writeText(b.dataset.v).then(() => toast(T().copied));
        return;
      }
      b.textContent = b.dataset.v + (b.dataset.copy ? '  ⧉' : ''); b.classList.add('shown');
    });
    document.querySelectorAll('[data-zoom]').forEach(i => i.onclick = () => zoom(i.src));
    document.querySelectorAll('[data-img]').forEach(b => b.onclick = () => zoom(b.dataset.img));
    if (!data) return;
    const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
    on('stOk', () => sendReq({ type: 'status_ok' }));
    on('stIssueBtn', () => $('#stIssue').classList.toggle('hidden'));
    on('stSend', () => {
      const items = [...document.querySelectorAll('#stIssue input[type=checkbox]:checked')].map(c => window.I18N.ko.st_items[+c.value]);
      sendReq({ type: 'status_issue', items, note: $('#stNote').value, files: stFiles.map(f => f.id) });
    });
    const sf = document.getElementById('stFile');
    if (sf) sf.onchange = async () => {
      for (const f of sf.files) { const up = await uploadImage(f, 'status', 'issue'); if (up) stFiles.push(up); }
      $('#stThumbs').innerHTML = stFiles.map(f => `<img src="${f.url}">`).join('');
      sf.value = '';
    };
    on('dfBtn', () => sendReq({ type: 'diffuser' }));
    on('bdBtn', () => { const v = (document.querySelector('input[name=bd]:checked') || {}).value; if (v) sendReq({ type: 'bedding', item: v }); });
    document.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => sendReq({ type: 'extend', choice: b.dataset.ex }));
    // 퇴실
    const tm = document.getElementById('coTime');
    if (tm) { const chk = () => $('#coLate').classList.toggle('hidden', !(tm.value > '11:00')); tm.oninput = chk; chk(); }
    document.querySelectorAll('input[name=acc]').forEach(r => r.onchange = () => $('#accNew').classList.toggle('hidden', r.value === 'keep' && r.checked));
    on('coApply', applyCheckout);
    document.querySelectorAll('.slot input').forEach(inp => inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      const i = inp.dataset.slot;
      const up = await uploadImage(f, 'checkout', String(+i + 1) + '_' + window.I18N.ko.co_slots[i].replace(/\s.*$/, ''));
      if (up) {
        coPhotos[i] = up;
        const lb = inp.closest('.slot'); lb.classList.add('has'); lb.style.backgroundImage = 'url(' + up.url + ')';
        const d = document.getElementById('coDone'); if (d) d.disabled = false;
      }
    });
    on('coDone', doneCheckout);
  }

  async function sendReq(body) {
    if (!confirm(T().confirm_send)) return;
    busy(true);
    try {
      const r = await api(Object.assign({ action: 'req', t: token }, body));
      if (!r.ok) throw new Error(r.error || r.code);
      data.requests = r.requests; stFiles = [];
      toast(T().sent_ok); render();
    } catch (e) { toast(T().fail); } finally { busy(false); }
  }

  async function applyCheckout() {
    const t = T();
    const date = $('#coDate').value, time = $('#coTime').value;
    const keep = !!(document.querySelector('input[name=acc][value=keep]') || {}).checked;
    const body = { action: 'checkoutApply', t: token, date, time, keep };
    if (!keep) { body.bank = $('#coBank').value.trim(); body.account = $('#coAcc').value.trim(); body.holder = $('#coHolder').value.trim(); }
    if (!date || !time || (!keep && (!body.bank || !body.account || !body.holder))) return toast(t.co_need);
    if (!confirm(t.confirm_send)) return;
    busy(true);
    try {
      const r = await api(body);
      if (!r.ok) throw new Error(r.error);
      data.checkout = r.checkout; toast(t.sent_ok); render();
    } catch (e) { toast(t.fail); } finally { busy(false); }
  }

  async function doneCheckout() {
    const t = T();
    const photos = Object.keys(coPhotos).map(i => ({ slot: String(+i + 1) + '.' + window.I18N.ko.co_slots[i], id: coPhotos[i].id }));
    if (!photos.length) return;
    const checks = [...document.querySelectorAll('.coChk:checked')].map(c => window.I18N.ko.co_checks[+c.value]);
    if (!confirm(t.confirm_send)) return;
    busy(true);
    try {
      const r = await api({ action: 'checkoutDone', t: token, photos, checks });
      if (!r.ok) throw new Error(r.error);
      data.checkout = r.checkout; toast(t.sent_ok); render();
    } catch (e) { toast(t.fail); } finally { busy(false); }
  }

  /* ---------- 사진 압축·업로드 ---------- */
  function compress(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1600; let w = img.naturalWidth, h = img.naturalHeight;
        const s = Math.min(1, max / Math.max(w, h)); w = Math.round(w * s); h = Math.round(h * s);
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = e => { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }
  async function uploadImage(file, kind, slot) {
    busy(true); toast(T().uploading);
    try {
      const dataUrl = await compress(file);
      const r = await api({ action: 'upload', t: token, kind, slot, mime: 'image/jpeg', data: dataUrl });
      if (!r.ok) throw new Error(r.error);
      return { id: r.id, url: dataUrl };
    } catch (e) { toast(T().upload_fail); return null; } finally { busy(false); }
  }

  function zoom(src) {
    const z = $('#zoom'); z.querySelector('img').src = src; z.classList.add('on');
  }
  document.addEventListener('DOMContentLoaded', () => {
    $('#zoom').onclick = () => $('#zoom').classList.remove('on');
    start();
  });
})();
