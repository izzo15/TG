// Taqueria Guadalajara - Refactored JavaScript
// Modular, maintainable, and robust
(function () {
  'use strict';

  // ── Configuration ──────────────────────────────────────────────
  const CONFIG = {
    ANIMATION: {
      LOADING_DURATION: 2500,
      FADE_DURATION: 800,
      SCROLL_THRESHOLD: 0.1,
    },
    BREAKPOINTS: {
      MOBILE: 768,
      TABLET: 1024,
    },
    LANGUAGE: {
      DEFAULT: 'en',
      STORAGE_KEY: 'appLang',
    },
  };

  // ── Utility Module ─────────────────────────────────────────────
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => parent.querySelectorAll(selector);

  function throttle(func, limit) {
    let inThrottle = false;
    return function (...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  function isInViewport(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return (
      rect.top <= window.innerHeight * (1 - CONFIG.ANIMATION.SCROLL_THRESHOLD) &&
      rect.bottom >= 0
    );
  }

  function safeGetElement(id) {
    const el = document.getElementById(id);
    if (!el) {
      console.warn(`[TaqueriaApp] Element #${id} not found in DOM.`);
    }
    return el;
  }

  // ── Language Manager ───────────────────────────────────────────
  class LanguageManager {
    constructor() {
      this.currentLang = this._getStoredLang();
      this._init();
    }

    _getStoredLang() {
      try {
        return localStorage.getItem(CONFIG.LANGUAGE.STORAGE_KEY) || CONFIG.LANGUAGE.DEFAULT;
      } catch {
        return CONFIG.LANGUAGE.DEFAULT;
      }
    }

    _setStoredLang(lang) {
      try {
        localStorage.setItem(CONFIG.LANGUAGE.STORAGE_KEY, lang);
      } catch {
        // Storage unavailable – silent fail
      }
    }

    _init() {
      this._applyLanguage(this.currentLang);
      this._setupButtons();
    }

    _setupButtons() {
      const btnEn = safeGetElement('lang-en');
      const btnEs = safeGetElement('lang-es');

      if (btnEn) {
        btnEn.addEventListener('click', (e) => {
          e.preventDefault();
          this.switchTo('en');
        });
      }
      if (btnEs) {
        btnEs.addEventListener('click', (e) => {
          e.preventDefault();
          this.switchTo('es');
        });
      }
    }

    switchTo(lang) {
      if (lang !== 'en' && lang !== 'es') return;
      this.currentLang = lang;
      this._setStoredLang(lang);
      this._applyLanguage(lang);
      this._updateButtonStates();
    }

    _applyLanguage(lang) {
      const elements = $$('[data-en][data-es]');
      elements.forEach((el) => {
        const text = el.getAttribute(`data-${lang}`);
        if (text != null) el.textContent = text;
      });
    }

    _updateButtonStates() {
      const btnEn = safeGetElement('lang-en');
      const btnEs = safeGetElement('lang-es');
      if (btnEn && btnEs) {
        const isEn = this.currentLang === 'en';
        btnEn.classList.toggle('active', isEn);
        btnEs.classList.toggle('active', !isEn);
        btnEn.setAttribute('aria-pressed', String(isEn));
        btnEs.setAttribute('aria-pressed', String(!isEn));
      }
    }
  }

  // ── Loading Screen Manager ─────────────────────────────────────
  class LoadingScreen {
    constructor() {
      this._init();
    }

    _init() {
      const loadingScreen = safeGetElement('loading-screen');
      const mainContent = safeGetElement('main-content');
      if (!loadingScreen || !mainContent) return;

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      const delay = prefersReducedMotion ? 500 : CONFIG.ANIMATION.LOADING_DURATION;
      const fadeMs = prefersReducedMotion ? 0 : CONFIG.ANIMATION.FADE_DURATION;

      setTimeout(() => {
        loadingScreen.style.opacity = '0';
        loadingScreen.style.transform = prefersReducedMotion
          ? 'none'
          : 'translateY(-100%)';

        setTimeout(() => {
          if (loadingScreen.parentNode) loadingScreen.remove();
          mainContent.classList.add('content-visible');
          document.body.style.overflow = '';
        }, fadeMs);
      }, delay);
    }
  }

  // ── Scroll Reveal Manager ──────────────────────────────────────
  class ScrollReveal {
    constructor() {
      this._elements = $$('.animate-on-scroll');
      if (!this._elements.length) return;
      this._throttledHandler = throttle(this._handleScroll.bind(this), 100);
      this._observer = null;
      this._init();
    }

    _init() {
      // Use IntersectionObserver for modern browsers
      if ('IntersectionObserver' in window) {
        this._observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('scrolled');
                this._observer.unobserve(entry.target);
              }
            });
          },
          {
            root: null,
            rootMargin: '0px 0px -50px 0px',
            threshold: 0,
          }
        );
        this._elements.forEach((el) => this._observer.observe(el));
      } else {
        // Fallback for older browsers
        this._handleScroll();
        window.addEventListener('scroll', this._throttledHandler);
      }
    }

    _handleScroll() {
      this._elements.forEach((el) => {
        if (!el.classList.contains('scrolled') && isInViewport(el)) {
          el.classList.add('scrolled');
        }
      });
    }
  }

  // ── Mobile Navigation Manager ──────────────────────────────────
  class MobileNavigation {
    constructor() {
      this._menu = null;
      this._hamburger = null;
      this._init();
    }

    _init() {
      this._hamburger = safeGetElement('hamburger-menu');
      this._menu = safeGetElement('mobile-nav-menu');

      if (!this._hamburger || !this._menu) return;

      this._hamburger.addEventListener('click', () => this._toggle());

      // Close on link click (mobile)
      const links = $$('a', this._menu);
      links.forEach((link) => {
        link.addEventListener('click', () => {
          if (window.innerWidth <= CONFIG.BREAKPOINTS.MOBILE) {
            this._close();
          }
        });
      });

      // Close on resize to desktop
      window.addEventListener('resize', throttle(() => {
        if (window.innerWidth > CONFIG.BREAKPOINTS.MOBILE) {
          this._close();
        }
      }, 150));
    }

    _toggle() {
      const isActive = this._menu.classList.contains('active');
      isActive ? this._close() : this._open();
    }

    _open() {
      this._menu.classList.add('active');
      this._hamburger.classList.add('is-active');
      this._hamburger.setAttribute('aria-expanded', 'true');
      const icon = this._hamburger.querySelector('i');
      if (icon) icon.className = 'fas fa-times';
    }

    _close() {
      this._menu.classList.remove('active');
      this._hamburger.classList.remove('is-active');
      this._hamburger.setAttribute('aria-expanded', 'false');
      const icon = this._hamburger.querySelector('i');
      if (icon) icon.className = 'fas fa-bars';
    }
  }

  // ── Hours Banner Toggle ────────────────────────────────────────
  class HoursBanner {
    constructor() {
      this._banner = null;
      this._toggleBtn = null;
      this._toggleIcon = null;
      this._isCollapsed = false;
      this._init();
    }

    _init() {
      this._banner = safeGetElement('hours-banner');
      this._toggleBtn = safeGetElement('hours-toggle');
      this._toggleIcon = safeGetElement('hours-toggle-icon');

      if (!this._banner || !this._toggleBtn) return;

      this._toggleBtn.addEventListener('click', () => this._toggle());
    }

    _toggle() {
      this._isCollapsed = !this._isCollapsed;
      this._banner.classList.toggle('collapsed', this._isCollapsed);
      this._toggleBtn.setAttribute('aria-expanded', String(!this._isCollapsed));

      if (this._toggleIcon) {
        this._toggleIcon.className = this._isCollapsed
          ? 'fas fa-chevron-down'
          : 'fas fa-chevron-up';
      }

      // Adjust main nav and hamburger positions
      this._updateFixedElements();
    }

    _updateFixedElements() {
      const nav = safeGetElement('main-nav');
      const hamburger = safeGetElement('hamburger-menu');
      const mobileNav = safeGetElement('mobile-nav-menu');

      const top = this._isCollapsed ? '10px' : '48px';

      if (nav) nav.style.top = top;
      if (hamburger) hamburger.style.top = top;
      if (mobileNav) {
        mobileNav.style.top = this._isCollapsed
          ? '60px'
          : String(CONFIG.BREAKPOINTS.MOBILE + 22) + 'px';
      }
    }
  }

  // ── Menu Category Highlight ─────────────────────────────────────
  class MenuCategoryActive {
    constructor() {
      this._sections = $$('.menu-section');
      this._links = $$('.category-link');

      if (!this._sections.length || !this._links.length) return;

      this._throttledScroll = throttle(() => this._onScroll(), 80);
      this._onScroll();
      window.addEventListener('scroll', this._throttledScroll);
    }

    _onScroll() {
      const scrollPos = window.scrollY + 100;
      let current = '';

      this._sections.forEach((section) => {
        const top = section.offsetTop;
        const height = section.clientHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          current = section.getAttribute('id');
        }
      });

      this._links.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + current);
      });
    }
  }

  // ── Main Application Bootstrap ─────────────────────────────────
  class TaqueriaApp {
    constructor() {
      this._init();
    }

    _init() {
      // Update footer year
      const yearEl = safeGetElement('current-year');
      if (yearEl) yearEl.textContent = new Date().getFullYear();

      // Initialize all modules
      new LanguageManager();
      new LoadingScreen();
      new ScrollReveal();
      new MobileNavigation();
      new HoursBanner();
      new MenuCategoryActive();
    }
  }

  // ── Facebook Plugin Resize Handler ─────────────────────────────
  let fbResizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(fbResizeTimer);
    fbResizeTimer = setTimeout(() => {
      if (typeof FB !== 'undefined' && FB.XFBML) {
        FB.XFBML.parse();
      }
    }, 400);
  });

  // ── Boot ────────────────────────────────────────────────────────
  function boot() {
    new TaqueriaApp();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Export for testing / module usage
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      TaqueriaApp,
      LanguageManager,
      LoadingScreen,
      ScrollReveal,
      MobileNavigation,
      HoursBanner,
      MenuCategoryActive,
    };
  }
})();