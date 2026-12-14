/* ─────────────────────────────────────────────────────────────
   이름·로고·한 줄 소개는 이 파일 한 곳에서 바꿉니다.
   모든 화면이 이 파일을 읽어 윗줄·바닥의 로고, 글자 이름, 한 줄 소개, 탭 제목, 탭 아이콘을 맞춥니다.
   (스크립트를 못 읽는 환경과 링크 미리보기용 문구는 각 HTML 안에도 같은 글자가 적혀 있으니,
    이름을 바꾸면 폴더 전체에서 옛 이름을 한 번에 찾아 바꾸세요.)
   ───────────────────────────────────────────────────────────── */
window.BRAND = {
  name: '순위판',                                   // 서비스 이름(임시)
  tagline: '동네 가게의 검색 순위를 하루 단위로 모아 보는 표',   // 한 줄 소개
  accent: 1,                                        // 이름에서 초록 칸에 담을 글자 번호(0부터). '순위판'이면 1 = '위'. -1 이면 칸 없음
  field: '#14d05f',                                 // 로고 칸 색
  ink: '#07130b'                                    // 칸 안 글자 색
};

(function () {
  'use strict';
  var B = window.BRAND;
  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs) {
    var e = document.createElementNS(NS, name);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function isWide(ch) { return /[ᄀ-ᇿ㄰-㆏가-힯一-鿿]/.test(ch); }
  function accentIndex(chars) {
    return (typeof B.accent === 'number' && B.accent >= 0 && B.accent < chars.length) ? B.accent : -1;
  }

  // 로고: 글자를 한 자씩 직접 배치한 SVG. 한 글자만 초록 칸 위에 올립니다.
  function logoSvg() {
    var chars = Array.from(B.name);
    var acc = accentIndex(chars);
    var CELL = 23, PAD = 4, FS = 23, cursor = 0, parts = [];
    chars.forEach(function (ch, i) {
      if (ch === ' ') { cursor += 8; return; }
      var w = isWide(ch) ? CELL : Math.round(CELL * 0.62);
      if (i === acc) {
        var tw = w + PAD * 2;
        parts.push(el('rect', { x: cursor, y: 2, width: tw, height: 28, rx: 6, fill: B.field }));
        var t1 = el('text', { x: cursor + tw / 2, y: 24.3, 'text-anchor': 'middle', 'font-size': FS, 'font-weight': 850, fill: B.ink });
        t1.textContent = ch;
        parts.push(t1);
        cursor += tw + 1;
      } else {
        var t2 = el('text', { x: cursor + w / 2, y: 24.3, 'text-anchor': 'middle', 'font-size': FS, 'font-weight': 850, fill: 'currentColor' });
        t2.textContent = ch;
        parts.push(t2);
        cursor += w;
      }
    });
    var total = Math.max(cursor, 24);
    var svg = el('svg', { 'class': 'wordmark-svg', viewBox: '0 0 ' + total + ' 32', width: total, height: 32, role: 'img', 'aria-label': B.name });
    parts.forEach(function (p) { svg.appendChild(p); });
    return svg;
  }

  // 탭 아이콘: 초록 바탕에 로고 칸 글자
  function faviconHref() {
    var chars = Array.from(B.name);
    var a = accentIndex(chars);
    var ch = chars[a >= 0 ? a : 0].replace(/[<>&"]/g, '');
    var svg = '<svg xmlns="' + NS + '" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="' + B.field + '"/>' +
      '<text x="16" y="23.4" text-anchor="middle" font-size="21" font-weight="800" fill="' + B.ink +
      '" font-family="Pretendard,Apple SD Gothic Neo,Malgun Gothic,sans-serif">' + ch + '</text></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  function setContent(sel, value) {
    var m = document.querySelector(sel);
    if (m) m.setAttribute('content', value);
  }

  function apply() {
    var i, nodes;
    nodes = document.querySelectorAll('[data-brand-logo]');
    for (i = 0; i < nodes.length; i++) {
      nodes[i].textContent = '';
      nodes[i].appendChild(logoSvg());
    }
    nodes = document.querySelectorAll('[data-brand="name"]');
    for (i = 0; i < nodes.length; i++) nodes[i].textContent = B.name;
    nodes = document.querySelectorAll('[data-brand="tagline"]');
    for (i = 0; i < nodes.length; i++) nodes[i].textContent = B.tagline;
    var t = document.querySelector('title[data-title]');
    if (t) document.title = t.getAttribute('data-title').replace('{name}', B.name);
    setContent('meta[name="description"]', B.tagline + ' — 구경용 시안(실제 서비스 아님)');
    setContent('meta[property="og:title"]', B.name + ' · 구경용 시안');
    var link = document.querySelector('link[rel~="icon"]');
    if (link) { link.setAttribute('href', faviconHref()); link.setAttribute('type', 'image/svg+xml'); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
