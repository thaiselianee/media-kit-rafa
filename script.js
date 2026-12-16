
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
    });
  });
}


/* ========================================
   HEADER - INDICADOR DA SEÇÃO ATIVA
======================================== */

const navLinks = document.querySelectorAll('.main-nav a');

const sections = [...navLinks]
  .map(link => {
    const section = document.querySelector(link.getAttribute('href'));
    return section ? { link, section } : null;
  })
  .filter(Boolean);

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.remove('active'));

        const activeLink = sections.find(
          item => item.section === entry.target
        );

        if (activeLink) {
          activeLink.link.classList.add('active');
        }
      }
    });
  }, {
    rootMargin: '-100px 0px -65% 0px',
    threshold: 0
  });

  sections.forEach(item => {
    sectionObserver.observe(item.section);
  });
}


/* ========================================
   TOAST - AVISOS
======================================== */

const toast = document.querySelector('.toast');
let toastTimer;

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

document.querySelectorAll('[data-placeholder], .press-link').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();

    showToast(
      'This material or link will be added when the official asset is provided.'
    );
  });
});


/* ========================================
   SCROLL REVEAL - ANIMAÇÃO DAS SEÇÕES
======================================== */

const revealTargets = document.querySelectorAll(`
  .hero-content,
  .hero-facts,
  .mission-main,
  .mission-pillars article,
  .timeline article,
  .expertise,
  .expertise-list div,
  .audience > *,
  .project-card,
  .media-card,
  .press-link,
  .press-layout,
  .footer
`);

const reduceMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

if ('IntersectionObserver' in window && !reduceMotion) {

  const revealObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        entry.target.classList.add('visible');

        revealObserver.unobserve(entry.target);

      }

    });

  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -45px 0px'
  });

  revealTargets.forEach(element => {

    element.classList.add('reveal');

    revealObserver.observe(element);

  });

} else {

  revealTargets.forEach(element => {
    element.classList.add('visible');
  });

}

/* ========================================
   HERO - ESTEIRA VERTICAL CONTÍNUA
======================================== */

const heroFactsContainer = document.querySelector('.hero-facts');

if (heroFactsContainer) {
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const facts = [...heroFactsContainer.querySelectorAll('.hero-fact')];

  if (!reduceMotion && facts.length === 4) {
    const track = document.createElement('div');
    track.className = 'hero-facts-track';

    facts.forEach(fact => {
      track.appendChild(fact);
    });

    heroFactsContainer.appendChild(track);

    let running = false;
    let currentAnimation = null;

    async function startLoop() {
      if (running) return;

      running = true;

      while (running) {
        const first = track.children[0];
        const second = track.children[1];

        if (!first || !second) break;

        const step =
          second.getBoundingClientRect().top -
          first.getBoundingClientRect().top;

        currentAnimation = track.animate(
          [
            { transform: 'translateY(0)' },
            { transform: `translateY(-${step}px)` }
          ],
          {
            duration: 800,
            easing: 'linear',
            fill: 'forwards'
          }
        );

        try {
          await currentAnimation.finished;
        } catch {
          break;
        }

        if (!running) break;

        track.appendChild(track.firstElementChild);

        currentAnimation.cancel();
        currentAnimation = null;
      }
    }

    function stopLoop() {
      running = false;

      if (currentAnimation) {
        currentAnimation.cancel();
        currentAnimation = null;
      }

      track.style.transform = 'translateY(0)';
    }

    heroFactsContainer.addEventListener('pointerenter', startLoop);
    heroFactsContainer.addEventListener('pointerleave', stopLoop);
  }
}


/* ========================================
   AUDIENCE MAP
   A INTERAÇÃO DO NOVO MAPA SVG FICA NO HTML
======================================== */

// O novo mapa é construído e controlado pelo script
// que acompanha a seção expertise-audience no HTML.
//
// Não adicionar aqui outra lógica de mapa para evitar:
// - duplicação dos marcadores;
// - conflito entre os controles de zoom;
// - conflito na seleção das regiões;
// - perda do destaque geográfico em SVG.
