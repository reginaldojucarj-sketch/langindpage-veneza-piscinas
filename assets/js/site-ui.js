(function () {
  'use strict';

  if (window.location.origin === 'https://equipamentos.venezapiscinas.com.br') {
    const preferenceKey = 'veneza-whatsapp-measurement';
    const adsId = 'AW-18606466471';
    const analyticsId = 'G-FF129KT040';
    let storedChoice = readChoice();
    let choice = storedChoice;
    let tagLoaded = false;

    const settings = document.createElement('details');
    settings.className = 'measurement-settings';
    const summary = document.createElement('summary');
    summary.textContent = 'Preferências de medição';
    const description = document.createElement('p');
    description.textContent = 'Permita que o Google Analytics e o Google Ads meçam cliques para abrir o WhatsApp.';
    const preference = document.createElement('button');
    preference.type = 'button';
    settings.append(summary, description, preference);
    document.querySelector('footer')?.append(settings);

    function readChoice() {
      try {
        return localStorage.getItem(preferenceKey);
      } catch {
        // An unavailable storage does not override the current page choice.
        return undefined;
      }
    }

    function consentState(value) {
      return {
        analytics_storage: value,
        ad_storage: value,
        ad_user_data: value,
        ad_personalization: 'denied'
      };
    }

    function updateMeasurement() {
      const enabled = choice === 'allowed';
      preference.textContent = enabled ? 'Desativar medição' : 'Permitir medição';
      if (!enabled && !tagLoaded) return;
      if (!tagLoaded) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
        window.gtag('consent', 'default', consentState('denied'));
      }
      window.gtag('consent', 'update', consentState(enabled ? 'granted' : 'denied'));
      if (tagLoaded) return;

      tagLoaded = true;
      window.gtag('js', new Date());
      window.gtag('config', adsId, { allow_ad_personalization_signals: false });
      window.gtag('config', analyticsId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + adsId;
      document.head.append(tag);
    }

    function syncChoice() {
      const value = readChoice();
      if (value === undefined || value === storedChoice) return;
      storedChoice = value;
      choice = value;
      updateMeasurement();
    }

    preference.addEventListener('click', function () {
      syncChoice();
      choice = choice === 'allowed' ? 'denied' : 'allowed';
      try {
        localStorage.setItem(preferenceKey, choice);
        storedChoice = choice;
      } catch {
        // Keep the choice on this page when it cannot be written to storage.
      }
      updateMeasurement();
    });
    window.addEventListener('storage', function (event) {
      if (event.key === preferenceKey || event.key === null) syncChoice();
    });
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) syncChoice();
    });
    updateMeasurement();

    function handleWhatsAppClick(event) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const middleClick = event.type === 'auxclick';
      if (middleClick ? event.button !== 1 : event.button !== 0) return;
      const link = event.target.closest('a[href^="https://wa.me/"], a[href^="https://api.whatsapp.com/"]');
      if (!link) return;
      syncChoice();
      if (choice !== 'allowed') return;

      const conversion = { send_to: adsId + '/yYLVCKKp7cgdEKfLoKhF' };
      if (!middleClick && (!link.target || link.target === '_self')
          && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        let navigated = false;
        const finish = function () {
          if (navigated) return;
          navigated = true;
          window.location.assign(link.href);
        };
        window.setTimeout(finish, 500);
        conversion.event_callback = finish;
        conversion.event_timeout = 500;
      }
      window.gtag('event', 'whatsapp_click', {
        send_to: analyticsId,
        page_location: window.location.origin + window.location.pathname,
        page_referrer: ''
      });
      window.gtag('event', 'conversion', conversion);
    }

    document.addEventListener('click', handleWhatsAppClick);
    document.addEventListener('auxclick', handleWhatsAppClick);
  }

  const siteHeader = document.querySelector('.site-header');
  const productNavigation = siteHeader ? siteHeader.querySelector('.main-nav') : null;
  const productMenuToggle = siteHeader ? siteHeader.querySelector('.compact-products-toggle') : null;
  let headerUpdatePending = false;

  function closeProductMenu(restoreFocus) {
    if (!productNavigation || !productMenuToggle) return;
    productNavigation.classList.remove('is-open');
    productMenuToggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) productMenuToggle.focus();
  }

  function updateCompactHeader() {
    if (!siteHeader) return;

    const isMobile = window.matchMedia('(max-width: 1000px)').matches;
    const isShortLandscape = window.matchMedia('(orientation: landscape) and (max-height: 600px)').matches;
    const isCompact = siteHeader.classList.contains('is-compact');
    const compactThreshold = isShortLandscape ? 24 : 72;
    const shouldCompact = isMobile && (isCompact ? window.scrollY > 12 : window.scrollY >= compactThreshold);

    siteHeader.classList.toggle('is-compact', shouldCompact);
    document.documentElement.classList.toggle('header-compact', shouldCompact);
    if (!shouldCompact) closeProductMenu(false);
    headerUpdatePending = false;
  }

  function requestHeaderUpdate() {
    if (headerUpdatePending) return;
    headerUpdatePending = true;
    window.requestAnimationFrame(updateCompactHeader);
  }

  if (siteHeader) {
    window.addEventListener('scroll', requestHeaderUpdate, { passive: true });
    window.addEventListener('resize', requestHeaderUpdate);
    updateCompactHeader();
  }

  if (productNavigation && productMenuToggle) {
    productMenuToggle.addEventListener('click', function () {
      const willOpen = !productNavigation.classList.contains('is-open');
      productNavigation.classList.toggle('is-open', willOpen);
      productMenuToggle.setAttribute('aria-expanded', String(willOpen));
    });

    productNavigation.querySelectorAll('[data-modal-link]').forEach(function (link) {
      link.addEventListener('click', function () {
        closeProductMenu(false);
      });
    });

    document.addEventListener('click', function (event) {
      if (!productNavigation.classList.contains('is-open')) return;
      if (!productNavigation.contains(event.target)) closeProductMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !productNavigation.classList.contains('is-open')) return;
      closeProductMenu(true);
    });
  }

  const backToTopButton = document.querySelector('.back-to-top');
  let backToTopWasVisible = false;

  function updateBackToTop() {
    if (!backToTopButton) return;

    const isVisible = window.scrollY >= 150;
    backToTopButton.hidden = !isVisible;

    if (isVisible && !backToTopWasVisible) backToTopButton.classList.add('is-bouncing');
    if (!isVisible) backToTopButton.classList.remove('is-bouncing');
    backToTopWasVisible = isVisible;
  }

  if (backToTopButton) {
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    backToTopButton.addEventListener('mouseenter', function () {
      backToTopButton.classList.remove('is-bouncing');
    });
    backToTopButton.addEventListener('click', function () {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      window.scrollTo({ top: 0, behavior: behavior });
    });
    updateBackToTop();
  }

  const whatsappButton = document.querySelector('.whatsapp-float');
  if (whatsappButton) {
    window.setTimeout(function () {
      whatsappButton.classList.remove('is-intro');
    }, 3000);
  }

  const allowsMotion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && allowsMotion) {
    const revealSelector = [
      '.hero-panel',
      '.section-heading',
      '.priority-card',
      '.catalog-card',
      '.advantage-card',
      '.scope-note',
      '.step',
      '.gallery-card',
      '.quote',
      '.faq-panel',
      '.cta-panel'
    ].join(',');
    const revealItems = document.querySelectorAll(revealSelector);
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (item) {
      item.classList.add('reveal-item');
      revealObserver.observe(item);
    });
    document.documentElement.classList.add('js-reveal');
  }
}());
