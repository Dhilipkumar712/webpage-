/* ============================================
   FUNTECH — Main JavaScript
   ============================================ */
'use strict';

(() => {
  /* --- Theme Toggle --- */
  const initTheme = () => {
    const toggle = document.querySelector('.nav__theme-toggle');
    if (!toggle) return;

    const stored = localStorage.getItem('funtech-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = stored || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
    toggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    toggle.textContent = theme === 'dark' ? '☀️' : '🌙';

    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('funtech-theme', next);
      toggle.setAttribute('aria-label', `Switch to ${next === 'dark' ? 'light' : 'dark'} mode`);
      toggle.textContent = next === 'dark' ? '☀️' : '🌙';
    });
  };

  /* --- Auto-hide Navbar (debounced) --- */
  const initNavbar = () => {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    let lastScroll = 0;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        const currentScroll = window.scrollY;
        if (currentScroll > 100 && currentScroll > lastScroll) {
          nav.classList.add('nav--hidden');
        } else {
          nav.classList.remove('nav--hidden');
        }
        lastScroll = currentScroll;
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
  };

  /* --- Mobile Menu --- */
  const initMobileMenu = () => {
    const hamburger = document.querySelector('.nav__hamburger');
    const mobile = document.querySelector('.nav__mobile');
    if (!hamburger || !mobile) return;

    const links = mobile.querySelectorAll('.nav__mobile-link');

    const closeMenu = () => {
      hamburger.classList.remove('nav__hamburger--active');
      mobile.classList.remove('nav__mobile--open');
      document.body.classList.remove('menu-open');
      hamburger.setAttribute('aria-expanded', 'false');
    };

    const openMenu = () => {
      hamburger.classList.add('nav__hamburger--active');
      mobile.classList.add('nav__mobile--open');
      document.body.classList.add('menu-open');
      hamburger.setAttribute('aria-expanded', 'true');
    };

    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.contains('nav__hamburger--active');
      isOpen ? closeMenu() : openMenu();
    });

    links.forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  };

  /* --- Intersection Observer Animations --- */
  const initAnimations = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const elements = document.querySelectorAll('.animate');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate--visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach(el => observer.observe(el));
  };

  /* --- Count-up Statistics --- */
  const initCountUp = () => {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const animateCount = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const prefix = el.getAttribute('data-prefix') || '';
      const duration = 2000;
      let start = null;

      const step = (timestamp) => {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        el.textContent = `${prefix}${current.toLocaleString()}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = `${prefix}${target.toLocaleString()}${suffix}`;
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    counters.forEach(el => observer.observe(el));
  };

  /* --- Smooth Anchor Scrolling --- */
  const initSmoothScroll = () => {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const id = link.getAttribute('href');
      if (id === '#') return;

      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height'), 10) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  };

  /* --- Form Validation --- */
  const initFormValidation = () => {
    const form = document.querySelector('.js-contact-form');
    if (!form) return;

    const validators = {
      name: (v) => v.trim().length >= 2 ? '' : 'Name must be at least 2 characters.',
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.',
      subject: (v) => v.trim().length >= 3 ? '' : 'Subject must be at least 3 characters.',
      message: (v) => v.trim().length >= 10 ? '' : 'Message must be at least 10 characters.'
    };

    const showError = (input, message) => {
      const group = input.closest('.form__group');
      const errorEl = group.querySelector('.form__error');
      if (message) {
        input.classList.add('form__input--error');
        if (errorEl) {
          errorEl.textContent = message;
          errorEl.setAttribute('role', 'alert');
        }
      } else {
        input.classList.remove('form__input--error');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.removeAttribute('role');
        }
      }
    };

    const validateField = (input) => {
      const name = input.getAttribute('name');
      const validator = validators[name];
      if (!validator) return true;
      const error = validator(input.value);
      showError(input, error);
      return !error;
    };

    form.querySelectorAll('.form__input, .form__textarea').forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.classList.contains('form__input--error')) {
          validateField(input);
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = form.querySelectorAll('.form__input, .form__textarea');
      let valid = true;

      inputs.forEach(input => {
        if (!validateField(input)) valid = false;
      });

      if (valid) {
        const success = form.querySelector('.form__success');
        if (success) success.classList.add('form__success--visible');
        form.reset();
        inputs.forEach(input => showError(input, ''));

        setTimeout(() => {
          if (success) success.classList.remove('form__success--visible');
        }, 5000);
      }
    });
  };

  /* --- Lazy Loading Images --- */
  const initLazyLoad = () => {
    const images = document.querySelectorAll('img[loading="lazy"]');
    if (!images.length) return;

    if ('loading' in HTMLImageElement.prototype) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
            }
            observer.unobserve(img);
          }
        });
      },
      { rootMargin: '200px' }
    );

    images.forEach(img => observer.observe(img));
  };

  /* --- Interactive Checklist --- */
  const initChecklist = () => {
    const checklist = document.querySelector('.checklist');
    if (!checklist) return;

    const items = checklist.querySelectorAll('.checklist__item');
    const progressFill = checklist.querySelector('.checklist__progress-fill');
    const progressText = checklist.querySelector('.checklist__progress-text');
    const total = items.length;

    const updateProgress = () => {
      const checked = checklist.querySelectorAll('.checklist__item--checked').length;
      const pct = total > 0 ? Math.round((checked / total) * 100) : 0;
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressText) progressText.textContent = `${checked} of ${total} completed (${pct}%)`;
    };

    items.forEach(item => {
      item.addEventListener('click', () => {
        item.classList.toggle('checklist__item--checked');
        const box = item.querySelector('.checklist__box');
        if (item.classList.contains('checklist__item--checked')) {
          box.textContent = '✓';
          item.setAttribute('aria-checked', 'true');
        } else {
          box.textContent = '';
          item.setAttribute('aria-checked', 'false');
        }
        updateProgress();
      });

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.click();
        }
      });
    });

    updateProgress();
  };

  /* --- Tabs --- */
  const initTabs = () => {
    document.querySelectorAll('[data-tabs]').forEach(tabContainer => {
      const buttons = tabContainer.querySelectorAll('.tabs__btn');
      const panels = tabContainer.querySelectorAll('.tabs__panel');

      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-tab');

          buttons.forEach(b => {
            b.classList.remove('tabs__btn--active');
            b.setAttribute('aria-selected', 'false');
          });
          panels.forEach(p => p.classList.remove('tabs__panel--active'));

          btn.classList.add('tabs__btn--active');
          btn.setAttribute('aria-selected', 'true');

          const panel = tabContainer.querySelector(`[data-panel="${target}"]`);
          if (panel) panel.classList.add('tabs__panel--active');
        });
      });
    });
  };

  /* --- Init All --- */
  const init = () => {
    initTheme();
    initNavbar();
    initMobileMenu();
    initAnimations();
    initCountUp();
    initSmoothScroll();
    initFormValidation();
    initLazyLoad();
    initChecklist();
    initTabs();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
