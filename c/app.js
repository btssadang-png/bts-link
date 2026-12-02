(function () {
  'use strict';
  // 카카오톡 내장 브라우저 → 외부 브라우저로 전환 (PDF 저장 등 호환성)
  if (/KAKAOTALK/i.test(navigator.userAgent)) {
    document.getElementById('vLoading').hidden = true;
    document.getElementById('vKakao').hidden = false;
    location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href);
    return;
  }
  if (new URLSearchParams(location.search).get('g')) return; // v13: 보호자 동의서 화면은 guard.js
  var API = (window.APP_CONFIG || {}).API_URL;
  var I = window.I18N;
  var token = new URLSearchParams(location.search).get('t') || '';
  var $ = function (id) { return document.getElementById(id); };
  var state = { idPhoto: null, minAge: 19, lang: 'KR', res: null, showKo: false, minor: false, showMDoc: false };
  var pad;

  function T() { return I.UI[state.lang]; }
  function f(s, m) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return m[k] == null ? '' : m[k]; }); }
  function show(view) {
    ['vLoading', 'vError', 'vDone', 'vForm', 'vKakao'].forEach(function (v) { $(v).hidden = v !== view; });
    window.scrollTo(0, 0);
  }
  function fail(msg) { $('errMsg').textContent = msg; show('vError'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function api(body) {
    body.t = token;
    body.ua = navigator.userAgent;
    return fetch(API, { method: 'POST', body: JSON.stringify(body) }) // text/plain → CORS 사전요청 없음
      .then(function (r) { if (!r.ok) throw new Error('서버 응답 오류 (' + r.status + ')'); return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error || '처리 중 오류'); return j; });
  }

  /* ---------------- 언어 ---------------- */
  function renderLangs() {
    $('langs').innerHTML = I.LANGS.map(function (l) {
      return '<button class="' + (l === state.lang ? 'on' : '') + '" data-l="' + l + '">' + l + '</button>';
    }).join('');
    Array.prototype.forEach.call($('langs').querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () { setLang(b.dataset.l); });
    });
  }

  function setLang(l) {
    if (I.LANGS.indexOf(l) < 0) l = 'KR';
    state.lang = l;
    try { localStorage.setItem('bts_lang', l); } catch (e) { /* 무시 */ }
    document.documentElement.lang = { KR: 'ko', EN: 'en', JP: 'ja', CH: 'zh' }[l];
    var t = T();
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      var v = t[el.dataset.i18n]; if (v) el.textContent = v;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-ph]'), function (el) {
      el.placeholder = t[el.dataset.i18nPh] || '';
    });
    $('disclaimer').textContent = t.disclaimer;
    $('disclaimer').hidden = l === 'KR';
    if (state.res) $('bizName').textContent = l === 'KR' ? state.res.business : I.BIZ_EN;
    renderLangs();
    renderIdGuide();
    renderVisits();
    if (window.GUARD) window.GUARD.applyMinor(l);
    if (state.res && !state.res.submitted) {
      $('summary').innerHTML = summaryHtml(state.res.contract);
      renderDoc();
      renderConsents();
    }
  }

  /* ---------------- 계약 요약·본문 ---------------- */
  function roomType(c) { return state.lang === 'KR' ? c.roomType : (I.ROOM_EN[c.roomType] || c.roomType); }

  function vals(c) {
    var t = T();
    return {
      room: c.room, type: roomType(c) || '-', fee: c.fee, deposit: c.deposit, payDay: c.payDay,
      start: c.start, end: c.end || t.tbd, special: c.special || '-',
    };
  }

  function summaryHtml(c) {
    var t = T(), v = vals(c);
    return '<div class="sumgrid">'
      + '<div><span>' + esc(t.sumRoom) + '</span><b>' + esc(f(t.room, { r: c.room })) + (c.roomType ? ' (' + esc(roomType(c)) + ')' : '') + '</b></div>'
      + '<div><span>' + esc(t.sumFee) + '</span><b>' + esc(f(t.won, { n: c.fee })) + '</b></div>'
      + '<div><span>' + esc(t.sumDeposit) + '</span><b>' + esc(f(t.won, { n: c.deposit })) + '</b></div>'
      + '<div><span>' + esc(t.sumPayDay) + '</span><b>' + esc(f(t.payDay, { d: c.payDay })) + '</b></div>'
      + '<div class="wide"><span>' + esc(t.sumPeriod) + '</span><b>' + esc(v.start) + ' ~ ' + esc(v.end) + '</b></div>'
      + '</div>';
  }

  /* 강조 문구 (적색 볼드) */
  var HL = new RegExp([
    '강제퇴실', '즉시 퇴실', '퇴실 조치', '환불 불가', '환불하지 않는다', '보증금 미환급', '사유를 불문하고 변상', '변상 및 원상복구',
    '수리비용 배상', '실비 변상', '이의를 제기하지 않을 것', '1일당 3만원', '절대 금지',
    'forced move-out', 'required to move out', 'non-refundable', 'will not be refunded', 'strictly prohibited',
    'regardless of the reason', 'not to raise objections', 'KRW 30,000 per day',
    '強制退去', '即時退去', '返金不可', '返金しない', '厳禁', '理由を問わず', '異議を申し立てない', '1日あたり3万ウォン',
    '强制退房', '立即退房', '不予退还', '严禁', '无论原因如何', '不提出异议', '每天3万韩元'
  ].join('|'), 'g');
  function hl(s) { return esc(s).replace(HL, '<strong class="hl">$&</strong>'); }

  function blockHtml(b) {
    if (b.t === 'title') return '<h2 class="dtitle">' + esc(b.text) + '</h2>';
    if (b.t === 'h') return '<h4>' + esc(b.text) + '</h4>';
    if (b.t === 'h3') return '<h5>' + esc(b.text) + '</h5>';
    if (b.t === 'li') return '<p class="li">• ' + hl(b.text) + '</p>';
    if (b.t === 'table') return '<table>' + b.rows.map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td>' + hl(c) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
    return '<p>' + hl(b.text) + '</p>';
  }

  function renderDoc() {
    var res = state.res;
    var tr = state.lang !== 'KR' && I.DOC[state.lang] && /^v[2-9]$/.test(res.contract.tpl); // v2·v3 약관 번역본
    var useKo = !tr || state.showKo;
    var blocks = useKo ? (res.blocks || []) : I.DOC[state.lang].map(function (x) {
      return { t: x[0], text: f(x[1], vals(res.contract)) };
    });
    $('docView').innerHTML = blocks.map(blockHtml).join('');
    $('docToggle').hidden = !tr;
    $('docToggle').textContent = state.showKo ? T().viewTr : T().viewKo;
  }

  function renderConsents() {
    var map = state.res.consents || {};
    var tr = I.CONSENTS[state.lang] || {};
    var prev = {};
    Array.prototype.forEach.call($('consents').querySelectorAll('input'), function (b) { prev[b.dataset.k] = b.checked; });
    $('consents').innerHTML = Object.keys(map).map(function (k) {
      return '<label class="chk"><input type="checkbox" data-k="' + esc(k) + '"' + (prev[k] ? ' checked' : '') + '> <span>'
        + esc(tr[k] || map[k]) + ' <em>' + esc(T().required) + '</em></span></label>';
    }).join('') + minorConsentsHtml(prev);
    var mb = $('mDocBtn');
    if (mb) mb.addEventListener('click', function () { state.showMDoc = !state.showMDoc; renderConsents(); });
    var boxes = Array.prototype.slice.call($('consents').querySelectorAll('input'));
    var sync = function () { $('chkAll').checked = boxes.length > 0 && boxes.every(function (x) { return x.checked; }); };
    boxes.forEach(function (b) { b.addEventListener('change', sync); });
    sync();
  }

  /* ---------------- v13 미성년 ---------------- */
  function gT() { return window.GUARD ? (window.GUARD.T[state.lang] || window.GUARD.T.KR) : null; }
  function minorConsentsHtml(prev) {
    var gt = gT();
    if (!state.minor || !gt) return '';
    var mc = state.res.minorConsents || {};
    return '<p class="mhead">' + esc(gt.minorHead) + '</p>'
      + '<button type="button" class="btn sub slim" id="mDocBtn">' + esc(state.showMDoc ? gt.hideDoc : gt.viewDoc) + '</button>'
      + '<div class="doc" id="mDoc"' + (state.showMDoc ? '' : ' hidden') + '>' + window.GUARD.docHtml(state.lang) + '</div>'
      + Object.keys(mc).map(function (k) {
        return '<label class="chk"><input type="checkbox" data-k="' + esc(k) + '"' + (prev[k] ? ' checked' : '') + '> <span>'
          + esc(gt.minorConsents[k] || mc[k]) + ' <em>' + esc(T().required) + '</em></span></label>';
      }).join('');
  }
  function updateMinor() {
    var b = $('birth').value;
    var m = /^\d{4}-\d{2}-\d{2}$/.test(b) && age(b) < state.minAge;
    if (m === state.minor) return;
    state.minor = m;
    $('minorBox').hidden = !m;
    $('sigMinor').hidden = !m;
    if (state.res && !state.res.submitted) renderConsents();
  }

  /* ---------------- 방문경로 ---------------- */
  function renderVisits() {
    var checked = {};
    Array.prototype.forEach.call($('visits').querySelectorAll('input'), function (b) { checked[b.value] = b.checked; });
    var lab = T().visitLabels || {};
    $('visits').innerHTML = I.VISIT.map(function (v) {
      return '<label class="pill"><input type="checkbox" value="' + esc(v) + '"' + (checked[v] ? ' checked' : '') + '><span>' + esc(lab[v] || v) + '</span></label>';
    }).join('');
    Array.prototype.forEach.call($('visits').querySelectorAll('input'), function (b) {
      b.addEventListener('change', syncEtc);
    });
    syncEtc();
  }
  function syncEtc() {
    var etc = $('visits').querySelector('input[value="기타"]');
    $('visitEtc').hidden = !(etc && etc.checked);
  }

  /* ---------------- 신분증 안내 + 예시 그림 ---------------- */
  function idSvg(kind) {
    var red = '#d92d20';
    var mask = function (x, y, w) { return '<rect x="' + x + '" y="' + (y - 7) + '" width="' + w + '" height="10" rx="2" fill="#111"/>'; };
    var line = function (x, y, w, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="5" rx="2" fill="' + (c || '#c9d1db') + '"/>'; };
    var photo = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="34" height="42" rx="3" fill="#e3e8ef"/><circle cx="' + (x + 17) + '" cy="' + (y + 15) + '" r="8" fill="#b8c2cf"/><rect x="' + (x + 6) + '" y="' + (y + 26) + '" width="22" height="12" rx="6" fill="#b8c2cf"/>'; };
    var num = function (x, y) {
      return '<text x="' + x + '" y="' + y + '" font-size="9" font-family="monospace" fill="#333">000000-</text>' + mask(x + 40, y, 36)
        + '<path d="M' + (x + 58) + ' ' + (y + 6) + ' l0 8" stroke="' + red + '" stroke-width="1.5"/>';
    };
    var body;
    if (kind === 'pp') {
      body = '<rect x="2" y="2" width="156" height="96" rx="6" fill="#f3f0e8" stroke="#a99f86"/>'
        + photo(10, 14) + line(52, 16, 60) + line(52, 26, 80) + line(52, 36, 50) + num(52, 54)
        + '<rect x="8" y="72" width="144" height="18" fill="#e9e4d6"/>'
        + '<text x="12" y="84" font-size="7" font-family="monospace" fill="#8a826e">P&lt;KOR&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</text>';
    } else {
      var bg = { rrc: '#eef4fb', dl: '#eef7f0', arc: '#f4eff9' }[kind];
      body = '<rect x="2" y="2" width="156" height="96" rx="8" fill="' + bg + '" stroke="#9aa8b8"/>'
        + line(10, 10, 70, '#9aa8b8') + line(10, 26, 50) + num(10, 46) + line(10, 58, 80) + line(10, 68, 60)
        + photo(114, 18);
      if (kind === 'dl') body += line(10, 80, 54, '#7aa58a');
    }
    return '<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" role="img">' + body + '</svg>';
  }

  function renderIdGuide() {
    var t = T();
    $('idTitle').textContent = t.idTitle;
    $('idLines').innerHTML = t.idLines.map(function (l) { return '<li>' + l + '</li>'; }).join('');
    $('idGrid').innerHTML = '<figure>' + idSvg('rrc') + '<figcaption><span>' + esc(t.idEx) + '</span></figcaption></figure>';
  }

  /* ---------------- 제출 ---------------- */
  function showDone(res) {
    if (state.minor && gT()) { $('doneMinor').textContent = gT().doneMinor; $('doneMinor').hidden = false; }
    if (res && res.pdfB64) {
      var bin = atob(res.pdfB64), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var url = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }));
      var a = $('pdfLink');
      a.href = url; a.download = res.pdfName || '입실계약서.pdf'; a.hidden = false;
    }
    show('vDone');
  }

  function fmtPhone(v) {
    var d = v.replace(/[^0-9]/g, '').slice(0, 11);
    if (d.indexOf('02') === 0) {
      if (d.length < 3) return d;
      if (d.length < 6) return d.slice(0, 2) + '-' + d.slice(2);
      if (d.length < 10) return d.slice(0, 2) + '-' + d.slice(2, 5) + '-' + d.slice(5);
      return d.slice(0, 2) + '-' + d.slice(2, 6) + '-' + d.slice(6, 10);
    }
    if (d.length < 4) return d;
    if (d.length < 8) return d.slice(0, 3) + '-' + d.slice(3);
    if (d.length < 11) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
  }

  function collect() {
    var e = T().e, errs = [];
    var visit = [];
    Array.prototype.forEach.call($('visits').querySelectorAll('input'), function (b) { if (b.checked) visit.push(b.value); });
    var d = {
      name: $('name').value.trim(),
      birth: $('birth').value,
      phone: $('phone').value.replace(/[^0-9]/g, ''),
      email: $('email').value.trim(),
      address: $('address').value.trim(),
      job: $('job').value.trim(),
      visit: visit,
      visitEtc: visit.indexOf('기타') >= 0 ? $('visitEtc').value.trim() : '',
      emergencyName: $('emName').value.trim(),
      emergencyRel: $('emRel').value.trim(),
      emergencyPhone: $('emPhone').value.replace(/[^0-9]/g, ''),
      bank: $('bank').value.trim(),
      account: $('account').value.trim(),
      holder: $('holder').value.trim(),
      lang: state.lang,
      consents: {},
    };
    if (d.name.length < 2) errs.push(e.name);
    if (!d.birth) errs.push(e.birth);
    if (!/^01\d{8,9}$/.test(d.phone)) errs.push(e.phone);
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errs.push(e.email);
    if (d.address.length < 5) errs.push(e.address);
    if (!d.job) errs.push(e.job);
    if (!d.emergencyName || !d.emergencyRel || !/^0\d{8,10}$/.test(d.emergencyPhone)) errs.push(e.emergency);
    if (!d.bank || d.account.replace(/[^0-9]/g, '').length < 6 || d.holder.length < 2) errs.push(e.refund);
    if (!state.idPhoto) errs.push(e.id);
    if (state.minor) {
      var em = gT().em, gEl = document.querySelector('input[name="gender"]:checked');
      d.gender = gEl ? gEl.value : '';
      d.guardianName = $('mgName').value.trim();
      d.guardianPhone = $('mgPhone').value.replace(/[^0-9]/g, '');
      if (!d.gender) errs.push(em.gender);
      if (d.guardianName.length < 2 || !/^01\d{8,9}$/.test(d.guardianPhone)) errs.push(em.guardian);
    }
    var allChecked = true;
    Array.prototype.forEach.call($('consents').querySelectorAll('input'), function (b) {
      d.consents[b.dataset.k] = b.checked;
      if (!b.checked) allChecked = false;
    });
    if (!allChecked) errs.push(e.consent);
    if (!pad.isValid()) errs.push(e.sign);
    return { d: d, errs: errs };
  }

  function age(b) {
    var p = b.split('-').map(Number), t = new Date();
    var a = t.getFullYear() - p[0];
    if (t.getMonth() + 1 < p[1] || (t.getMonth() + 1 === p[1] && t.getDate() < p[2])) a--;
    return a;
  }

  function submit() {
    var r = collect();
    var ul = $('errs');
    if (r.errs.length) {
      ul.innerHTML = r.errs.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('');
      ul.hidden = false;
      return;
    }
    ul.hidden = true;
    if (!confirm(T().confirm)) return;
    r.d.sign = pad.toPNG();
    r.d.idPhoto = state.idPhoto;
    $('overlayMsg').textContent = T().submitting;
    $('overlay').hidden = false;
    $('submitBtn').disabled = true;
    api({ action: 'submit', data: r.d })
      .then(function (res) { $('overlay').hidden = true; showDone(res); })
      .catch(function (e) {
        $('overlay').hidden = true;
        $('submitBtn').disabled = false;
        alert(e.message || '제출 실패. 잠시 후 다시 시도해 주세요.');
      });
  }

  function init() {
    var saved = 'KR';
    try { saved = localStorage.getItem('bts_lang') || 'KR'; } catch (e) { /* 무시 */ }
    setLang(saved);

    if (!API || /배포ID/.test(API)) return fail('설정 오류: config.js 의 API_URL 을 확인해 주세요.');
    if (!/^([A-Za-z0-9]{22}|[a-f0-9]{64})$/.test(token)) return fail('유효하지 않은 링크입니다. 운영자에게 받은 링크를 그대로 열어 주세요.');

    pad = new SignaturePad($('sig'));
    $('sigClear').addEventListener('click', function () { pad.clear(); });

    $('idFile').addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      if (!file) return;
      compressImage(file).then(function (url) {
        state.idPhoto = url;
        $('idPreview').src = url; $('idPreview').hidden = false;
      }).catch(function (e) { alert(e.message); });
    });
    $('submitBtn').addEventListener('click', submit);
    $('birth').addEventListener('change', updateMinor);
    $('birth').addEventListener('input', updateMinor);
    ['phone', 'emPhone', 'mgPhone'].forEach(function (id) {
      $(id).addEventListener('input', function () { this.value = fmtPhone(this.value); });
    });
    $('account').addEventListener('input', function () { this.value = this.value.replace(/[^0-9-]/g, ''); });
    $('chkAll').addEventListener('change', function () {
      var on = $('chkAll').checked;
      Array.prototype.forEach.call($('consents').querySelectorAll('input'), function (b) { b.checked = on; });
    });
    $('docToggle').addEventListener('click', function () { state.showKo = !state.showKo; renderDoc(); });

    api({ action: 'view' }).then(function (res) {
      state.res = res;
      $('bizName').textContent = res.business;
      document.title = res.business + ' 입실계약서';
      if (res.submitted) return showDone(null);
      state.minAge = res.minAge || 19;
      if (res.contract.email && !$('email').value) $('email').value = res.contract.email;
      setLang(state.lang);
      updateMinor();
      show('vForm');
      pad.resize(); // 화면 표시 후 크기 재계산
    }).catch(function (e) { fail(e.message); });
  }

  init();
})();
