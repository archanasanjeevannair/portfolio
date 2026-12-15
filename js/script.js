/* ==========================================================
   SITE SCRIPTS
   Header menu · Portfolio tabs · Tools carousel · Certificate lightbox · FAQ · Contact form
   ========================================================== */

/* ---------- HEADER: off-canvas mobile menu ---------- */
(function () {
  'use strict';

  // DOM elements
  const mobileToggleBtn = document.getElementById('mobileToggleBtn');
  const offcanvasMenu = document.getElementById('offcanvasMenu');
  const offcanvasOverlay = document.getElementById('offcanvasOverlay');
  const offcanvasCloseBtn = document.getElementById('offcanvasCloseBtn');

  // --- Helper functions ---
  function openOffcanvas() {
    offcanvasMenu.classList.add('active');
    offcanvasOverlay.classList.add('active');
    mobileToggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeOffcanvas() {
    offcanvasMenu.classList.remove('active');
    offcanvasOverlay.classList.remove('active');
    mobileToggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  // --- Toggle via hamburger button ---
  if (mobileToggleBtn) {
    mobileToggleBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (offcanvasMenu.classList.contains('active')) {
        closeOffcanvas();
      } else {
        openOffcanvas();
      }
    });
  }

  // --- Close via close button ---
  if (offcanvasCloseBtn) {
    offcanvasCloseBtn.addEventListener('click', closeOffcanvas);
  }

  // --- Close via overlay click ---
  if (offcanvasOverlay) {
    offcanvasOverlay.addEventListener('click', closeOffcanvas);
  }

  // --- Close with Escape key ---
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && offcanvasMenu.classList.contains('active')) {
      closeOffcanvas();
    }
  });

  // --- Close when a navigation link is clicked (smooth UX) ---
  const offcanvasLinks = document.querySelectorAll('.offcanvas-nav a');
  offcanvasLinks.forEach(function (link) {
    link.addEventListener('click', closeOffcanvas);
  });

  // --- Ensure offcanvas is closed when resizing to desktop ---
  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (window.innerWidth > 992 && offcanvasMenu.classList.contains('active')) {
        closeOffcanvas();
      }
    }, 150);
  });

  // --- On page load, ensure offcanvas is closed (even on mobile) ---
  // (Some browsers restore state on back/forward navigation)
  window.addEventListener('pageshow', function () {
    if (offcanvasMenu.classList.contains('active')) {
      closeOffcanvas();
    }
  });

})();
  

/* ---------- PORTFOLIO: tabs ---------- */
(function () {
  'use strict';

  const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
  const panels = {
    seo: document.getElementById('panel-seo'),
    smm: document.getElementById('panel-smm'),
    sem: document.getElementById('panel-sem'),
    poster: document.getElementById('panel-poster')
  };

  // Activate a specific tab
  function activateTab(tabKey) {
    // Update buttons
    tabButtons.forEach(btn => {
      const isActive = btn.dataset.tab === tabKey;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    // Update panels
    Object.keys(panels).forEach(key => {
      const panel = panels[key];
      if (!panel) return;
      if (key === tabKey) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });
  }

  // Click handler
  tabButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      activateTab(this.dataset.tab);
    });
  });

  // Keyboard navigation (arrow keys between tabs)
  tabButtons.forEach((btn, index) => {
    btn.addEventListener('keydown', function (e) {
      let targetIndex = null;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        targetIndex = (index + 1) % tabButtons.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        targetIndex = (index - 1 + tabButtons.length) % tabButtons.length;
      } else if (e.key === 'Home') {
        targetIndex = 0;
      } else if (e.key === 'End') {
        targetIndex = tabButtons.length - 1;
      }

      if (targetIndex !== null) {
        e.preventDefault();
        const nextBtn = tabButtons[targetIndex];
        nextBtn.focus();
        activateTab(nextBtn.dataset.tab);
      }
    });
  });

  // Initialize: ensure correct tabindex / aria on load
  const initialActive = tabButtons.find(btn => btn.classList.contains('active')) || tabButtons[0];
  if (initialActive) {
    activateTab(initialActive.dataset.tab);
  }

})();
  

/* ---------- TOOLS: infinite auto-scroll carousel ---------- */
(function () {
  'use strict';

  const track = document.getElementById('toolsTrack');
  const carousel = document.getElementById('toolsCarousel');

  if (!track || !carousel) return;

  // Original set of cards
  const originalCards = Array.from(track.children);

  // We duplicate the full set once so that when we scroll past the original
  // half, we can seamlessly jump back to the start.
  // This guarantees no empty space and no visible jump.
  function cloneCards() {
    originalCards.forEach(function (card) {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  }

  // Only clone once
  let cloned = false;

  function setupInfinite() {
    if (cloned) return;
    cloneCards();
    cloned = true;
  }

  // Scroll state
  let scrollPos = 0;            // current translateX in px (negative direction)
  let halfWidth = 0;            // width of the original set (including gap)
  let isPaused = false;
  let rafId = null;
  let lastTime = null;
  const SPEED_PX_PER_SEC = 42;  // continuous scroll speed

  // Recalculate halfWidth based on the original set
  function recalcDimensions() {
    if (originalCards.length === 0) return;

    const firstCard = originalCards[0];
    const lastOriginal = originalCards[originalCards.length - 1];

    const firstLeft = firstCard.offsetLeft;
    const lastRight = lastOriginal.offsetLeft + lastOriginal.offsetWidth;

    // halfWidth = distance from start of first card to end of last original card,
    // plus the gap that follows the last original card (so the loop is seamless).
    const trackStyle = getComputedStyle(track);
    const gap = parseFloat(trackStyle.columnGap || trackStyle.gap) || 0;

    halfWidth = (lastRight - firstLeft) + gap;
  }

  // Animation loop using requestAnimationFrame for smooth continuous scroll
  function animate(now) {
    if (lastTime === null) lastTime = now;
    const delta = Math.min(now - lastTime, 64); // cap delta to avoid jumps on tab switch
    lastTime = now;

    if (!isPaused) {
      scrollPos -= (SPEED_PX_PER_SEC * delta) / 1000;

      // If we've scrolled past the full original set, loop back seamlessly
      if (halfWidth > 0 && Math.abs(scrollPos) >= halfWidth) {
        scrollPos += halfWidth;
      }

      track.style.transform = 'translate3d(' + scrollPos + 'px, 0, 0)';
    }

    rafId = requestAnimationFrame(animate);
  }

  function start() {
    if (rafId === null) {
      lastTime = null;
      rafId = requestAnimationFrame(animate);
    }
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastTime = null;
    }
  }

  // Pause on hover
  carousel.addEventListener('mouseenter', function () {
    isPaused = true;
  });

  carousel.addEventListener('mouseleave', function () {
    isPaused = false;
    lastTime = null; // avoid delta jump
  });

  // Pause when tab is hidden (saves CPU)
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      isPaused = true;
    } else {
      isPaused = false;
      lastTime = null;
    }
  });

  // Touch devices: pause while touching
  carousel.addEventListener('touchstart', function () {
    isPaused = true;
  }, { passive: true });

  carousel.addEventListener('touchend', function () {
    isPaused = false;
    lastTime = null;
  }, { passive: true });

  // Recalculate on resize
  let resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      recalcDimensions();
      // Normalize scrollPos into the valid loop range
      if (halfWidth > 0) {
        scrollPos = scrollPos % halfWidth;
        if (scrollPos > 0) scrollPos -= halfWidth;
        track.style.transform = 'translate3d(' + scrollPos + 'px, 0, 0)';
      }
    }, 150);
  });

  // Initialize
  function init() {
    setupInfinite();
    recalcDimensions();
    // Start position
    scrollPos = 0;
    track.style.transform = 'translate3d(0px, 0, 0)';
    start();
  }

  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init);
  }

  // If fonts or images change layout after init, recalc once more
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      recalcDimensions();
    });
  }

})();
  

/* ---------- ACHIEVEMENTS: certificate lightbox ---------- */
(function () {
  'use strict';

  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxOrg = document.getElementById('lightboxOrg');
  const lightboxClose = document.getElementById('lightboxClose');
  const mediaButtons = document.querySelectorAll('.cert-card__media');

  let lastFocusedElement = null;

  function openLightbox(src, title, org, triggerEl) {
    lastFocusedElement = triggerEl || document.activeElement;

    lightboxImage.src = src;
    lightboxImage.alt = title + ' certificate enlarged view';
    lightboxTitle.textContent = title;
    lightboxOrg.textContent = org;

    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Move focus to close button for accessibility
    setTimeout(function () {
      lightboxClose.focus();
    }, 60);
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    // Return focus to the trigger element
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;

    // Clear image src after transition to free memory (optional)
    setTimeout(function () {
      if (!lightbox.classList.contains('active')) {
        lightboxImage.src = '';
      }
    }, 320);
  }

  // Open lightbox on certificate media click
  mediaButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      openLightbox(
        this.dataset.lightboxSrc,
        this.dataset.lightboxTitle,
        this.dataset.lightboxOrg,
        this
      );
    });
  });

  // Close button
  lightboxClose.addEventListener('click', closeLightbox);

  // Close when clicking outside the content
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Close with Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  // Basic focus trap inside lightbox when open
  lightbox.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;

    const focusable = lightbox.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

})();
  

/* ---------- FAQ: accordion ---------- */
(function () {
  'use strict';

  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  // Accordion behaviour: only one open at a time
  function closeAll(except) {
    faqItems.forEach(function (item) {
      if (item === except) return;

      const btn = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');

      item.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      answer.style.maxHeight = '0px';
    });
  }

  function toggleItem(item) {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    const isOpen = item.classList.contains('open');

    if (isOpen) {
      // Close
      item.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      answer.style.maxHeight = '0px';
    } else {
      // Close others first (accordion behaviour)
      closeAll(item);

      // Open this one
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');

      // Set max-height to scrollHeight for smooth animation
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  }

  faqItems.forEach(function (item) {
    const btn = item.querySelector('.faq-question');

    btn.addEventListener('click', function () {
      toggleItem(item);
    });

    // Keyboard support: Enter / Space are native on <button>, so nothing extra needed
  });

  // Recalculate open item heights on resize (text wrapping changes scrollHeight)
  let resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      faqItems.forEach(function (item) {
        if (item.classList.contains('open')) {
          const answer = item.querySelector('.faq-answer');
          answer.style.maxHeight = answer.scrollHeight + 'px';
        }
      });
    }, 120);
  });

  // Ensure heights are correct after fonts/images load
  window.addEventListener('load', function () {
    faqItems.forEach(function (item) {
      if (item.classList.contains('open')) {
        const answer = item.querySelector('.faq-answer');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

})();
  

/* ---------- CONTACT: form ---------- */
(function () {
  'use strict';

  const form = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');

  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    // Basic validation
    if (!fullName || !email || !message) {
      formNote.textContent = 'Please fill in your name, email and message.';
      formNote.style.color = '#E8CD8F';
      return;
    }

    // Simple email format check
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      formNote.textContent = 'Please enter a valid email address.';
      formNote.style.color = '#E8CD8F';
      return;
    }

    // Success (no backend in this demo)
    formNote.textContent = 'Thank you, ' + fullName + '! Your message has been noted. I will get back to you soon.';
    formNote.style.color = '#D6B46A';

    // Reset form after a short delay
    setTimeout(function () {
      form.reset();
      formNote.textContent = '';
    }, 4000);
  });

})();
  
