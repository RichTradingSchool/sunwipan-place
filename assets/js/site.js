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
      h += '<li style="--i:' + (N - 1 - i) + '"><span class="d">' + md(dateOf(i)) + '</span><span class="r">' + k0.rank[i] + '위</span>' +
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
    var ex = +last[0] - 2, area = d + ' L' + W + ' ' + H + ' L0 ' + H + ' Z';
    h += '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="최근 30일 순위 변화, ' +
      k0.rank[0] + '위에서 ' + k0.rank[N - 1] + '위로 올랐어요">' +
      '<defs><linearGradient id="mv-wash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--field);stop-opacity:.4"/><stop offset="1" style="stop-color:var(--field);stop-opacity:0"/></linearGradient></defs>' +
      '<path class="spark-area" fill="url(#mv-wash)" d="' + area + '"/>' +
      '<path class="spark-line" pathLength="1" d="' + d + '"/>' +
      '<circle class="spark-ping" cx="' + ex + '" cy="' + last[1] + '" r="3.6"/>' +
      '<circle class="spark-end" cx="' + ex + '" cy="' + last[1] + '" r="3.6"/></svg>';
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

/* motion:v1 — 첫 화면 연출, 스크롤하면 나타나기, 숫자 올라가기, 마우스 따라 움직이기.
   '동작 줄이기'를 켠 기기에서는 아무것도 하지 않고 처음부터 끝 모습 그대로 보여 줍니다.
   화면의 글자와 숫자는 그대로고, 움직임은 보기 좋게 꾸미는 데만 씁니다. */
(function () {
  'use strict';
  function noop() {}
  var kit = window.MvKit = { on: false, count: noop, ink: noop, pill: noop, revealAll: noop };
  var root = document.documentElement;
  var mq = window.matchMedia;
  if (!mq || mq('(prefers-reduced-motion: reduce)').matches) return;
  kit.on = true;
  var fine = mq('(hover: hover) and (pointer: fine)').matches;
  var S = window.SAMPLE, K = window.RankKit;
  var N = S ? S.days : 0;
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function all(sel) { return [].slice.call(document.querySelectorAll(sel)); }

  try {
    /* ── 숫자가 올라가는(내려가는) 움직임 ── */
    var parts = function (txt) {
      var m = /^([^\d]*)(\d[\d,]*)([\s\S]*)$/.exec(txt);
      return m ? { pre: m[1], num: parseInt(m[2].replace(/,/g, ''), 10), comma: m[2].indexOf(',') >= 0, post: m[3] } : null;
    };
    var roll = function (el, from, delay, dur, done) {
      var end = el.textContent, p = parts(end);
      if (!p || from === p.num) return;
      var put = function (v) { el.textContent = p.pre + (p.comma ? v.toLocaleString('ko-KR') : v) + p.post; };
      put(from);                                   // 시작 값을 먼저 보여 줘서 끝 값이 잠깐 번쩍이지 않게 합니다
      var t0 = null;
      var step = function (ts) {
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur);
        put(Math.round(from + (p.num - from) * ease(k)));
        if (k < 1) requestAnimationFrame(step);
        else { el.textContent = end; if (done) done(); }
      };
      setTimeout(function () { requestAnimationFrame(step); }, delay || 0);
    };
    var counted = {};
    kit.count = function (nodes, key) {              // 미리보기 위쪽 요약 숫자: 이전 값에서 새 값으로
      var prev = counted[key] || [], next = [];
      for (var n = 0; n < nodes.length; n++) {
        var p = parts(nodes[n].textContent);
        next[n] = p ? p.num : null;
        if (p) roll(nodes[n], prev[n] != null ? prev[n] : 0, 0, 750);
      }
      counted[key] = next;
    };

    /* ── 선택 표시가 미끄러져 움직이는 탭·기간 단추 ── */
    var spot = {};
    var slide = function (box, active, cls, instant) {
      if (!box || !active) return;
      var bar = box.querySelector('.' + cls);
      if (!bar) {
        bar = document.createElement('i');
        bar.className = cls;
        bar.setAttribute('aria-hidden', 'true');
        box.appendChild(bar);
      }
      var key = box.id || cls, x = active.offsetLeft, w = active.offsetWidth;
      var was = spot[key] && !instant ? spot[key] : { x: x, w: w };
      bar.style.transition = 'none';
      bar.style.transform = 'translateX(' + was.x + 'px)';
      bar.style.width = was.w + 'px';
      void bar.offsetWidth;                         // 옛 자리를 먼저 칠한 다음
      bar.style.transition = '';
      bar.style.transform = 'translateX(' + x + 'px)';
      bar.style.width = w + 'px';
      spot[key] = { x: x, w: w };
      box.classList.add(cls === 'mv-ink' ? 'has-ink' : 'has-pill');
    };
    kit.ink = function (box, active, instant) { slide(box, active, 'mv-ink', instant); };
    kit.pill = function (box, active, instant) { slide(box, active, 'mv-pill', instant); };

    /* ── 스크롤하면 나타나기 ── */
    var SEL = '.sec-head, .six-cell, .scene, .step, .qa details, .note-eg, .closing .wrap > *, .entry, .case, .points li, .facts li, .doc-sec > h2, .doc-cta, .log-wrap';
    var reveal = function (el) {
      if (el.classList.contains('mv-in')) return;
      var d = 0;
      if (el.parentNode) {                          // 같은 줄에 나란히 있는 칸끼리만 조금씩 시차를 둡니다
        var mates = [].filter.call(el.parentNode.children, function (s) {
          return s.matches(SEL) && Math.abs(s.offsetTop - el.offsetTop) < 8;
        });
        d = Math.min(mates.indexOf(el), 4) * 0.1;
      }
      el.style.setProperty('--d', d + 's');
      el.classList.add('mv-in');
      if (S && el.classList.contains('six-cell')) {
        var b = el.querySelector('b[data-eg]');
        if (b) roll(b, b.getAttribute('data-eg') === 'rank' ? S.keywords[0].rank[0] : 0, 380 + d * 1000, 1300);
      }
    };
    var targets = all(SEL);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          reveal(e.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      targets.forEach(function (t) { io.observe(t); });
    } else {
      targets.forEach(reveal);
    }
    kit.revealAll = function () { all(SEL).forEach(reveal); };

    /* ── 윗줄: 스크롤하면 그림자가 생기고 읽은 만큼 초록 줄이 차오릅니다 ── */
    var top = document.querySelector('.topbar');
    if (top) {
      var prog = document.createElement('i');
      prog.className = 'mv-prog';
      prog.setAttribute('aria-hidden', 'true');
      top.appendChild(prog);
      var busy = false;
      var paint = function () {
        busy = false;
        var y = window.pageYOffset || 0, h = root.scrollHeight - window.innerHeight;
        prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0).toFixed(4) + ')';
        top.classList.toggle('is-scrolled', y > 6);
      };
      window.addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(paint); } }, { passive: true });
      paint();
    }

    /* ── 첫 화면: 날 판 옆 알약, 흐르는 띠, 순위 숫자 내려오기 ── */
    var board = document.getElementById('board');
    var opener = document.querySelector('.opener');
    var tile = board && board.querySelector('.rank-tile');
    if (S && K && tile && N > 5) {
      var k0 = S.keywords[0], V = S.visitor, SV = S.save, SH = k0.shops;
      var bi = 1, si = 1;                             // 방문자가 가장 많이 늘어난 날, 업체가 가장 많이 늘어난 날
      for (var i = 2; i < N; i++) {
        if (V[i] - V[i - 1] > V[bi] - V[bi - 1]) bi = i;
        if (SH[i] - SH[i - 1] > SH[si] - SH[si - 1]) si = i;
      }
      var rg = k0.rank[bi - 1] - k0.rank[bi];
      var chips = [];
      if (rg > 0) chips.push(['mv-c1', '순위 ▲' + rg]);
      chips.push(['mv-c2', '방문자 +' + (V[bi] - V[bi - 1])], ['mv-c3', '저장 +' + (SV[bi] - SV[bi - 1])], ['mv-c4', '업체 +' + (SH[si] - SH[si - 1])]);
      board.insertAdjacentHTML('beforeend', chips.map(function (c, n) {
        return '<span class="mv-chip ' + c[0] + '" aria-hidden="true" style="--i:' + n + '">' + K.esc(c[1]) + '</span>';
      }).join(''));

      roll(tile, k0.rank[0], 700, 1800, function () { tile.classList.add('mv-land'); });

      var its = [];
      S.keywords.forEach(function (k) {
        var a = k.rank[0], b = k.rank[N - 1];
        its.push(K.esc(k.name) + ' <b>' + a + '위 → ' + b + '위</b> <em class="mv-rs">' + (a >= b ? '▲' + (a - b) : '▼' + (b - a)) + '</em>');
      });
      var gain = function (label, arr, unit) {
        its.push(label + ' <b>' + K.nf(arr[0]) + ' → ' + K.nf(arr[N - 1]) + unit + '</b> <em>+' + K.nf(arr[N - 1] - arr[0]) + '</em>');
      };
      gain('방문자 리뷰', V, '');
      gain('저장', SV, '');
      gain('블로그 리뷰', S.blog, '');
      gain('경쟁 업체', SH, '곳');
      its.push('이 숫자들은 모두 지어낸 예시예요');
      var one = its.map(function (t) { return '<span class="mv-it">' + t + '</span>'; }).join('');
      var tape = document.createElement('div');
      tape.className = 'mv-tape';
      tape.setAttribute('aria-hidden', 'true');
      tape.innerHTML = '<div class="mv-tape-win"><div class="mv-belt">' + one + one + '</div></div>';
      if (opener && opener.parentNode) opener.parentNode.insertBefore(tape, opener.nextSibling);
    }

    /* ── 마우스를 따라 살짝 움직이기(마우스가 있는 기기에서만) ── */
    if (fine) {
      if (opener) {
        var px = 0, py = 0, wait = false;
        opener.addEventListener('pointermove', function (e) {
          if (e.pointerType === 'touch') return;
          var r = opener.getBoundingClientRect();
          px = (e.clientX - r.left) / r.width * 2 - 1;
          py = (e.clientY - r.top) / r.height * 2 - 1;
          if (wait) return;
          wait = true;
          requestAnimationFrame(function () {
            wait = false;
            opener.style.setProperty('--mx', px.toFixed(3));
            opener.style.setProperty('--my', py.toFixed(3));
          });
        });
        opener.addEventListener('pointerleave', function () {
          opener.style.setProperty('--mx', '0');
          opener.style.setProperty('--my', '0');
        });
      }
      var pull = all('.go-row .tap, .closing .tap, .doc-cta .tap');
      if (pull.length) {
        var last = null, queued = false;
        document.addEventListener('pointermove', function (e) {
          last = e;
          if (queued) return;
          queued = true;
          requestAnimationFrame(function () {
            queued = false;
            pull.forEach(function (el) {
              var r = el.getBoundingClientRect(), dx = last.clientX - (r.left + r.width / 2), dy = last.clientY - (r.top + r.height / 2);
              if (Math.sqrt(dx * dx + dy * dy) < Math.max(r.width, r.height) * 0.9) el.style.translate = (dx * 0.18).toFixed(1) + 'px ' + (dy * 0.28).toFixed(1) + 'px';
              else if (el.style.translate) el.style.translate = '';
            });
          });
        }, { passive: true });
      }
    }
    root.classList.add('mv-ok');
  } catch (err) {
    root.classList.remove('mv-js');                  // 어디서 막히면 숨긴 것 없이 그대로 보여 줍니다
    if (window.console) console.error('motion', err);
  }
})();
