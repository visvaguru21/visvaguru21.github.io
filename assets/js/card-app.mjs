/**
 * Eleven Layers Studio Card Interactive Runtime
 * Handles vCard download, share action, category-filtered catalog rail,
 * progressive 12-item reveal, scroll-reveal observer, and accessible floating dock.
 */

const origin = typeof window !== 'undefined' ? window.location.origin : '';
export const SITE_URL = origin && origin !== 'null' ? origin : 'https://visvaguru21.github.io';

const INITIAL_ALL_LIMIT = 12;

export function initCardApp() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Toast notifications
  let toastTimer;
  const toastEl = document.querySelector('#toast');
  function notify(message) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastTimer = setTimeout(() => {
      toastEl.textContent = '';
    }, 4000);
  }

  // vCard download
  function saveContact() {
    const card = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:Eleven Layers Studio',
      'ORG:Eleven Layers Studio',
      'TITLE:Custom 3D Printing and Personalized Gifts',
      'TEL;TYPE=WORK,VOICE:+916369211299',
      'EMAIL;TYPE=INTERNET:elevenlayers.studio@gmail.com',
      `URL:${SITE_URL}`,
      'X-SOCIALPROFILE;TYPE=instagram:https://www.instagram.com/eleven.layers.3d/',
      'NOTE:Personalized gifts, miniatures, brand logos and custom 3D printing. Tamil Nadu, India.',
      'END:VCARD',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([card], { type: 'text/vcard;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Eleven_Layers_Studio.vcf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Contact card downloaded. Keep us close.');
  }
  document.querySelectorAll('[data-save]').forEach(button => button.addEventListener('click', saveContact));

  // Share this card
  async function shareCard() {
    const url =
      window.location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(window.location.hostname)
        ? 'https://visvaguru21.github.io'
        : window.location.href.split('#')[0];
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Eleven Layers Studio',
          text: 'Ideas, made tangible. Connect with Eleven Layers.',
          url,
        });
      } else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        notify('Card link copied. Pass it on.');
      } else {
        window.prompt('Copy the studio card link:', url);
      }
    } catch (error) {
      if (error.name !== 'AbortError') notify('Please copy the page address to share this card.');
    }
  }
  document.querySelectorAll('[data-share]').forEach(button => button.addEventListener('click', shareCard));

  // Category-filtered catalog rail + 12-item initial pagination on "All"
  const track = document.querySelector('#product-track');
  const slides = track ? [...track.querySelectorAll('.product-slide')] : [];
  const filterButtons = [...document.querySelectorAll('.filter-chip[data-filter]')];
  const showAllButton = document.querySelector('#work-show-all');
  const prev = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const counterEl = document.querySelector('#carousel-counter');
  const progressEl = document.querySelector('#carousel-progress');

  let activeFilter = 'all';
  let showAll = false;
  let visibleSlides = [];
  let slideMetrics = [];
  let stepPx = 300;
  let maxScroll = 0;
  let trackClientWidth = 1;
  let trackScrollWidth = 1;

  function updateParallax() {
    if (!track || !slideMetrics.length) return;
    if (reducedMotion.matches) {
      for (const { slide } of slideMetrics) slide.style.removeProperty('--card-p');
      return;
    }
    const viewCenter = track.scrollLeft + trackClientWidth * 0.5;
    const halfSpan = Math.max(1, trackClientWidth * 0.55);
    for (const { slide, center } of slideMetrics) {
      const clamped = Math.max(-1.25, Math.min(1.25, (center - viewCenter) / halfSpan));
      slide.style.setProperty('--card-p', clamped.toFixed(3));
    }
  }

  function measureCarousel() {
    if (!track) return;
    if (visibleSlides.length) {
      const slideWidth = visibleSlides[0].offsetWidth || visibleSlides[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).gap || '20') || 0;
      stepPx = Math.max(1, slideWidth + gap);
    } else {
      stepPx = 300;
    }
    slideMetrics = visibleSlides.map(slide => ({
      slide,
      center: slide.offsetLeft + (slide.offsetWidth || stepPx) * 0.5,
    }));
    trackClientWidth = track.clientWidth || 1;
    trackScrollWidth = Math.max(trackClientWidth, track.scrollWidth || 1);
    maxScroll = Math.max(0, trackScrollWidth - trackClientWidth);
  }

  function updateCarousel() {
    if (!track) return;
    const total = visibleSlides.length;
    if (!total) {
      if (counterEl) counterEl.textContent = '00 / 00';
      if (progressEl) progressEl.style.transform = 'scaleX(0)';
      if (prev) prev.disabled = true;
      if (next) next.disabled = true;
      return;
    }
    const scrollLeft = track.scrollLeft;
    const index = Math.min(total, Math.max(1, Math.round(scrollLeft / stepPx) + 1));
    if (counterEl) {
      counterEl.textContent = `${String(index).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
    if (progressEl) {
      const ratio = Math.min(1, (scrollLeft + trackClientWidth) / trackScrollWidth);
      progressEl.style.transform = `scaleX(${ratio})`;
    }
    if (prev) prev.disabled = scrollLeft < 2;
    if (next) next.disabled = scrollLeft >= maxScroll - 2;
    updateParallax();
  }

  function applyCatalogFilter({ resetScroll = false } = {}) {
    visibleSlides = [];
    let matchIndex = 0;
    for (const slide of slides) {
      const matches = activeFilter === 'all' || slide.dataset.category === activeFilter;
      if (!matches) {
        slide.hidden = true;
        delete slide.dataset.pagedHidden;
        continue;
      }
      const pagedHidden = activeFilter === 'all' && !showAll && matchIndex >= INITIAL_ALL_LIMIT;
      slide.hidden = pagedHidden;
      if (pagedHidden) slide.dataset.pagedHidden = 'true';
      else delete slide.dataset.pagedHidden;
      if (!pagedHidden) visibleSlides.push(slide);
      matchIndex += 1;
    }

    for (const button of filterButtons) {
      const selected = button.dataset.filter === activeFilter;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-selected', String(selected));
    }

    if (showAllButton) {
      const canExpandAll = activeFilter === 'all' && slides.length > INITIAL_ALL_LIMIT;
      showAllButton.hidden = !canExpandAll;
      showAllButton.setAttribute('aria-expanded', String(showAll));
      showAllButton.textContent = showAll ? 'Show fewer creations' : `Show all ${slides.length} creations`;
    }

    if (track && resetScroll) {
      track.scrollLeft = 0;
    }
    measureCarousel();
    updateCarousel();
  }

  if (track) {
    let autoRaf = 0;
    let lastTime = 0;
    let autoDir = 1;
    let autoScrollPos = null;
    let edgePauseUntil = 0;
    let interactPauseUntil = 0;
    let isHoverPaused = false;
    let isFocusPaused = false;
    let isInView = false;

    const AUTO_SPEED_PX = 42;

    function stopAutoLoop() {
      if (autoRaf) {
        cancelAnimationFrame(autoRaf);
        autoRaf = 0;
      }
      lastTime = 0;
      autoScrollPos = null;
      track.classList.remove('is-auto-scrolling');
    }

    function pauseInteraction(ms = 2200) {
      interactPauseUntil = performance.now() + ms;
      autoScrollPos = null;
      track.classList.remove('is-auto-scrolling');
    }

    function tickAutoScroll(now) {
      autoRaf = 0;
      if (!isInView || document.hidden || reducedMotion.matches || maxScroll <= 4) {
        stopAutoLoop();
        return;
      }
      if (!isHoverPaused && !isFocusPaused && !drag && now >= interactPauseUntil && now >= edgePauseUntil) {
        if (!lastTime) lastTime = now;
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        track.classList.add('is-auto-scrolling');
        if (autoScrollPos === null || Math.abs(autoScrollPos - track.scrollLeft) > 3) {
          autoScrollPos = track.scrollLeft;
        }
        autoScrollPos += autoDir * AUTO_SPEED_PX * dt;
        if (autoScrollPos >= maxScroll) {
          autoScrollPos = maxScroll;
          autoDir = -1;
          edgePauseUntil = now + 900;
        } else if (autoScrollPos <= 0) {
          autoScrollPos = 0;
          autoDir = 1;
          edgePauseUntil = now + 900;
        }
        track.scrollLeft = autoScrollPos;
      } else {
        lastTime = now;
        autoScrollPos = null;
        track.classList.remove('is-auto-scrolling');
      }
      autoRaf = requestAnimationFrame(tickAutoScroll);
    }

    function startAutoLoop() {
      if (autoRaf || !isInView || document.hidden || reducedMotion.matches) return;
      lastTime = 0;
      autoRaf = requestAnimationFrame(tickAutoScroll);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const trackObserver = new IntersectionObserver(
        entries => {
          isInView = Boolean(entries[0]?.isIntersecting);
          if (isInView) startAutoLoop();
          else stopAutoLoop();
        },
        { threshold: 0.12 },
      );
      trackObserver.observe(track);
    } else {
      isInView = true;
      startAutoLoop();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoLoop();
      else if (isInView) startAutoLoop();
    });

    if (reducedMotion.addEventListener) {
      reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) stopAutoLoop();
        else if (isInView) startAutoLoop();
        updateParallax();
      });
    }

    track.addEventListener('pointerenter', () => {
      isHoverPaused = true;
      autoScrollPos = null;
      track.classList.remove('is-auto-scrolling');
    });
    track.addEventListener('pointerleave', () => {
      isHoverPaused = false;
    });
    track.addEventListener('focusin', () => {
      isFocusPaused = true;
      autoScrollPos = null;
      track.classList.remove('is-auto-scrolling');
    });
    track.addEventListener('focusout', event => {
      if (!track.contains(event.relatedTarget)) {
        isFocusPaused = false;
      }
    });
    track.addEventListener('touchstart', () => pauseInteraction(2600), { passive: true });
    track.addEventListener('wheel', () => pauseInteraction(2000), { passive: true });

    filterButtons.forEach((button, index) => {
      button.addEventListener('click', () => {
        const nextFilter = button.dataset.filter || 'all';
        if (nextFilter === activeFilter) return;
        activeFilter = nextFilter;
        pauseInteraction(1800);
        applyCatalogFilter({ resetScroll: true });
      });
      button.addEventListener('keydown', event => {
        let nextIndex = -1;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % filterButtons.length;
        else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + filterButtons.length) % filterButtons.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = filterButtons.length - 1;
        if (nextIndex >= 0) {
          event.preventDefault();
          filterButtons[nextIndex].focus();
          filterButtons[nextIndex].click();
        }
      });
    });

    showAllButton?.addEventListener('click', () => {
      showAll = !showAll;
      pauseInteraction(1800);
      applyCatalogFilter({ resetScroll: !showAll });
    });

    function advance(dir) {
      pauseInteraction(2400);
      track.scrollBy({ left: stepPx * dir, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
    prev?.addEventListener('click', () => advance(-1));
    next?.addEventListener('click', () => advance(1));
    track.addEventListener('scroll', updateCarousel, { passive: true });

    let drag = null;
    track.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      pauseInteraction(2600);
      drag = { x: event.clientX, start: track.scrollLeft, moved: false };
    });
    track.addEventListener('pointermove', event => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      if (Math.abs(dx) > 5) {
        drag.moved = true;
        track.classList.add('dragging');
        track.scrollLeft = drag.start - dx;
      }
    });
    function endDrag() {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      track.classList.remove('dragging');
      if (moved) {
        track.dataset.dragged = 'true';
        setTimeout(() => delete track.dataset.dragged, 0);
      }
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    track.addEventListener(
      'click',
      event => {
        if (track.dataset.dragged) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true,
    );
    track.addEventListener('dragstart', event => event.preventDefault());

    const handleCarouselResize = () => {
      measureCarousel();
      updateCarousel();
    };
    if (typeof ResizeObserver !== 'undefined') {
      const carouselRO = new ResizeObserver(handleCarouselResize);
      carouselRO.observe(track);
      if (slides[0]) carouselRO.observe(slides[0]);
    }
    window.addEventListener('resize', handleCarouselResize, { passive: true });

    applyCatalogFilter();
  }

  // Entrance reveal (progressive enhancement gated behind html.has-reveal)
  const revealTargets = [...document.querySelectorAll('[data-reveal]')];
  if (typeof IntersectionObserver !== 'undefined' && !reducedMotion.matches && revealTargets.length) {
    document.documentElement.classList.add('has-reveal');
    const revealObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
    );
    for (const target of revealTargets) {
      const rect = target.getBoundingClientRect();
      if (rect.top < (window.innerHeight || 900)) {
        target.classList.add('is-visible');
      } else {
        revealObserver.observe(target);
      }
    }
  } else {
    for (const target of revealTargets) {
      target.classList.add('is-visible');
    }
  }

  // Dock visibility (with inertness) + active section tracking
  const dock = document.querySelector('.dock');
  const workSection = document.querySelector('#work');
  const connectSection = document.querySelector('#connect');
  const navLinks = [...document.querySelectorAll('.dock [data-section]')];

  function updateDock() {
    const isVisible = reducedMotion.matches || window.scrollY > 120;
    if (dock) {
      dock.classList.toggle('is-dock-visible', isVisible);
      dock.inert = !isVisible;
    }

    const vh = window.innerHeight || 900;
    const workTop = workSection ? workSection.getBoundingClientRect().top : Infinity;
    const connectTop = connectSection ? connectSection.getBoundingClientRect().top : Infinity;

    let activeSection = '';
    if (connectTop <= vh * 0.65) {
      activeSection = 'connect';
    } else if (workTop <= vh * 0.5) {
      activeSection = 'work';
    }

    for (const link of navLinks) {
      const active = activeSection !== '' && link.dataset.section === activeSection;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  window.addEventListener('scroll', updateDock, { passive: true });
  window.addEventListener('resize', updateDock, { passive: true });
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', updateDock);
  else if (reducedMotion.addListener) reducedMotion.addListener(updateDock);
  updateDock();

  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

if (typeof document !== 'undefined') initCardApp();
