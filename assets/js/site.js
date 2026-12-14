/* 공통 동작: 알림창, 좁은 화면 메뉴, 입력·내려받기 막기, 첫 화면의 날짜 판과 예시 값.
   서버로 보내는 코드는 없습니다. 입력한 내용은 어디에도 저장하지 않습니다. */
(function () {
  'use strict';
  var S = window.SAMPLE;

  /* ── 작은 도우미 함수(미리보기 화면에서도 씁니다) ── */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function nf(n) { return Number(n).toLocaleString('ko-KR'); }
  var N = S ? S.days : 0;
  var base = new Date();
  base.setHours(0, 0, 0, 0);
  function dateOf(i) { var d = new Date(base.getTime()); d.setDate(d.getDate() - (N - 1 - i)); return d; }
  function md(d) { return pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }
  function wk(d) { return '일월화수목금토'.charAt(d.getDay()); }
  // 월 검색량은 달이 바뀔 때만 달라집니다. volume = [이번 달, 지난달, 지지난달]
  function volumeOn(k, i) {
    var d = dateOf(i);
    var ago = (base.getFullYear() * 12 + base.getMonth()) - (d.getFullYear() * 12 + d.getMonth());
    return k.volume[Math.max(0, Math.min(ago, k.volume.length - 1))];
  }
  function deltaHtml(prev, cur) {
    if (prev == null) return '<span class="delta flat">–</span>';
    var d = prev - cur;                      // 숫자가 줄면 순위가 오른 것
    if (d > 0) return '<span class="delta rise">▲' + d + '</span>';
    if (d < 0) return '<span class="delta fall">▼' + (-d) + '</span>';
    return '<span class="delta flat">–</span>';
  }

  /* ── 알림창 ── */
  var toastEl, toastTimer;
  function toast(msg) {
    toastEl = toastEl || document.getElementById('toast');
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4600);
  }

  window.RankKit = { esc: esc, nf: nf, md: md, wk: wk, dateOf: dateOf, volumeOn: volumeOn, deltaHtml: deltaHtml, toast: toast };

  /* ── 좁은 화면 메뉴 ── */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('menu');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.hasAttribute('data-open');
      if (open) nav.removeAttribute('data-open'); else nav.setAttribute('data-open', '');
      burger.setAttribute('aria-expanded', String(!open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) {
        nav.removeAttribute('data-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ── 입력·내려받기 막기: 안내만 띄우고 아무것도 남기거나 내보내지 않습니다 ── */
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.matches || !f.matches('form[data-demo]')) return;
    e.preventDefault();
    if (f.reset) f.reset();
    toast(f.getAttribute('data-demo') || '시안이라서 입력한 내용은 저장되지 않아요.');
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-blocked]');
    if (!b) return;
    e.preventDefault();
    toast(b.getAttribute('data-blocked'));
  });

  if (!S) return;

  /* ── 여섯 칸의 예시 값 ── */
  var k0 = S.keywords[0];
  var eg = {
    rank: k0.rank[N - 1] + '위',
    blog: nf(S.blog[N - 1]),
    visitor: nf(S.visitor[N - 1]),
    save: nf(S.save[N - 1]),
    volume: nf(volumeOn(k0, N - 1)),
    shops: nf(k0.shops[N - 1])
  };
  var egNodes = document.querySelectorAll('[data-eg]');
  for (var a = 0; a < egNodes.length; a++) {
    var v = eg[egNodes[a].getAttribute('data-eg')];
    if (v != null) egNodes[a].textContent = v;
  }

  /* ── 첫 화면 오른쪽 날짜 판 ── */
  var board = document.getElementById('board');
  if (board) {
    var h = '<div class="board-head"><span><b>' + esc(S.store) + '</b> · ' + esc(k0.name) + '</span><span class="tag-ex">예시</span></div>';
    var gain = k0.rank[0] - k0.rank[N - 1];
    h += '<div class="board-now"><div class="rank-tile fig">' + k0.rank[N - 1] + '</div>' +
      '<p><strong>오늘 ' + k0.rank[N - 1] + '위</strong>' + (N - 1) + '일 전 ' + k0.rank[0] + '위에서 ' +
      (gain >= 0 ? gain + '계단 올랐어요' : (-gain) + '계단 내려왔어요') + '</p></div>';
    h += '<ul class="board-rows">';
    for (var i = N - 1; i >= N - 5; i--) {
      h += '<li><span class="d">' + md(dateOf(i)) + '</span><span class="r">' + k0.rank[i] + '위</span>' +
        deltaHtml(k0.rank[i - 1], k0.rank[i]) +
        '<span class="m">방문자 <em>+' + (S.visitor[i] - S.visitor[i - 1]) + '</em></span>' +
        '<span class="m">저장 <em>+' + (S.save[i] - S.save[i - 1]) + '</em></span></li>';
    }
    h += '</ul>';
    // 30일 순위 흐름(작은 선)
    var W = 400, H = 54, lo = Math.min.apply(null, k0.rank), hi = Math.max.apply(null, k0.rank), pts = [];
    for (var j = 0; j < N; j++) {
      pts.push([(j * W / (N - 1)).toFixed(1), (6 + (k0.rank[j] - lo) / (hi - lo) * (H - 12)).toFixed(1)]);
    }
    var d = 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L');
    var last = pts[pts.length - 1];
    h += '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="최근 30일 순위 변화, ' +
      k0.rank[0] + '위에서 ' + k0.rank[N - 1] + '위로 올랐어요"><path d="' + d + '"/><circle cx="' + (+last[0] - 2) + '" cy="' + last[1] + '" r="3.6"/></svg>';
    h += '<div class="board-foot">지어낸 예시 · 선이 위쪽일수록 높은 순위</div>';
    board.innerHTML = h;
  }

  /* ── 장면 표 ── */
  var scenes = document.querySelectorAll('.scene[data-center]');
  var labels = { blog: '블로그 리뷰', visitor: '방문자 리뷰', shops: '업체 수' };
  for (var s = 0; s < scenes.length; s++) {
    var sc = scenes[s];
    var c = +sc.getAttribute('data-center');
    var key = sc.getAttribute('data-metric');
    var series = key === 'shops' ? k0.shops : S[key];
    var t = '<thead><tr><th>날짜</th><th>순위</th><th>' + labels[key] + '</th></tr></thead><tbody>';
    for (var r = c - 1; r <= c + 1; r++) {
      t += '<tr' + (r === c ? ' class="hit"' : '') + '><td>' + md(dateOf(r)) + '</td><td class="rk">' + k0.rank[r] + '위</td><td>' +
        nf(series[r]) + ' <small>(+' + (series[r] - series[r - 1]) + ')</small></td></tr>';
    }
    sc.querySelector('table').innerHTML = t + '</tbody>';
  }
})();
