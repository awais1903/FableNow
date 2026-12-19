(function () {
  var grid = document.getElementById('video-grid');
  if (!grid) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function isFacebookUrl(url) {
    try {
      var u = new URL(url);
      return /(^|\.)facebook\.com$/.test(u.hostname) || u.hostname === 'fb.watch' || u.hostname === 'www.fb.com';
    } catch (e) { return false; }
  }

  function embedUrl(url) {
    return 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(url) +
      '&show_text=false&width=1280&autoplay=true';
  }

  // Modal player — video site par hi chalti hai
  var modal = document.createElement('div');
  modal.className = 'video-modal';
  modal.hidden = true;
  modal.innerHTML =
    '<div class="video-modal-backdrop" data-close></div>' +
    '<div class="video-modal-box" role="dialog" aria-modal="true" aria-label="Video player">' +
    '<button class="video-modal-close" data-close aria-label="Band karo">&times;</button>' +
    '<div class="video-modal-frame"></div>' +
    '<p class="video-modal-title"></p></div>';
  document.body.appendChild(modal);
  var frameBox = modal.querySelector('.video-modal-frame');
  var titleBox = modal.querySelector('.video-modal-title');

  function openPlayer(video) {
    titleBox.textContent = video.title || 'FableNow video';
    frameBox.innerHTML = '<iframe src="' + esc(embedUrl(video.url)) + '" title="' + esc(video.title || 'FableNow video') +
      '" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closePlayer() {
    modal.hidden = true;
    frameBox.innerHTML = '';
    document.body.style.overflow = '';
  }
  modal.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close')) closePlayer();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closePlayer();
  });

  function emptyState(msg) {
    grid.innerHTML = '<div class="video-empty"><p>' + esc(msg) + '</p></div>';
  }

  fetch('/videos.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var videos = Array.isArray(data) ? data : (data.videos || []);
      videos = videos.filter(function (v) { return v && v.url && isFacebookUrl(v.url); });
      if (!videos.length) { emptyState('Pehli video jald aa rahi hai — roz raat 7:30.'); return; }
      grid.innerHTML = '';
      videos.forEach(function (v) {
        var card = document.createElement('article');
        card.className = 'video-card';
        var thumb = v.thumbnail
          ? '<img src="' + esc(v.thumbnail) + '" alt="' + esc(v.title || 'FableNow video') + '" loading="lazy">'
          : '<img src="/assets/storyteller.jpg" alt="' + esc(v.title || 'FableNow video') + '" loading="lazy">';
        card.innerHTML =
          '<button class="video-thumb" type="button" aria-label="Play: ' + esc(v.title || 'FableNow video') + '">' +
          thumb + '<span class="play-btn" aria-hidden="true"></span></button>' +
          '<div class="video-meta"><h3>' + esc(v.title || 'FableNow video') + '</h3>' +
          (v.date ? '<p class="video-date">' + esc(v.date) + '</p>' : '') + '</div>';
        card.querySelector('.video-thumb').addEventListener('click', function () { openPlayer(v); });
        grid.appendChild(card);
      });
    })
    .catch(function () { emptyState('Pehli video jald aa rahi hai — roz raat 7:30.'); });
})();
