/* 직접 그린 선 아이콘(24칸 격자, 선 굵기 1.8). 가져온 그림은 없습니다.
   사용: <span class="ic" data-icon="rank"></span> */
(function () {
  var P = {
    rank: '<path d="M3 20.5h18"/><path d="M4.5 20.5v-7h4.6v7"/><path d="M9.1 20.5V5.5h5.8v15"/><path d="M14.9 20.5v-10h4.6v10"/>',
    blog: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14.5 3.5V8H19"/><path d="M9 12.5h7M9 16h7"/>',
    visitor: '<path d="M4 5.5h16v11H11.5L7.5 20.5v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    save: '<path d="M7 3.5h10v17l-5-4.2-5 4.2z"/>',
    volume: '<circle cx="10.5" cy="10.5" r="6.3"/><path d="M15.3 15.3l5.2 5.2"/><path d="M8 12.8v-2.2M10.5 12.8V8.4M13 12.8v-3.4"/>',
    shops: '<path d="M3.5 20.5h17"/><path d="M5 20.5V9.5l5.5-2.7v13.7"/><path d="M10.5 20.5V4l8.5 3.6v12.9"/><path d="M13.5 11h2.8M13.5 15h2.8"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10.2h16M8.5 3.5v4M15.5 3.5v4"/>',
    arrow: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.8l4.4 4.4L19 7.6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.4v.2"/>',
    download: '<path d="M12 4v11M7 10.8l5 5 5-5M5 20h14"/>',
    flow: '<path d="M4 17l5-5 4 3 7-8"/><path d="M15 7h5v5"/>'
  };
  function svg(name) {
    var body = P[name];
    if (!body) return '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }
  window.iconSvg = svg;
  function fill() {
    var nodes = document.querySelectorAll('[data-icon]');
    for (var i = 0; i < nodes.length; i++) nodes[i].innerHTML = svg(nodes[i].getAttribute('data-icon'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill);
  else fill();
})();
