(function () {
  'use strict';
  // 카카오톡 내장 브라우저 → 외부 브라우저로 전환 (PDF 저장 등 호환성)
  if (/KAKAOTALK/i.test(navigator.userAgent)) {
    document.getElementById('vLoading').hidden = true;
    document.getElementById('vKakao').hidden = false;
    location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href);
    return;
  }
  var API = (window.APP_CONFIG || {}).API_URL;
  var token = new URLSearchParams(location.search).get('t') || '';
  var $ = function (id) { return document.getElementById(id); };
  var state = { idPhoto: null, consents: {}, minAge: 19 };
  var pad;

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

  function summaryHtml(c) {
    return '<div class="sumgrid">'
      + '<div><span>호실</span><b>' + esc(c.room) + '호</b></div>'
      + '<div><span>월 이용료</span><b>' + esc(c.fee) + '원</b></div>'
      + '<div><span>예치금</span><b>' + esc(c.deposit) + '원</b></div>'
      + '<div><span>납부일</span><b>매월 ' + esc(c.payDay) + '일</b></div>'
      + '<div class="wide"><span>계약기간</span><b>' + esc(c.start) + ' ~ ' + esc(c.end) + '</b></div>'
      + '</div>';
  }

  function renderDoc(blocks) {
    $('docView').innerHTML = blocks.map(function (b) {
      if (b.t === 'title') return '<h2 class="dtitle">' + esc(b.text) + '</h2>';
      if (b.t === 'h') return '<h4>' + esc(b.text) + '</h4>';
      if (b.t === 'h3') return '<h5>' + esc(b.text) + '</h5>';
      if (b.t === 'li') return '<p class="li">• ' + esc(b.text) + '</p>';
      if (b.t === 'table') return '<table>' + b.rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table>';
      return '<p>' + esc(b.text) + '</p>';
    }).join('');
  }

  function renderConsents(map) {
    $('consents').innerHTML = Object.keys(map).map(function (k) {
      return '<label class="chk"><input type="checkbox" data-k="' + esc(k) + '"> ' + esc(map[k]) + ' <em>(필수)</em></label>';
    }).join('');
    var boxes = Array.prototype.slice.call($('consents').querySelectorAll('input'));
    boxes.forEach(function (b) {
      b.addEventListener('change', function () { $('chkAll').checked = boxes.every(function (x) { return x.checked; }); });
    });
    $('chkAll').addEventListener('change', function () {
      boxes.forEach(function (b) { b.checked = $('chkAll').checked; });
    });
  }

  function showDone(res) {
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
    var errs = [];
    var d = {
      name: $('name').value.trim(),
      birth: $('birth').value,
      phone: $('phone').value.replace(/[^0-9]/g, ''),
      emergencyName: $('emName').value.trim(),
      emergencyRel: $('emRel').value.trim(),
      emergencyPhone: $('emPhone').value.replace(/[^0-9]/g, ''),
      email: $('email').value.trim(),
      consents: {},
    };
    if (d.name.length < 2) errs.push('성명을 입력해 주세요.');
    if (!d.birth) errs.push('생년월일을 입력해 주세요.');
    else if (age(d.birth) < state.minAge) errs.push('만 ' + state.minAge + '세 미만은 온라인 계약이 불가합니다. 운영자에게 문의해 주세요.');
    if (!/^01\d{8,9}$/.test(d.phone)) errs.push('휴대폰 번호를 정확히 입력해 주세요.');
    if (!d.emergencyName || !d.emergencyRel || !/^0\d{8,10}$/.test(d.emergencyPhone)) errs.push('비상연락처(이름·관계·연락처)를 입력해 주세요.');
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errs.push('이메일 형식을 확인해 주세요.');
    if (!state.idPhoto) errs.push('신분증 사진을 첨부해 주세요.');
    var allChecked = true;
    $('consents').querySelectorAll('input').forEach(function (b) {
      d.consents[b.dataset.k] = b.checked;
      if (!b.checked) allChecked = false;
    });
    if (!allChecked) errs.push('확인 및 동의 항목에 모두 체크해 주세요.');
    if (!pad.isValid()) errs.push('서명란에 서명해 주세요.');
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
    if (!confirm('입력한 내용으로 계약서를 제출할까요?\n제출 후에는 수정할 수 없습니다.')) return;
    r.d.sign = pad.toPNG();
    r.d.idPhoto = state.idPhoto;
    $('overlayMsg').textContent = '제출 중입니다… (약 10초) 창을 닫지 마세요.';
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
    if (!API || /배포ID/.test(API)) return fail('설정 오류: config.js 의 API_URL 을 확인해 주세요.');
    if (!/^([A-Za-z0-9]{22}|[a-f0-9]{64})$/.test(token)) return fail('유효하지 않은 링크입니다. 운영자에게 받은 링크를 그대로 열어 주세요.');

    pad = new SignaturePad($('sig'));
    $('sigClear').addEventListener('click', function () { pad.clear(); });

    $('idFile').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (!f) return;
      compressImage(f).then(function (url) {
        state.idPhoto = url;
        $('idPreview').src = url; $('idPreview').hidden = false;
      }).catch(function (e) { alert(e.message); });
    });
    $('submitBtn').addEventListener('click', submit);
    ['phone', 'emPhone'].forEach(function (id) {
      $(id).addEventListener('input', function () { this.value = fmtPhone(this.value); });
    });

    api({ action: 'view' }).then(function (res) {
      $('bizName').textContent = res.business + ' 입실계약서';
      document.title = res.business + ' 입실계약서';
      if (res.submitted) return showDone(null);
      state.minAge = res.minAge || 19;
      $('summary').innerHTML = summaryHtml(res.contract);
      renderDoc(res.blocks || []);
      renderConsents(res.consents || {});
      show('vForm');
      pad.resize(); // 화면 표시 후 크기 재계산
    }).catch(function (e) { fail(e.message); });
  }

  init();
})();
