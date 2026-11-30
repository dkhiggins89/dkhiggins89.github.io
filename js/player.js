// Swaps the browser's own audio controls for a small player in the site's style.
// Without JavaScript the page keeps the native <audio controls>.
(function () {
  function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  document.querySelectorAll('figure.listen audio').forEach(function (a) {
    var total = parseFloat(a.dataset.duration) || 0;
    var p = document.createElement('div');
    p.className = 'player';
    p.innerHTML =
      '<button type="button" class="pp" aria-label="Play preview">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5.5v13l10.5-6.5z"/>' +
      '<path class="i-pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button>' +
      '<input type="range" class="seek" min="0" step="0.1" value="0" aria-label="Position in preview">' +
      '<span class="t" aria-hidden="true"></span>';
    var btn = p.querySelector('.pp'), seek = p.querySelector('.seek'), t = p.querySelector('.t');
    var cap = a.getAttribute('aria-labelledby');
    if (cap) btn.setAttribute('aria-describedby', cap);

    function draw() {
      var d = a.duration && isFinite(a.duration) ? a.duration : total;
      var c = a.currentTime || 0;
      seek.max = d || 1;
      if (!seek.matches(':active')) seek.value = c;
      seek.style.setProperty('--p', (d ? (c / d) * 100 : 0) + '%');
      seek.setAttribute('aria-valuetext', fmt(c) + ' of ' + fmt(d));
      t.textContent = fmt(c) + ' / ' + fmt(d);
    }
    function state() {
      var on = !a.paused && !a.ended;
      p.classList.toggle('on', on);
      btn.setAttribute('aria-label', on ? 'Pause preview' : 'Play preview');
    }
    btn.addEventListener('click', function () { a.paused ? a.play() : a.pause(); });
    seek.addEventListener('input', function () {
      a.currentTime = parseFloat(seek.value);
      draw();
    });
    ['play', 'pause', 'ended'].forEach(function (ev) { a.addEventListener(ev, state); });
    ['timeupdate', 'loadedmetadata', 'seeked', 'ended'].forEach(function (ev) { a.addEventListener(ev, draw); });

    a.controls = false;
    a.after(p);
    draw();
  });
})();
