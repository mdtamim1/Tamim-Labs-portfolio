// Load content from JSON and render dynamically
let contentData = {};

async function loadContent() {
  try {
    const localData = localStorage.getItem('admin_content');
    
    if (localData) {
      contentData = JSON.parse(localData);
    } else {
      const response = await fetch('data/content.json');
      if (!response.ok) throw new Error('Failed to load content');
      contentData = await response.json();
    }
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
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.content = contentData.site.description;
  const ogMeta = document.querySelector('meta[property="og:title"]');
  if (ogMeta) ogMeta.content = contentData.site.title;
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
  if (n) {
    n.href = h.ctaMainHref;
    const span = n.querySelector('span');
    if (span) span.textContent = h.ctaMain;
    else n.textContent = h.ctaMain;
  }
  if (r) {
    r.href = h.ctaSecondaryHref;
    const span = r.querySelector('span');
    if (span) span.textContent = h.ctaSecondary;
    else r.textContent = h.ctaSecondary;
  }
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
  if (r) {
    r.innerHTML = e.facts.map(fact => {
      if (fact.label.toLowerCase() === 'availability') {
        return `
          <div class="fact">
            <span>${fact.label}</span>
            <strong class="fact__available">
              <span class="fact__dot"></span>
              ${fact.value}
            </strong>
          </div>
        `;
      }
      return `
        <div class="fact">
          <span>${fact.label}</span>
          <strong>${fact.value}</strong>
        </div>
      `;
    }).join('');
  }
}

function renderSkills() {
  const e = contentData.skills;
  const t = document.querySelector('#skills');
  if (!t) return;
  const o = t.querySelector('.section-heading');
  const i = t.querySelector('.capabilities-grid');
  o && (o.querySelector('.eyebrow').textContent = e.eyebrow, o.querySelector('h2').textContent = e.headline);
  if (i) {
    i.innerHTML = e.items.map(item => {
      const tags = Array.isArray(item.tags) ? item.tags : [];
      const tagsHTML = tags.map(tag => `<span>${tag}</span>`).join('');
      return `
        <article class="cap-card reveal">
          <div class="cap-card__num">${item.number}</div>
          <div class="cap-card__icon">
            <i data-lucide="${item.icon || 'sparkles'}"></i>
          </div>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <div class="cap-card__tags">
            ${tagsHTML}
          </div>
        </article>
      `;
    }).join('');
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }
}

function renderServices() {
  const e = contentData.services;
  const t = document.querySelector('#services');
  if (!t) return;
  const o = t.querySelector('.services-bento');
  if (o) {
    o.innerHTML = e.map((service, idx) => {
      const isLarge = idx === 0;
      const isAccent = idx === 3;
      const cardClass = isLarge ? 'svc-card svc-card--large reveal' : (isAccent ? 'svc-card svc-card--accent reveal' : 'svc-card reveal');
      const num = String(idx + 1).padStart(2, '0');
      const list = Array.isArray(service.list) ? service.list : [];
      const listHTML = list.length > 0
        ? `<ul class="svc-card__list">${list.map(li => `<li>${li}</li>`).join('')}</ul>`
        : '';
      const ctaText = isLarge ? 'Start a project' : 'Get started';
      return `
        <article class="${cardClass}">
          <div class="svc-card__top">
            <div class="svc-card__icon-wrap">
              <i data-lucide="${service.icon}"></i>
            </div>
            <span class="svc-card__num">${num}</span>
          </div>
          <h3>${service.title}</h3>
          <p>${service.description}</p>
          ${listHTML}
          <div class="svc-card__cta">
            <a href="#contact">
              ${ctaText}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </a>
          </div>
        </article>
      `;
    }).join('');
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }
}

function renderPortfolio() {
  const portfolio = contentData.portfolio;
  const section = document.querySelector('#portfolio');
  if (!section) return;
  
  const header = section.querySelector('.portfolio-header');
  const grid = section.querySelector('.portfolio-grid');
  
  if (header) {
    const eyebrow = header.querySelector('.eyebrow');
    const h2 = header.querySelector('h2');
    if (eyebrow) eyebrow.textContent = portfolio.eyebrow;
    if (h2) h2.textContent = portfolio.headline;
  }
  
  if (grid) {
    grid.innerHTML = portfolio.projects.map(project => {
      const tags = Array.isArray(project.tags) ? project.tags : [];
      const tagsHTML = tags.map(tag => `<span>${tag}</span>`).join('');
      const displayCat = project.category.charAt(0).toUpperCase() + project.category.slice(1);
      const hasDemo = project.demoUrl && project.demoUrl !== '#';
      const hasGithub = project.githubUrl && project.githubUrl !== '#';
      const demoHref = hasDemo ? project.demoUrl : '#';
      const ghHref = hasGithub ? project.githubUrl : '#';

      return `
        <article class="portfolio-card reveal" data-category="${project.category}">
          <div class="portfolio-card__thumb">
            <img src="${project.image}" alt="${project.title} preview" />
            <div class="portfolio-card__overlay">
              <a href="${demoHref}" class="portfolio-card__view-btn" aria-label="View live demo" ${!hasDemo ? 'style="opacity: 0.5; cursor: not-allowed;" onclick="event.preventDefault()"' : 'target="_blank" rel="noreferrer"'}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                ${hasDemo ? 'Live demo' : 'Coming soon'}
              </a>
            </div>
          </div>
          <div class="portfolio-card__content">
            <div class="portfolio-card__meta">
              <span class="portfolio-card__cat">${displayCat}</span>
              ${hasGithub ? `
              <a href="${ghHref}" class="portfolio-card__gh" aria-label="GitHub" target="_blank" rel="noreferrer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.38.6.1.82-.26.82-.58v-2.17c-3.34.73-4.04-1.61-4.04-1.61-.54-1.38-1.33-1.75-1.33-1.75-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.48.99.1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 013-.4c1.02 0 2.04.14 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/></svg>
              </a>` : ''}
            </div>
            <h3>${project.title}</h3>
            <p>${project.description}</p>
            <div class="portfolio-card__tags">
              ${tagsHTML}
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
  if (i) {
    i.innerHTML = e.timeline.map(item => {
      const badgeHTML = item.badge ? `<span class="timeline-entry__badge">${item.badge}</span>` : '';
      const skills = Array.isArray(item.skills) ? item.skills : [];
      const skillsHTML = skills.length > 0 
        ? `<div class="timeline-entry__skills">${skills.map(s => `<span>${s}</span>`).join('')}</div>`
        : '';
      
      return `
        <article class="timeline-entry reveal">
          <div class="timeline-entry__left">
            <span class="timeline-entry__year">${item.year}</span>
            <div class="timeline-entry__dot"></div>
          </div>
          <div class="timeline-entry__right">
            <div class="timeline-entry__header">
              <h3>${item.title}</h3>
              ${badgeHTML}
            </div>
            <p>${item.description}</p>
            ${skillsHTML}
          </div>
        </article>
      `;
    }).join('');
  }
}

function renderTestimonials() {
  const e = contentData.testimonials;
  const t = document.querySelector('.testimonials-section');
  if (!t) return;
  const o = t.querySelector('.section-heading');
  const i = t.querySelector('.testimonial-track');
  const n = t.querySelector('.testimonial-dots');
  o && (o.querySelector('.eyebrow').textContent = e.eyebrow, o.querySelector('h2').textContent = e.headline);
  if (i) {
    i.innerHTML = e.items.map((item, idx) => {
      const initials = item.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
      return `
        <article class="testimonial ${idx === 0 ? 'is-active' : ''}">
          <div class="testimonial__quote-mark">"</div>
          <p>"${item.quote}"</p>
          <div class="testimonial__author">
            <div class="testimonial__avatar">${initials}</div>
            <div>
              <strong>${item.name}</strong>
              <span>${item.role}, ${item.company}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }
  if (n) {
    n.innerHTML = e.items.map((item, idx) => `<button class="${idx === 0 ? 'is-active' : ''}" aria-label="Go to testimonial ${idx + 1}"></button>`).join('');
  }
}

function renderStats() {
  const e = contentData.stats;
  const t = document.querySelector('.stats-section');
  if (t) {
    t.innerHTML = e.map(stat => {
      const suffixHTML = stat.suffix ? `<span class="stat__sup">${stat.suffix}</span>` : '';
      return `
        <div class="stat reveal">
          <span class="stat__value" data-target="${stat.value}">0</span>${suffixHTML}
          <span class="stat__label">${stat.label}</span>
        </div>
      `;
    }).join('');
  }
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
  if (i) {
    i.innerHTML = `
      <li>
        <span class="contact-list__icon">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
        </span>
        <a href="mailto:${contentData.site.email}">${contentData.site.email}</a>
      </li>
      <li>
        <span class="contact-list__icon">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </span>
        <span>${contentData.site.location}</span>
      </li>
      ${e.socials.map(s => {
        let svgContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;
        const nameLower = s.name.toLowerCase();
        if (nameLower.includes('github')) {
          svgContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.38.6.1.82-.26.82-.58v-2.17c-3.34.73-4.04-1.61-4.04-1.61-.54-1.38-1.33-1.75-1.33-1.75-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.48.99.1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 013-.4c1.02 0 2.04.14 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/></svg>`;
        } else if (nameLower.includes('linkedin')) {
          svgContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>`;
        } else if (nameLower.includes('instagram')) {
          svgContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`;
        } else if (nameLower.includes('behance')) {
          svgContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 12H4.5M9 7.5H4.5M14 7.5h5M14.5 12h4.5M3 5h6a3 3 0 0 1 3 3v2.5a3.5 3.5 0 0 1-3.5 3.5H3V5zm10 2.5a2.5 2.5 0 0 1 2.5-2.5h2a2.5 2.5 0 0 1 2.5 2.5v2.5a2.5 2.5 0 0 1-2.5 2.5h-2a2.5 2.5 0 0 1-2.5-2.5V7.5z"/></svg>`;
        }
        return `
          <li>
            <span class="contact-list__icon">
              ${svgContent}
            </span>
            <a href="${s.url}" target="_blank" rel="noreferrer">${s.name}</a>
          </li>
        `;
      }).join('')}
    `;
  }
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
