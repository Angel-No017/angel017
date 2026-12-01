/* =========================================================
   全站共用腳本（原生 JS，無框架）
   1. 移動端導航菜單
   2. 當前頁面導航高亮
   3. 滾動淡入動畫
   4. 作品分類篩選（僅作品集頁使用）
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- 1. 移動端導航菜單 ---------- */
  var toggle = document.querySelector('.nav__toggle');
  var links = document.querySelector('.nav__links');

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      toggle.classList.toggle('is-open');
      links.classList.toggle('is-open');
    });

    // 點擊菜單裡的鏈接後自動收起（手機端體驗）
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        toggle.classList.remove('is-open');
        links.classList.remove('is-open');
      });
    });
  }

  /* ---------- 2. 當前頁面導航高亮 ---------- */
  // 根據文件名自動給對應導航項加 .is-active
  var current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    if (href === current || (current === '' && href === 'index.html')) {
      a.classList.add('is-active');
    }
  });

  /* ---------- 3. 滾動淡入動畫 ---------- */
  var revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // 只播放一次
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    // 老舊瀏覽器直接顯示，不隱藏內容
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

  /* ---------- 4. 作品分類篩選 ---------- */
  // 用法：給篩選按鈕加 data-filter="wallpaper"，
  // 給作品卡片加 data-category="wallpaper"，值一致即可。
  // 可選分類：illustration 插畫 / wallpaper 壁紙 / avatar 頭像 /
  //          bust 半身 / design 設計 / other 其他（可多個，空格隔開）
  var filterButtons = document.querySelectorAll('.filter-btn');
  var workCards = document.querySelectorAll('.work-card');
  var currentFilter = 'all';

  function updateSectionVideos(filter) {
    document.querySelectorAll('.work-card[data-category~="other"] video').forEach(function (video) {
      if (filter === 'other') {
        var playPromise = video.play();
        if (playPromise && playPromise.catch) playPromise.catch(function () {});
      } else {
        video.pause();
      }
    });
  }

  if (filterButtons.length && workCards.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        currentFilter = filter;

        filterButtons.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');

        workCards.forEach(function (card) {
          var category = card.getAttribute('data-category') || '';
          var show = filter === 'all' || category.indexOf(filter) !== -1;
          card.style.display = show ? '' : 'none';
        });

        updateSectionVideos(filter);
      });
    });
  }

  /* ---------- 4.1 作品瀏覽方式切換 ---------- */
  var viewToggle = document.getElementById('viewToggle');
  var workGrid = document.querySelector('.work-grid');

  if (viewToggle && workGrid) {
    viewToggle.addEventListener('click', function () {
      var compact = workGrid.classList.toggle('is-compact');
      var label = compact ? '切換為大圖預覽' : '切換為多列預覽';

      workCards.forEach(function (card) { card.style.removeProperty('--span'); });
      viewToggle.setAttribute('aria-pressed', compact ? 'true' : 'false');
      viewToggle.setAttribute('aria-label', label);
      viewToggle.setAttribute('title', label);
    });
  }

  /* ---------- 5. 圖片燈箱：點擊作品圖彈出大圖 ---------- */
  // 頁面裡的每個 .media 都會自動變成可點擊的圖片槽位；
  // 把裡面的 .placeholder 換成 <img> 後，燈箱直接顯示這張大圖。
  var lightbox = document.getElementById('lightbox');
  var mediaSlots = document.querySelectorAll('.media');

  if (lightbox && mediaSlots.length) {
    var lbImg = lightbox.querySelector('.lightbox__img');
    var lbVideo = lightbox.querySelector('.lightbox__video');
    var lbPlaceholder = lightbox.querySelector('.lightbox__placeholder');
    var lbCaption = lightbox.querySelector('.lightbox__caption');
    var lbItems = [];
    var lbIndex = 0;
    var lbLastFocus = null;

    function isVisible(el) {
      return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    }

    function collectItems() {
      lbItems = Array.prototype.slice.call(mediaSlots).filter(function (el) {
        return isVisible(el) && !el.querySelector('video');
      });
    }

    function renderLightbox() {
      if (!lbItems.length) return;

      var item = lbItems[lbIndex];
      var img = item.querySelector('img');
      var video = item.querySelector('video');
      var ph = item.querySelector('.placeholder');

      if (lbVideo) {
        lbVideo.pause();
        lbVideo.hidden = true;
        lbVideo.removeAttribute('src');
      }

      if (img) {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || '';
        lbImg.hidden = false;
        lbPlaceholder.hidden = true;
      } else if (video && lbVideo) {
        lbImg.removeAttribute('src');
        lbImg.hidden = true;
        lbPlaceholder.hidden = true;
        lbVideo.src = video.currentSrc || video.src;
        lbVideo.currentTime = 0;
        lbVideo.hidden = false;
        var lightboxPlay = lbVideo.play();
        if (lightboxPlay && lightboxPlay.catch) lightboxPlay.catch(function () {});
      } else {
        lbImg.removeAttribute('src');
        lbImg.hidden = true;
        lbPlaceholder.hidden = false;
        lbPlaceholder.innerHTML = ph
          ? ph.innerHTML
          : '<strong>此處替換圖片</strong><span>把占位框換成 img 即可預覽大圖</span>';
      }

      var card = item.closest ? item.closest('.card') : null;
      var heading = card ? card.querySelector('h3') : null;
      var title = heading ? heading.textContent.trim() : '作品預覽';
      lbCaption.textContent = title + '  ·  ' + (lbIndex + 1) + ' / ' + lbItems.length;
    }

    function openLightbox(item) {
      updateSectionVideos('');
      collectItems();
      lbIndex = Math.max(0, lbItems.indexOf(item));
      lbLastFocus = document.activeElement;
      renderLightbox();
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lightbox-open');
      var closeBtn = lightbox.querySelector('.lightbox__close');
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (lbVideo) lbVideo.pause();
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lightbox-open');
      updateSectionVideos(currentFilter);
      if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus();
    }

    function step(dir) {
      if (!lbItems.length) return;
      lbIndex = (lbIndex + dir + lbItems.length) % lbItems.length;
      renderLightbox();
    }

    mediaSlots.forEach(function (slot) {
      if (!slot.querySelector('video')) {
        slot.setAttribute('role', 'button');
        slot.setAttribute('tabindex', '0');
        slot.setAttribute('aria-label', '點擊放大查看圖片');
      }
      slot.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('video')) return;
        openLightbox(slot);
      });
      slot.addEventListener('keydown', function (e) {
        if (slot.querySelector('video')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(slot);
        }
      });
    });

    var closeBtn = lightbox.querySelector('.lightbox__close');
    var prevBtn = lightbox.querySelector('.lightbox__nav--prev');
    var nextBtn = lightbox.querySelector('.lightbox__nav--next');
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.classList.contains('lightbox__stage')) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }

  /* ---------- 5.1 首頁館藏預覽幻燈片 ---------- */
  var slideSources = {
    combo: [
      'images/combo-01.jpg', 'images/combo-02.jpg', 'images/combo-03.jpg',
      'images/combo-04.jpg', 'images/combo-05.jpg', 'images/combo-06.jpg',
      'images/combo-07.jpg', 'images/combo-08.jpg', 'images/combo-09.jpg',
      'images/combo-10.jpg', 'images/combo-11.jpg', 'images/combo-12.jpg',
      'images/combo-13.jpg'
    ],
    illustration: [
      'images/illustration-01.jpg', 'images/illustration-02.jpg', 'images/illustration-03.jpg',
      'images/illustration-04.jpg', 'images/illustration-05.jpg', 'images/illustration-06.jpg',
      'images/illustration-07.jpg', 'images/illustration-08.jpg', 'images/illustration-09.jpg',
      'images/illustration-10.jpg', 'images/illustration-11.jpg'
    ],
    wallpaper: [
      'images/wallpaper-01.jpg', 'images/wallpaper-02.jpg', 'images/wallpaper-03.jpg',
      'images/wallpaper-04.jpg', 'images/wallpaper-05.jpg'
    ]
  };
  var slideshows = document.querySelectorAll('[data-slideshow]');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (slideshows.length && !reduceMotion) {
    slideshows.forEach(function (slot, slotIndex) {
      var key = slot.getAttribute('data-slideshow');
      var images = slideSources[key] || [];
      var img = slot.querySelector('.slideshow__img');
      if (!img || images.length < 2) return;

      var index = Math.max(0, images.indexOf(img.getAttribute('src')));
      var timer = null;
      var delay = 3200 + slotIndex * 350;
      var swapping = false;
      var cache = {};

      function preload(i) {
        if (!cache[i]) {
          cache[i] = new Image();
          cache[i].src = images[i];
        }
        return cache[i];
      }

      preload(index);
      preload((index + 1) % images.length);

      function advance(nextIndex) {
        if (swapping) return;
        var next = preload(nextIndex);

        if (next.complete && next.naturalWidth > 0) {
          swapping = true;
          index = nextIndex;
          slot.classList.add('is-changing');
          window.setTimeout(function () {
            img.src = images[index];
            slot.classList.remove('is-changing');
            swapping = false;
            preload((index + 1) % images.length);
          }, 450);
          return;
        }

        next.onload = function () {
          next.onload = null;
          next.onerror = null;
          advance(nextIndex);
        };
        next.onerror = function () {
          next.onload = null;
          next.onerror = null;
          swapping = false;
        };
      }

      function showNext() {
        advance((index + 1) % images.length);
      }

      function start() {
        if (timer) return;
        timer = window.setInterval(showNext, delay);
      }

      function stop() {
        if (timer) {
          window.clearInterval(timer);
          timer = null;
        }
      }

      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) start(); else stop();
          });
        }, { threshold: 0.1 });
        io.observe(slot);
      } else {
        start();
      }

      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else start();
      });
    });
  }

  /* ---------- 7. 全站回到頂部 ---------- */
  var backToTop = document.createElement('button');
  backToTop.className = 'back-to-top';
  backToTop.type = 'button';
  backToTop.setAttribute('aria-label', '回到頂部');
  backToTop.setAttribute('title', '回到頂部');
  backToTop.innerHTML =
    '<svg class="back-to-top__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path class="back-to-top__arrow" d="M12 19V6m0 0-6 6m6-6 6 6"></path>' +
      '<path class="back-to-top__spark" d="M18.5 2.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"></path>' +
    '</svg>';
  document.body.appendChild(backToTop);

  function syncBackToTop() {
    if (window.pageYOffset > 360) {
      backToTop.classList.add('is-visible');
    } else {
      backToTop.classList.remove('is-visible');
    }
  }

  window.addEventListener('scroll', syncBackToTop, { passive: true });
  backToTop.addEventListener('click', function () {
    try {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    } catch (e) {
      window.scrollTo(0, 0);
    }
  });
  syncBackToTop();

  /* ---------- 8. 天使信箱便籤牆 ---------- */
  var letterWall = document.getElementById('letterWall');
  if (letterWall && window.MAILBOX_LETTERS) {
    window.MAILBOX_LETTERS.forEach(function (item) {
      var note = document.createElement('article');
      note.className = 'letter-note';

      var pin = document.createElement('span');
      pin.className = 'letter-pin';
      pin.setAttribute('aria-hidden', 'true');
      note.appendChild(pin);

      var incomingLabel = document.createElement('span');
      incomingLabel.className = 'letter-label';
      incomingLabel.textContent = '來信';
      note.appendChild(incomingLabel);

      var incoming = document.createElement('p');
      incoming.className = 'letter-text';
      incoming.textContent = item.letter;
      note.appendChild(incoming);

      var divider = document.createElement('span');
      divider.className = 'letter-divider';
      divider.setAttribute('aria-hidden', 'true');
      note.appendChild(divider);

      var replyLabel = document.createElement('span');
      replyLabel.className = 'letter-label';
      replyLabel.textContent = '回信';
      note.appendChild(replyLabel);

      var reply = document.createElement('p');
      reply.className = 'letter-text';
      reply.textContent = item.reply;
      note.appendChild(reply);

      var sign = document.createElement('span');
      sign.className = 'letter-sign';
      sign.textContent = '來信 ' + item.id + ' · ' + item.date;
      note.appendChild(sign);

      letterWall.appendChild(note);
    });
  }
});
