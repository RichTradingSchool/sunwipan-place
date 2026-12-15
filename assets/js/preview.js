/* 미리보기 화면: 검색어 고르기, 기간, 크게 움직인 날만 보기, 순위 흐름 그림, 날짜별 표.
   자료는 sample-data.js(지어낸 값)뿐이고, 바깥으로 보내는 것은 없습니다. */
(function () {
  'use strict';
  var S = window.SAMPLE, K = window.RankKit;
  if (!S || !K) return;
  var N = S.days;
  var st = { kw: 0, days: 30, moves: false };
  var BIG = 3;                                   // 하루에 이만큼 이상 움직인 날을 '크게 움직인 날'로 봅니다
  function $(id) { return document.getElementById(id); }
  function kw() { return S.keywords[st.kw]; }
  function start() { return N - st.days; }
  function moved(k, i) { return i > 0 && Math.abs(k.rank[i - 1] - k.rank[i]) >= BIG; }

  /* ── 검색어 탭 ── */
  function renderTabs() {
    var h = '';
    S.keywords.forEach(function (k, i) {
      var on = i === st.kw;
      h += '<button type="button" class="tab" role="tab" id="tab-' + i + '" aria-selected="' + on + '" aria-controls="view" tabindex="' + (on ? 0 : -1) +
        '" data-i="' + i + '">' + K.esc(k.name) + '<span class="tab-rank"><span class="fig">' + k.rank[N - 1] + '</span><small>위</small></span></button>';
    });
    $('tabs').innerHTML = h;
    if (window.MvKit) MvKit.ink($('tabs'), $('tab-' + st.kw));
  }

  /* ── 위쪽 요약 숫자 ── */
  function renderTally() {
    var k = kw(), s = start();
    var b0 = Math.max(0, s - 1);                  // 기간 첫 줄의 변화량까지 합치려고 하루 앞을 기준으로 잡습니다
    var gain = k.rank[b0] - k.rank[N - 1];
    var items = [
      { n: k.rank[N - 1] + '위', t: '지금 순위', on: true },
      { n: (gain > 0 ? '▲' + gain : gain < 0 ? '▼' + (-gain) : '–'), t: '이 기간 순위 변화' },
      { n: '+' + (S.visitor[N - 1] - S.visitor[b0]), t: '늘어난 방문자 리뷰' },
      { n: '+' + (S.save[N - 1] - S.save[b0]), t: '늘어난 저장' }
    ];
    $('tally').innerHTML = items.map(function (it, n) {
      return '<div class="tally-item' + (it.on ? ' is-now' : '') + '" style="--i:' + n + '"><b>' + it.n + '</b><span>' + it.t + '</span></div>';
    }).join('');
    if (window.MvKit) MvKit.count($('tally').querySelectorAll('b'), 'tally');
  }

  /* ── 순위 흐름 그림 ── */
  var geo = null;
  function niceStep(raw) {
    var steps = [1, 2, 5, 10, 20, 50];
    for (var i = 0; i < steps.length; i++) if (steps[i] >= raw) return steps[i];
    return 100;
  }
  function renderChart(animate) {
    var box = $('chart'), k = kw(), s = start();
    var vals = k.rank.slice(s);
    var W = Math.max(300, box.clientWidth || 900), H = W < 520 ? 240 : 310;
    var m = { l: 46, r: 62, t: 20, b: 32 };
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var yMin = Math.max(1, lo - 1), yMax = hi + 1;
    if (yMax - yMin < 4) yMax = yMin + 4;
    var innerW = W - m.l - m.r, innerH = H - m.t - m.b;
    function x(j) { return m.l + (vals.length === 1 ? 0 : j * innerW / (vals.length - 1)); }
    function y(r) { return m.t + (r - yMin) / (yMax - yMin) * innerH; }

    var g = '';
    var step = niceStep((yMax - yMin) / 4);
    for (var t = Math.ceil(yMin / step) * step; t <= yMax; t += step) {
      g += '<line class="chart-grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(t).toFixed(1) + '" y2="' + y(t).toFixed(1) + '"/>' +
        '<text class="chart-label" x="' + (m.l - 10) + '" y="' + (y(t) + 4).toFixed(1) + '" text-anchor="end">' + t + '위</text>';
    }
    var ticks = Math.min(5, vals.length), xl = '';
    for (var q = 0; q < ticks; q++) {
      var j = Math.round(q * (vals.length - 1) / (ticks - 1 || 1));
      xl += '<text class="chart-label" x="' + x(j).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + (q === 0 ? 'start' : q === ticks - 1 ? 'end' : 'middle') + '">' + K.md(K.dateOf(s + j)) + '</text>';
    }
    var d = 'M' + vals.map(function (r, j2) { return x(j2).toFixed(1) + ' ' + y(r).toFixed(1); }).join(' L');
    var dots = '', dn = 0;
    vals.forEach(function (r, j2) { if (moved(k, s + j2)) dots += '<circle class="chart-dot" style="--i:' + (dn++) + '" cx="' + x(j2).toFixed(1) + '" cy="' + y(r).toFixed(1) + '" r="6"/>'; });
    var lastX = x(vals.length - 1), lastY = y(vals[vals.length - 1]);
    var area = d + ' L' + lastX.toFixed(1) + ' ' + (H - m.b) + ' L' + x(0).toFixed(1) + ' ' + (H - m.b) + ' Z';
    var end = '<circle class="chart-ping" cx="' + lastX.toFixed(1) + '" cy="' + lastY.toFixed(1) + '" r="6.5"/>' +
      '<circle class="chart-end" cx="' + lastX.toFixed(1) + '" cy="' + lastY.toFixed(1) + '" r="6.5"/>' +
      '<text class="chart-now" x="' + (lastX + 12).toFixed(1) + '" y="' + (lastY + 5).toFixed(1) + '">' + vals[vals.length - 1] + '위</text>';
    var summary = K.esc(k.name) + ' 최근 ' + st.days + '일 순위 변화, ' + vals[0] + '위에서 ' + vals[vals.length - 1] + '위';

    box.classList.toggle('is-draw', animate === true);   // 고르거나 바꿀 때만 선이 그려지고, 창 크기만 바뀔 땐 그대로 다시 그립니다
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + summary + '">' +
      '<defs><linearGradient id="mv-cwash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--flow);stop-opacity:.26"/><stop offset="1" style="stop-color:var(--flow);stop-opacity:0"/></linearGradient></defs>' +
      g + xl +
      '<path class="chart-area" fill="url(#mv-cwash)" d="' + area + '"/>' +
      '<line class="chart-guide" id="hover-line" x1="0" x2="0" y1="' + m.t + '" y2="' + (H - m.b) + '"/>' +
      '<path class="chart-line" pathLength="1" d="' + d + '"/>' + dots + end + '</svg><div class="tip" id="tip"></div>';
    geo = { W: W, m: m, innerW: innerW, n: vals.length, x: x, y: y, s: s, k: k };
    $('chart-title').textContent = k.name + ' · 최근 ' + st.days + '일 순위 변화';
  }
  function hover(ev) {
    if (!geo) return;
    var svg = $('chart').querySelector('svg');
    if (!svg) return;
    var rect = svg.getBoundingClientRect();
    var scale = rect.width / geo.W;
    var px = (ev.clientX - rect.left) / scale;
    var j = Math.round((px - geo.m.l) / geo.innerW * (geo.n - 1));
    j = Math.max(0, Math.min(geo.n - 1, j));
    var i = geo.s + j, k = geo.k;
    var line = $('hover-line'), tip = $('tip');
    line.setAttribute('x1', geo.x(j)); line.setAttribute('x2', geo.x(j)); line.style.opacity = 1;
    var dd = K.dateOf(i);
    var dl = i > 0 ? k.rank[i - 1] - k.rank[i] : 0;
    tip.innerHTML = K.md(dd) + ' (' + K.wk(dd) + ') · <b>' + k.rank[i] + '위</b>' + (dl ? (dl > 0 ? ' ▲' + dl : ' ▼' + (-dl)) : '') +
      '<br>방문자 리뷰 +' + (i > 0 ? S.visitor[i] - S.visitor[i - 1] : 0);
    tip.style.left = (geo.x(j) * scale) + 'px';
    tip.style.top = (geo.y(k.rank[i]) * scale) + 'px';
    tip.style.opacity = 1;
  }
  function leave() {
    var line = $('hover-line'), tip = $('tip');
    if (line) line.style.opacity = 0;
    if (tip) tip.style.opacity = 0;
  }

  /* ── 날짜별 표 ── */
  function cell(series, i, big) {
    var add = i > 0 ? series[i] - series[i - 1] : null;
    return '<td>' + K.nf(series[i]) + (add == null ? '' : '<span class="sub' + (add >= big ? ' burst' : '') + '">+' + add + '</span>') + '</td>';
  }
  function renderTable() {
    var k = kw(), s = start(), rows = '', shown = 0, big = 0;
    for (var i = N - 1; i >= s; i--) {
      var mv = moved(k, i);
      if (mv) big++;
      if (st.moves && !mv) continue;
      shown++;
      var dd = K.dateOf(i);
      rows += '<tr' + (mv ? ' data-move' : '') + ' style="--i:' + Math.min(shown - 1, 30) + '"><td><span class="day-n">' + K.md(dd) + '</span><span class="day-w">' + K.wk(dd) + '요일' + (i === N - 1 ? ' · 오늘' : '') + '</span></td>' +
        '<td><span class="fig rk">' + k.rank[i] + '</span>위</td>' +
        '<td>' + K.deltaHtml(i > 0 ? k.rank[i - 1] : null, k.rank[i]) + '</td>' +
        cell(S.blog, i, 5) + cell(S.visitor, i, 8) + cell(S.save, i, 10) +
        '<td>' + K.nf(K.volumeOn(k, i)) + '</td>' + cell(k.shops, i, 5) + '</tr>';
    }
    $('log-body').innerHTML = rows || '<tr><td colspan="8">이 기간에는 크게 움직인 날이 없어요.</td></tr>';
    $('log-count').textContent = st.moves
      ? '크게 움직인 날 ' + shown + '일만 보여 줘요 (' + BIG + '계단 이상)'
      : st.days + '일 중 ' + big + '일은 ' + BIG + '계단 이상 움직였어요. 초록색으로 칠한 날이에요.';
  }

  function all() { renderTabs(); renderTally(); renderChart(true); renderTable(); }

  /* ── 눌렀을 때 ── */
  function pickTab(i, focus) {
    st.kw = i;
    all();
    if (focus) $('tab-' + i).focus();
  }
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('.tab');
    if (b) pickTab(+b.getAttribute('data-i'), false);
  });
  $('tabs').addEventListener('keydown', function (e) {
    var n = S.keywords.length, i = st.kw;
    if (e.key === 'ArrowRight') { e.preventDefault(); pickTab((i + 1) % n, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); pickTab((i + n - 1) % n, true); }
    else if (e.key === 'Home') { e.preventDefault(); pickTab(0, true); }
    else if (e.key === 'End') { e.preventDefault(); pickTab(n - 1, true); }
  });
  $('seg').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-days]');
    if (!b) return;
    st.days = +b.getAttribute('data-days');
    var bs = $('seg').querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(bs[i] === b));
    if (window.MvKit) MvKit.pill($('seg'), b);
    all();
  });
  $('only-moves').addEventListener('change', function (e) { st.moves = e.target.checked; renderTable(); });
  var cb = $('chart');
  cb.addEventListener('pointerdown', hover);
  cb.addEventListener('pointermove', hover);
  // 손가락으로 누른 값은 떼어도 남겨 두고, 다른 곳을 누르면 지웁니다
  cb.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') leave(); });
  document.addEventListener('pointerdown', function (e) { if (!cb.contains(e.target)) leave(); });

  // 탭 밑줄과 기간 단추의 선택 표시는 글꼴이 바뀌거나 폭이 달라질 때 제자리로 다시 맞춥니다
  function placeMarks(instant) {
    if (!window.MvKit) return;
    MvKit.ink($('tabs'), $('tab-' + st.kw), instant);
    MvKit.pill($('seg'), $('seg').querySelector('[aria-pressed="true"]'), instant);
  }
  var lastW = 0, raf = 0;
  function onSize() {
    var w = cb.clientWidth;
    if (w === lastW) return;
    lastW = w;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { renderChart(false); placeMarks(true); });
  }
  if (window.ResizeObserver) new ResizeObserver(onSize).observe(cb); else window.addEventListener('resize', onSize);

  all();
  lastW = cb.clientWidth;                          // 처음 그린 폭을 기억해 두면 바로 다시 그리며 연출이 끊기지 않아요
  placeMarks(false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeMarks(true); });
})();
