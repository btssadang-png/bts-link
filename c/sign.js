/* 서명패드 + 신분증 사진 압축 */
(function () {
  'use strict';

  /* ---------------- 서명패드 ---------------- */
  function SignaturePad(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.strokes = 0;
    this.length = 0;
    this.drawing = false;
    this.last = null;
    this.resize();
    var self = this;
    window.addEventListener('resize', function () { if (!self.strokes) self.resize(); });
    canvas.addEventListener('pointerdown', function (e) { self.down(e); });
    canvas.addEventListener('pointermove', function (e) { self.move(e); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
      canvas.addEventListener(ev, function () { self.drawing = false; });
    });
  }
  SignaturePad.prototype.resize = function () {
    var r = this.c.getBoundingClientRect();
    var dpr = Math.max(window.devicePixelRatio || 1, 1);
    this.c.width = Math.round(r.width * dpr);
    this.c.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.lineWidth = 2.6;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.strokeStyle = '#111';
  };
  SignaturePad.prototype.pos = function (e) {
    var r = this.c.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  SignaturePad.prototype.down = function (e) {
    e.preventDefault();
    this.c.setPointerCapture && this.c.setPointerCapture(e.pointerId);
    this.drawing = true;
    this.last = this.pos(e);
    this.strokes++;
    this.ctx.beginPath();
    this.ctx.arc(this.last.x, this.last.y, 1.2, 0, Math.PI * 2);
    this.ctx.fillStyle = '#111';
    this.ctx.fill();
  };
  SignaturePad.prototype.move = function (e) {
    if (!this.drawing) return;
    e.preventDefault();
    var p = this.pos(e);
    this.ctx.beginPath();
    this.ctx.moveTo(this.last.x, this.last.y);
    this.ctx.lineTo(p.x, p.y);
    this.ctx.stroke();
    this.length += Math.hypot(p.x - this.last.x, p.y - this.last.y);
    this.last = p;
  };
  SignaturePad.prototype.clear = function () {
    this.strokes = 0;
    this.length = 0;
    this.resize();
  };
  SignaturePad.prototype.isValid = function () { return this.length > 80; };
  /** 여백 잘라낸 PNG dataURL */
  SignaturePad.prototype.toPNG = function () {
    var w = this.c.width, h = this.c.height;
    var data = this.ctx.getImageData(0, 0, w, h).data;
    var minX = w, minY = h, maxX = 0, maxY = 0;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 0) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    if (maxX <= minX) return this.c.toDataURL('image/png');
    var pad = 12;
    minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
    maxX = Math.min(w, maxX + pad); maxY = Math.min(h, maxY + pad);
    var out = document.createElement('canvas');
    out.width = maxX - minX; out.height = maxY - minY;
    out.getContext('2d').drawImage(this.c, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
    return out.toDataURL('image/png');
  };

  /* ---------------- 신분증 사진 압축 ---------------- */
  var MAX_SIDE = 1600;
  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var s = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
          var c = document.createElement('canvas');
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = function () { reject(new Error('이미지를 열 수 없습니다.')); };
        img.src = reader.result;
      };
      reader.onerror = function () { reject(new Error('파일을 읽을 수 없습니다.')); };
      reader.readAsDataURL(file);
    });
  }

  window.SignaturePad = SignaturePad;
  window.compressImage = compressImage;
})();
