(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const lerp = (from, to, amount) => from + (to - from) * amount;

  /* ==========================================================================
     Menu mobile
     ========================================================================== */
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  const desktopQuery = window.matchMedia('(min-width: 821px)');

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };

  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (nav.classList.contains('open') && !event.target.closest('.header')) setMenu(false);
  });
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches) setMenu(false);
  });

  /* ==========================================================================
     Lien actif dans la navigation
     ========================================================================== */
  const navLinks = [...document.querySelectorAll('.nav a')];
  const linksById = new Map(navLinks.map((link) => [link.getAttribute('href').slice(1), link]));

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = linksById.get(entry.target.id);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach((item) => item.removeAttribute('aria-current'));
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });

    linksById.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ==========================================================================
     Apparition au défilement (reveal + cascade)
     ========================================================================== */
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    [...group.children].forEach((child, index) => {
      child.style.setProperty('--i', String(index));
    });
  });

  const revealItems = [...document.querySelectorAll('[data-reveal]')];

  if ('IntersectionObserver' in window && !reduceMotion) {
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealItems.forEach((item) => reveal.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* ==========================================================================
     Compteurs animés (2+ ans, 4+ projets)
     ========================================================================== */
  const animateCount = (element) => {
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target)) return;

    if (reduceMotion) {
      element.textContent = String(target);
      return;
    }

    const duration = 1500;
    const startedAt = performance.now();

    const tick = (now) => {
      const progress = clamp((now - startedAt) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const countables = [...document.querySelectorAll('[data-count]')];

  if (countables.length) {
    if ('IntersectionObserver' in window) {
      const countObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        });
      }, { threshold: 0.6 });

      countables.forEach((element) => countObserver.observe(element));
    } else {
      countables.forEach(animateCount);
    }
  }

  /* ==========================================================================
     Texte « grignoté » au défilement (à propos)
     ========================================================================== */
  const aboutLead = document.querySelector('[data-words]');
  let aboutWords = [];
  let lastLitWords = -1;

  if (aboutLead) {
    const words = aboutLead.textContent.trim().split(/\s+/).filter(Boolean);
    const fragment = document.createDocumentFragment();

    words.forEach((word, index) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.textContent = word;
      fragment.append(span);
      if (index < words.length - 1) fragment.append(' ');
    });

    aboutLead.textContent = '';
    aboutLead.append(fragment);
    aboutLead.classList.add('is-split');
    aboutWords = [...aboutLead.querySelectorAll('.w')];
  }

  const updateAboutWords = () => {
    if (!aboutLead || !aboutWords.length || reduceMotion) return;

    const rect = aboutLead.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = clamp((viewport * 0.85 - rect.top) / (rect.height + viewport * 0.4), 0, 1);
    const lit = Math.ceil(progress * aboutWords.length);

    if (lit === lastLitWords) return;
    lastLitWords = lit;
    aboutWords.forEach((word, index) => {
      word.classList.toggle('is-lit', index < lit);
    });
  };

  /* ==========================================================================
     En-tête, progression de lecture, retour en haut
     ========================================================================== */
  const header = document.getElementById('header');
  const progressBar = document.getElementById('scrollProgress');
  const toTop = document.getElementById('toTop');
  const portraitStage = document.getElementById('portraitStage');

  let scrollQueued = false;

  const onScroll = () => {
    scrollQueued = false;

    const scrollY = window.scrollY || root.scrollTop;
    const scrollable = root.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? clamp(scrollY / scrollable, 0, 1) : 0;

    header.classList.toggle('is-scrolled', scrollY > 10);
    progressBar.style.transform = `scaleX(${progress})`;
    toTop.classList.toggle('is-visible', scrollY > 720);

    if (portraitStage && !reduceMotion) {
      portraitStage.style.setProperty('--scroll', String(-clamp(scrollY * 0.045, 0, 26)));
    }

    updateAboutWords();
  };

  const requestScrollUpdate = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(onScroll);
  };

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  onScroll();

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ==========================================================================
     Parallaxe + halo lumineux de l'accueil
     ========================================================================== */
  const hero = document.getElementById('accueil');
  const spotlight = document.getElementById('heroSpotlight');

  if (hero && finePointer && !reduceMotion) {
    let heroQueued = false;
    let pointerX = 0.5;
    let pointerY = 0.4;

    const renderHero = () => {
      heroQueued = false;

      if (spotlight) {
        spotlight.style.setProperty('--mx', `${pointerX * 100}%`);
        spotlight.style.setProperty('--my', `${pointerY * 100}%`);
      }

      if (portraitStage) {
        portraitStage.style.setProperty('--px', String((pointerX - 0.5) * 2));
        portraitStage.style.setProperty('--py', String((pointerY - 0.5) * 2));
      }
    };

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      pointerX = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      pointerY = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      hero.classList.add('is-pointer');

      if (!heroQueued) {
        heroQueued = true;
        requestAnimationFrame(renderHero);
      }
    });

    hero.addEventListener('pointerleave', () => {
      hero.classList.remove('is-pointer');
      heroQueued = false;
      if (portraitStage) {
        portraitStage.style.setProperty('--px', '0');
        portraitStage.style.setProperty('--py', '0');
      }
      if (spotlight) {
        spotlight.style.setProperty('--mx', '72%');
        spotlight.style.setProperty('--my', '38%');
      }
    });
  }

  /* ==========================================================================
     Cartes projets : inclinaison 3D + reflet qui suit le curseur
     ========================================================================== */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const maxTilt = 5;

      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        card.classList.add('tilting');
        card.style.setProperty('--ry', `${lerp(-maxTilt, maxTilt, x)}deg`);
        card.style.setProperty('--rx', `${lerp(maxTilt, -maxTilt, y)}deg`);
        card.style.setProperty('--gx', `${x * 100}%`);
        card.style.setProperty('--gy', `${y * 100}%`);
      });

      card.addEventListener('pointerleave', () => {
        card.classList.remove('tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--gx', '50%');
        card.style.setProperty('--gy', '50%');
      });
    });
  }

  /* ==========================================================================
     Boutons « magnétiques »
     ========================================================================== */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-magnetic]').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        button.style.transform = `translate3d(${(x * 0.16).toFixed(2)}px, ${(y * 0.22).toFixed(2)}px, 0)`;
      });

      button.addEventListener('pointerleave', () => {
        button.style.transform = '';
      });
    });
  }

  /* ==========================================================================
     Galerie 3D des projets : carrousel orbital
     ========================================================================== */
  const orbitStage = document.querySelector('[data-orbit]');

  if (orbitStage) {
    const orbitCards = [...orbitStage.querySelectorAll('[data-orbit-card]')];
    const orbitPrev = document.querySelector('[data-orbit-prev]');
    const orbitNext = document.querySelector('[data-orbit-next]');
    const orbitToggle = document.querySelector('[data-orbit-toggle]');
    const orbitStep = 360 / orbitCards.length;

    let orbitRotation = 0;
    let orbitTarget = null;
    let orbitAuto = !reduceMotion;
    let orbitHold = 0;
    let orbitHovered = false;
    let orbitInView = false;
    let orbitDragging = false;
    let orbitPointer = null;
    let orbitStartX = 0;
    let orbitStartRotation = 0;
    let orbitMoved = 0;
    let orbitSuppressClick = false;
    let orbitLastTime = 0;
    let orbitLastKey = '';
    let orbitPaused = null;

    const orbitFocusVisible = () => {
      const active = document.activeElement;
      return Boolean(active && orbitStage.contains(active) && active.matches(':focus-visible'));
    };

    const orbitShouldSpin = (now) =>
      orbitAuto &&
      !reduceMotion &&
      !orbitDragging &&
      !orbitHovered &&
      !orbitFocusVisible() &&
      orbitInView &&
      !document.hidden &&
      now > orbitHold;

    const refreshOrbitPause = () => {
      const paused = !orbitShouldSpin(performance.now());
      if (paused === orbitPaused) return;
      orbitPaused = paused;
      orbitStage.classList.toggle('is-paused', paused);
    };

    const orbitRender = (force = false) => {
      const width = orbitStage.clientWidth;
      const key = `${orbitRotation.toFixed(2)}:${width}`;
      if (!force && key === orbitLastKey) return;
      orbitLastKey = key;

      const radius = clamp(width * 0.32, 132, 420);

      orbitCards.forEach((card, index) => {
        const angle = orbitRotation + index * orbitStep;
        const radians = (angle * Math.PI) / 180;
        const x = Math.sin(radians) * radius;
        const depth = (Math.cos(radians) + 1) / 2;
        const z = -radius * (1 - Math.cos(radians)) * 0.5;
        const normalized = ((((-angle % 360) + 540) % 360) - 180) * 0.38;
        const focused = card.matches(':focus-visible');
        const scale = 0.8 + depth * 0.2;
        const lift = (1 - depth) * -8;

        card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${lift.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${normalized.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = focused ? '1' : (0.42 + depth * 0.58).toFixed(3);
        card.style.zIndex = String(Math.round(depth * 100));
      });
    };

    const orbitMove = (offset) => {
      const nearest = Math.round(orbitRotation / orbitStep) * orbitStep;
      orbitTarget = nearest + offset * orbitStep;
      orbitHold = performance.now() + 2600;
    };

    const orbitFrame = (now) => {
      const delta = orbitLastTime ? Math.min((now - orbitLastTime) / 1000, 0.05) : 0;
      orbitLastTime = now;

      if (orbitTarget !== null) {
        const distance = orbitTarget - orbitRotation;

        if (reduceMotion || Math.abs(distance) < 0.06) {
          orbitRotation = orbitTarget;
          orbitTarget = null;
        } else {
          orbitRotation += distance * Math.min(1, delta * 9);
        }
      } else if (orbitShouldSpin(now)) {
        orbitRotation += delta * 8;
      }

      refreshOrbitPause();
      orbitRender();
      requestAnimationFrame(orbitFrame);
    };

    orbitPrev?.addEventListener('click', () => orbitMove(1));
    orbitNext?.addEventListener('click', () => orbitMove(-1));

    if (orbitToggle) {
      if (reduceMotion) {
        orbitToggle.disabled = true;
        orbitToggle.textContent = 'Anim. off';
        orbitToggle.setAttribute('aria-pressed', 'false');
        orbitToggle.setAttribute('aria-label', 'Animations désactivées par les préférences système');
      } else {
        orbitToggle.addEventListener('click', () => {
          orbitAuto = !orbitAuto;
          orbitToggle.setAttribute('aria-pressed', String(orbitAuto));
          orbitToggle.setAttribute('aria-label', orbitAuto ? 'Mettre la rotation automatique en pause' : 'Reprendre la rotation automatique');
          orbitToggle.textContent = orbitAuto ? 'Pause' : 'Lecture';
          orbitHold = performance.now() + 400;
          refreshOrbitPause();
        });
      }
    }

    orbitStage.setAttribute('tabindex', '0');
    orbitStage.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        orbitMove(1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        orbitMove(-1);
      }
    });

    if (!reduceMotion) {
      orbitStage.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;

        orbitDragging = true;
        orbitPointer = event.pointerId;
        orbitStartX = event.clientX;
        orbitStartRotation = orbitRotation;
        orbitMoved = 0;
        orbitTarget = null;
        orbitStage.classList.add('grabbing');

        try {
          orbitStage.setPointerCapture(event.pointerId);
        } catch {
          /* Le pointeur peut déjà être relâché. */
        }

        refreshOrbitPause();
      });

      orbitStage.addEventListener('pointermove', (event) => {
        if (!orbitDragging || event.pointerId !== orbitPointer) return;

        const delta = event.clientX - orbitStartX;
        orbitMoved = Math.max(orbitMoved, Math.abs(delta));
        orbitRotation = orbitStartRotation + delta * 0.28;
      });

      const endOrbitDrag = (event) => {
        if (!orbitDragging || (event && event.pointerId !== orbitPointer)) return;

        orbitDragging = false;
        orbitStage.classList.remove('grabbing');

        try {
          if (orbitPointer !== null && orbitStage.hasPointerCapture(orbitPointer)) {
            orbitStage.releasePointerCapture(orbitPointer);
          }
        } catch {
          /* Le pointeur a déjà été relâché par le navigateur. */
        }

        orbitPointer = null;

        if (orbitMoved > 4) {
          orbitTarget = Math.round(orbitRotation / orbitStep) * orbitStep;
          orbitHold = performance.now() + 1600;
        }

        if (orbitMoved > 6) {
          orbitSuppressClick = true;
          window.setTimeout(() => {
            orbitSuppressClick = false;
          }, 400);
        }

        refreshOrbitPause();
      };

      orbitStage.addEventListener('pointerup', endOrbitDrag);
      orbitStage.addEventListener('pointercancel', endOrbitDrag);
      document.addEventListener('pointerup', endOrbitDrag);
      document.addEventListener('pointercancel', endOrbitDrag);
      orbitStage.addEventListener('dragstart', (event) => event.preventDefault());

      orbitStage.addEventListener('click', (event) => {
        if (!orbitSuppressClick) return;
        orbitSuppressClick = false;
        event.preventDefault();
        event.stopPropagation();
      }, true);
    }

    orbitCards.forEach((card, index) => {
      card.addEventListener('focus', () => {
        if (orbitDragging || !card.matches(':focus-visible')) return;

        const desired = -index * orbitStep;
        const turns = Math.round((orbitRotation - desired) / 360);
        orbitTarget = desired + turns * 360;
        orbitHold = performance.now() + 2600;
      });
    });

    orbitStage.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      orbitHovered = true;
      refreshOrbitPause();
    });

    orbitStage.addEventListener('pointerleave', () => {
      orbitHovered = false;
      refreshOrbitPause();
    });

    if ('IntersectionObserver' in window) {
      const orbitObserver = new IntersectionObserver((entries) => {
        orbitInView = entries[0].isIntersecting;
        refreshOrbitPause();
      }, { threshold: 0.15 });

      orbitObserver.observe(orbitStage);
    } else {
      orbitInView = true;
    }

    document.addEventListener('visibilitychange', refreshOrbitPause);
    window.addEventListener('resize', () => orbitRender(true));

    orbitStage.classList.add('is-3d');
    refreshOrbitPause();
    orbitRender(true);
    requestAnimationFrame(orbitFrame);
  }

  /* ==========================================================================
     Année du pied de page
     ========================================================================== */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

})();
