// Load content from JSON and render dynamically
let contentData = {};

async function loadContent() {
  try {
    const response = await fetch('data/content.json');
    if (!response.ok) throw new Error('Failed to load content');
    contentData = await response.json();
    renderSite();
    initInteractions();
  } catch (error) {
    console.error('Error loading content:', error);
  }
}

function renderSite() {
  renderHero();
  renderAbout();
  renderSkills();
  renderServices();
  renderPortfolio();
  renderExperience();
  renderTestimonials();
  renderStats();
  renderContact();
  updateSiteMeta();
  // Re-initialize animations for dynamically-added elements
  if (typeof initializeAnimations === 'function') {
    initializeAnimations();
  }
}

function updateSiteMeta() {
  document.title = contentData.site.title;
  document.querySelector('meta[name="description"]').content = contentData.site.description;
  document.querySelector('meta[property="og:title"]').content = contentData.site.title;
  const brands = document.querySelectorAll('.brand span:last-child');
  brands.forEach(brand => brand.textContent = contentData.site.brandName);
}

function renderHero() {
  const h = contentData.hero;
  const s = document.querySelector('.hero');
  if (!s) return;
  const e = s.querySelector('.eyebrow');
  const t = s.querySelector('h1');
  const o = s.querySelector('.hero__lede');
  const i = s.querySelector('.hero__highlights');
  e && (e.textContent = h.eyebrow);
  t && (t.textContent = h.headline);
  o && (o.textContent = h.subheading);
  const n = s.querySelector('.hero__actions .button');
  const r = s.querySelector('.hero__actions .button--ghost');
  n && (n.textContent = h.ctaMain, n.href = h.ctaMainHref);
  r && (r.textContent = h.ctaSecondary, r.href = h.ctaSecondaryHref);
  i && (i.innerHTML = h.highlights.map(e => `<li>${e}</li>`).join(''));
}

function renderAbout() {
  const e = contentData.about;
  const t = document.querySelector('.about');
  if (!t) return;
  const o = t.querySelector('.eyebrow');
  const i = t.querySelector('h2');
  const n = t.querySelectorAll('p');
  const r = t.querySelector('.facts');
  o && (o.textContent = e.eyebrow);
  i && (i.textContent = e.headline);
  const s = Array.from(n).filter(e => '' === e.className);
  e.paragraphs.forEach((e, t) => {
    s[t] && (s[t].textContent = e);
  });
  r && (r.innerHTML = e.facts.map(e => `\n        <div class="fact">\n          <span>${e.label}</span>\n          <strong>${e.value}</strong>\n        </div>\n      `).join(''));
}

function renderSkills() {
  const e = contentData.skills;
  const t = document.querySelector('#skills');
  if (!t) return;
  const o = t.querySelector('.section-heading');
  const i = t.querySelector('.skills-grid');
  o && (o.querySelector('.eyebrow').textContent = e.eyebrow, o.querySelector('h2').textContent = e.headline);
  i && (i.innerHTML = e.items.map(e => `\n      <article class="card reveal">\n        <span class="card__number">${e.number}</span>\n        <h3>${e.title}</h3>\n        <p>${e.description}</p>\n      </article>\n    `).join(''));
}

function renderServices() {
  const e = contentData.services;
  const t = document.querySelector('#services');
  if (!t) return;
  const o = t.querySelector('.services-grid');
  o && (o.innerHTML = e.map(e => `\n      <article class="service-card reveal">\n        <i data-lucide="${e.icon}"><\/i>\n        <h3>${e.title}<\/h3>\n        <p>${e.description}<\/p>\n      <\/article>\n    `).join(''));
  'undefined' != typeof lucide && lucide.createIcons();
}

function renderPortfolio() {
  const portfolio = contentData.portfolio;
  const section = document.querySelector('#portfolio');
  if (!section) return;
  
  const heading = section.querySelector('.section-heading');
  const grid = section.querySelector('.portfolio-grid');
  
  if (heading) {
    heading.querySelector('.eyebrow').textContent = portfolio.eyebrow;
    heading.querySelector('h2').textContent = portfolio.headline;
  }
  
  if (grid) {
    grid.innerHTML = portfolio.projects.map(project => {
      const tags = Array.isArray(project.tags) ? project.tags : [];
      const tagsHTML = tags.map(tag => `<span>${tag}</span>`).join('');
      return `
        <article class="portfolio-card reveal" data-category="${project.category}">
          <img src="${project.image}" alt="${project.title} preview" />
          <div class="portfolio-card__content">
            <div>
              <h3>${project.title}</h3>
              <p>${project.description}</p>
            </div>
            <div class="portfolio-card__tags">
              ${tagsHTML}
            </div>
            <div class="portfolio-card__links">
              <a href="${project.demoUrl}" aria-label="View live demo">Live demo</a>
              <a href="${project.githubUrl}" aria-label="Open GitHub">GitHub</a>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }
}

function renderExperience() {
  const e = contentData.experience;
  const t = document.querySelector('#experience');
  if (!t) return;
  const o = t.querySelector('.section-heading');
  const i = t.querySelector('.timeline');
  o && (o.querySelector('.eyebrow').textContent = e.eyebrow, o.querySelector('h2').textContent = e.headline);
  i && (i.innerHTML = e.timeline.map(e => `\n      <article class="timeline-entry">\n        <span class="timeline-entry__year">${e.year}<\/span>\n        <div>\n          <h3>${e.title}<\/h3>\n          <p>${e.description}<\/p>\n        <\/div>\n      <\/article>\n    `).join(''));
}

function renderTestimonials() {
  const e = contentData.testimonials;
  const t = document.querySelector('.testimonials-section');
  if (!t) return;
  const o = t.querySelector('.section-heading');
  const i = t.querySelector('.testimonial-track');
  const n = t.querySelector('.testimonial-dots');
  o && (o.querySelector('.eyebrow').textContent = e.eyebrow, o.querySelector('h2').textContent = e.headline);
  i && (i.innerHTML = e.items.map((e, t) => `\n      <article class="testimonial ${0 === t ? 'is-active' : ''}">\n        <p>"${e.quote}"<\/p>\n        <div>\n          <strong>${e.name}<\/strong>\n          <span>${e.role}, ${e.company}<\/span>\n        <\/div>\n      <\/article>\n    `).join(''));
  n && (n.innerHTML = e.items.map((e, t) => `<button class="testimonial-dots__button ${0 === t ? 'is-active' : ''}" aria-label="Go to testimonial ${t + 1}"><\/button>`).join(''));
}

function renderStats() {
  const e = contentData.stats;
  const t = document.querySelector('.stats-section');
  t && (t.innerHTML = e.map(e => `\n      <div class="stat reveal">\n        <span class="stat__value" data-target="${e.value}">0<\/span>\n        <span class="stat__label">${e.label}<\/span>\n      <\/div>\n    `).join(''));
}

function renderContact() {
  const e = contentData.contact;
  const t = document.querySelector('#contact');
  if (!t) return;
  const o = t.querySelector('.contact-card__content');
  const i = o.querySelector('.contact-list');
  o.querySelector('.eyebrow').textContent = e.eyebrow;
  o.querySelector('h2').textContent = e.headline;
  const n = o.querySelectorAll('p');
  n[0] && (n[0].textContent = e.description);
  i && (i.innerHTML = `\n    <li><a href="mailto:${contentData.site.email}">${contentData.site.email}<\/a><\/li>\n    <li><span>${contentData.site.location}<\/span><\/li>\n    ${e.socials.map(e => `<li><a href="${e.url}" target="_blank" rel="noreferrer">${e.name}<\/a><\/li>`).join('')}\n  `);
}

function initInteractions() {
  const menuToggle = document.querySelector('.menu-toggle');
  const siteNav = document.querySelector('.site-nav');
  const filters = document.querySelectorAll('.filter');
  
  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  filters.forEach((filter) => {
    filter.addEventListener('click', () => {
      filters.forEach((item) => item.classList.remove('is-active'));
      filter.classList.add('is-active');
      const category = filter.dataset.filter;
      document.querySelectorAll('.portfolio-card').forEach((card) => {
        const cardCategory = card.dataset.category;
        card.style.display = 'all' === category || cardCategory === category ? 'block' : 'none';
      });
    });
  });

  const testimonialItems = document.querySelectorAll('.testimonial');
  const testimonialDots = document.querySelector('.testimonial-dots');
  const testimonialNavButtons = document.querySelectorAll('.testimonial-nav');
  const contactForm = document.querySelector('.contact-form');

  if (testimonialItems.length && testimonialDots) {
    const dotButtons = Array.from(testimonialDots.querySelectorAll('button'));
    let activeIndex = 0;

    const showTestimonial = (index) => {
      testimonialItems.forEach((item, itemIndex) => {
        item.classList.toggle('is-active', itemIndex === index);
      });
      dotButtons.forEach((dot, dotIndex) => {
        dot.classList.toggle('is-active', dotIndex === index);
      });
      activeIndex = index;
    };

    dotButtons.forEach((dot, idx) => {
      dot.addEventListener('click', () => showTestimonial(idx));
    });

    testimonialNavButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const direction = btn.dataset.direction === 'next' ? 1 : -1;
        const nextIndex = (activeIndex + direction + testimonialItems.length) % testimonialItems.length;
        showTestimonial(nextIndex);
      });
    });

    setInterval(() => {
      const nextIndex = (activeIndex + 1) % testimonialItems.length;
      showTestimonial(nextIndex);
    }, 5500);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const button = contactForm.querySelector('button');
      if (button) {
        button.textContent = 'Thanks for reaching out';
        button.disabled = true;
      }
    });
  }

  window.addEventListener('scroll', () => {
    document.body.classList.toggle('scrolled', window.scrollY > 16);
  });
}

document.addEventListener('DOMContentLoaded', loadContent);
