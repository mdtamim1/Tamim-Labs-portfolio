const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let preloaderHidden = false;

function initializeAnimations() {
  if (!prefersReducedMotion && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Hide preloader only once
    if (!preloaderHidden) {
      gsap.to('.preloader', {
        opacity: 0,
        visibility: 'hidden',
        duration: 0.75,
        delay: 0.55,
        onComplete: () => {
          const preloader = document.querySelector('.preloader');
          if (preloader) {
            preloader.classList.add('is-hidden');
            preloader.style.display = 'none';
            preloader.setAttribute('aria-hidden', 'true');
          }
        },
      });
      preloaderHidden = true;
    }

    // Animate reveal elements
    const revealItems = document.querySelectorAll('.reveal:not([data-animated="true"])');
    gsap.utils.toArray(revealItems).forEach((item, index) => {
      gsap.fromTo(
        item,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          delay: Math.min(index * 0.05, 0.16),
          ease: 'power3.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 88%',
            once: true,
          },
        }
      );
      item.setAttribute('data-animated', 'true');
    });

    // Animate stat values
    const statValues = document.querySelectorAll('.stat__value:not([data-animated="true"])');
    statValues.forEach((value) => {
      const target = Number(value.dataset.target || 0);
      gsap.fromTo(
        value,
        { textContent: 0 },
        {
          textContent: target,
          duration: 1.3,
          ease: 'power2.out',
          snap: { textContent: 1 },
          scrollTrigger: {
            trigger: value,
            start: 'top 90%',
            once: true,
          },
        }
      );
      value.setAttribute('data-animated', 'true');
    });
  } else {
    document.querySelector('.preloader')?.classList.add('is-hidden');
    document.querySelectorAll('.reveal:not([data-animated="true"])').forEach((item) => {
      item.classList.add('is-visible');
      item.style.opacity = '1';
      item.setAttribute('data-animated', 'true');
    });
  }
}

// Initialize animations on page load
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(initializeAnimations, 100);
});

// Fallback: forcefully hide preloader if still visible after 2 seconds
setTimeout(() => {
  const preloader = document.querySelector('.preloader');
  if (preloader && !preloader.classList.contains('is-hidden')) {
    preloader.classList.add('is-hidden');
    preloader.style.display = 'none';
    preloader.setAttribute('aria-hidden', 'true');
  }
}, 2000);
