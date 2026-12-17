
/* =========================================================
   RAFA CARMONA — MEDIA KIT
   Interações:
   - Menu mobile
   - Indicador da seção ativa
   - Avisos de links pendentes
   - Scroll Reveal
   - Carrossel de Press Materials (3 por vez)
   - Acessibilidade do mapa SVG
========================================================= */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;


  /* ========================================
     HEADER — MENU MOBILE
  ======================================== */

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');

  function closeMenu() {
    if (!menuButton || !nav) return;

    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');

      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation' : 'Open navigation'
      );
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', event => {
      if (
        nav.classList.contains('is-open') &&
        !nav.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }



  // HEADER — ACTIVE SECTION
  const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];

  const navTargets = navLinks
    .map(link => {
      const target = document.querySelector(link.getAttribute('href'));

      return target ? { link, target } : null;
    })
    .filter(Boolean);

  function updateActiveNav() {
    if (!navTargets.length) return;

    const header = document.querySelector('.site-header');
    const headerHeight = header ? header.offsetHeight : 76;
    const activationPoint = headerHeight + 100;

    let currentTarget = navTargets[0];

    navTargets.forEach(item => {
      const targetTop = item.target.getBoundingClientRect().top;

      if (targetTop <= activationPoint) {
        currentTarget = item;
      }
    });

    // Garante que CONTACT seja ativado no final da página
    const reachedPageBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 5;

    if (reachedPageBottom) {
      currentTarget = navTargets[navTargets.length - 1];
    }

    navTargets.forEach(({ link }) => {
      const isActive = link === currentTarget.link;

      link.classList.toggle('active', isActive);

      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, {
    passive: true
  });

  window.addEventListener('resize', updateActiveNav);

  updateActiveNav();



  /* ========================================
     TOAST — AVISOS DE LINKS PENDENTES
  ======================================== */

  const toast = document.querySelector('.toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    window.clearTimeout(toastTimer);

    toastTimer = window.setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }

  document.querySelectorAll(
    '[data-placeholder], [data-material-link]'
  ).forEach(link => {

    link.addEventListener('click', event => {

      const isPending =
        link.getAttribute('aria-disabled') === 'true' ||
        link.classList.contains('is-pending') ||
        !link.getAttribute('href') ||
        link.getAttribute('href') === '#';

      if (!isPending) return;

      event.preventDefault();

      showToast(
        'This material or link will be available when the official file or URL is provided.'
      );

    });

  });



 
/* ========================================
   SCROLL REVEAL — ENTRADA SUAVE
   EXPERTISE / AUDIENCE NÃO FICAM APAGADOS
======================================== */

const revealTargets = document.querySelectorAll(`
  .hero-copy,
  .hero-facts,
  .about-photo,
  .about-intro,
  .about-highlights,
  .section-heading,
  .timeline-card,
  .mission-main,
  .mission-pillars,
  .project-card,
  .press-card,
  .contact-panel,

    /* NOVA SEÇÃO EXPERTISE + AUDIENCE */
  #expertise .expertise-column,
  #expertise .audience-column,
  #expertise .audience-metrics,

  footer
  
`);

if (
  reduceMotion ||
  !('IntersectionObserver' in window)
) {
  revealTargets.forEach(element => {
    element.classList.add('visible');
  });
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -45px 0px'
  });

  revealTargets.forEach((element, index) => {
    element.classList.add('reveal');
    element.style.transitionDelay =
      `${Math.min(index % 5, 4) * 70}ms`;

    revealObserver.observe(element);
  });
}

/* GARANTIA DE VISIBILIDADE DA NOVA SEÇÃO */

document.querySelectorAll(
  '#expertise .expertise-column, #expertise .audience-column, #expertise .audience-metrics'
).forEach(element => {
  element.classList.remove('reveal');
  element.classList.add('visible');
  element.style.opacity = '1';
  element.style.visibility = 'visible';
  element.style.transform = 'none';
});



  /* ========================================
     PRESS MATERIALS — CARROSSEL
     3 MATERIAIS POR VEZ
  ======================================== */

  const pressTrack = document.querySelector(
    '#press-materials-track'
  );

  const pressCarousel = document.querySelector(
    '.press-carousel'
  );

  if (pressTrack && pressCarousel) {

    const cards = [
      ...pressTrack.querySelectorAll('.press-card')
    ];

    const previousButton = pressCarousel.querySelector(
      '.press-prev'
    );

    const nextButton = pressCarousel.querySelector(
      '.press-next'
    );

    const cardsPerPage = 3;

    let currentPage = 0;

    const totalPages = Math.max(
      1,
      Math.ceil(cards.length / cardsPerPage)
    );

    pressTrack.setAttribute('aria-live', 'polite');
    pressTrack.setAttribute('aria-atomic', 'false');

    function renderPressPage() {

      const firstCard = currentPage * cardsPerPage;

      const lastCard = firstCard + cardsPerPage;

      cards.forEach((card, index) => {

        const isVisible =
          index >= firstCard && index < lastCard;

        card.hidden = !isVisible;

        card.style.display = isVisible ? '' : 'none';

        card.setAttribute(
          'aria-hidden',
          String(!isVisible)
        );

        if (!isVisible) {

          card.querySelectorAll('a, button').forEach(control => {
            control.setAttribute('tabindex', '-1');
          });

        } else {

          card.querySelectorAll('a, button').forEach(control => {
            control.removeAttribute('tabindex');
          });

        }

      });

      if (previousButton) {
        previousButton.disabled = currentPage === 0;
      }

      if (nextButton) {
        nextButton.disabled =
          currentPage >= totalPages - 1;
      }

      pressCarousel.dataset.page = String(currentPage + 1);

      pressCarousel.dataset.totalPages = String(totalPages);

    }


    /* BOTÃO ANTERIOR */

    previousButton?.addEventListener('click', () => {

      if (currentPage <= 0) return;

      currentPage--;

      renderPressPage();

    });


    /* BOTÃO PRÓXIMO */

    nextButton?.addEventListener('click', () => {

      if (currentPage >= totalPages - 1) return;

      currentPage++;

      renderPressPage();

    });


    renderPressPage();

  }
  

  /* ========================================
     GLOBAL AUDIENCE — ANIMAÇÃO DO GRÁFICO
     As barras crescem quando entram na tela
  ======================================== */

  const audienceChart = document.querySelector(
    '#expertise .audience-chart'
  );

  if (audienceChart) {

    const chartBars = audienceChart.querySelectorAll(
      '.chart-bar'
    );

    // Guarda a largura original de cada barra
    chartBars.forEach(bar => {
      const finalWidth = bar.style.getPropertyValue('--bar-width');

      bar.dataset.finalWidth = finalWidth;

      bar.style.width = '0%';
    });

    if (
      reduceMotion ||
      !('IntersectionObserver' in window)
    ) {
      chartBars.forEach(bar => {
        bar.style.width = bar.dataset.finalWidth;
      });

    } else {

      const chartObserver = new IntersectionObserver(
        entries => {

          entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            chartBars.forEach((bar, index) => {

              window.setTimeout(() => {
                bar.style.width = bar.dataset.finalWidth;
              }, index * 110);

            });

            chartObserver.unobserve(entry.target);

          });

        },
        {
          threshold: 0.25
        }
      );

      chartObserver.observe(audienceChart);
    }
  }


  /* ========================================
     HERO FACTS
     MANTÉM AS INFORMAÇÕES ESTÁTICAS
  ======================================== */

  const heroFactsTrack = document.querySelector(
    '.hero-facts-track'
  );

  if (heroFactsTrack) {

    heroFactsTrack.style.transform = 'none';

    heroFactsTrack
      .getAnimations()
      .forEach(animation => animation.cancel());

  }


    // DOWNLOAD MEDIA KIT — SAVE AS PDF
  const mediaKitButtons = [
    document.querySelector('#download-media-kit-hero'),
    document.querySelector('#download-media-kit')
  ].filter(Boolean);

  mediaKitButtons.forEach(button => {
    button.addEventListener('click', () => {
      window.print();
    });
  });

})();
