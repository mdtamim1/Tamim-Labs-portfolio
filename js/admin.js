// Admin Panel Logic
const ADMIN_PASSWORD = 'TAMIM01905276822'; // TODO: Change this to something secure
const STORAGE_KEY = 'admin_content';
const AUTH_KEY = 'admin_authenticated';

let contentData = {};

// Secret Route Guard for Obscurity & Local Fallback
const SECRET_ROUTE_SLUG = 'ta-mim';

function verifySecretAccess() {
  const isAuth = localStorage.getItem(AUTH_KEY);
  const path = window.location.pathname;
  const urlParams = new URLSearchParams(window.location.search);

  // Allow access if URL contains /ta-mim, query secret=ta-mim, or user is already authenticated
  const isValidRoute = path.includes(SECRET_ROUTE_SLUG) || urlParams.get('secret') === SECRET_ROUTE_SLUG;

  if (!isValidRoute && isAuth !== 'true') {
    window.location.replace('404.html');
    return false;
  }
  return true;
}

// Password Gate
document.addEventListener('DOMContentLoaded', () => {
  if (!verifySecretAccess()) return;
  checkAuth();
  setupPasswordForm();
  loadAdminContent();
});

function checkAuth() {
  const isAuth = localStorage.getItem(AUTH_KEY);
  if (isAuth === 'true') {
    showAdminPanel();
  } else {
    showPasswordGate();
  }
}

function setupPasswordForm() {
  const form = document.getElementById('password-form');
  const input = document.getElementById('admin-password');
  const error = document.getElementById('password-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const password = input.value;
    if (password === ADMIN_PASSWORD) {
      localStorage.setItem(AUTH_KEY, 'true');
      showAdminPanel();
      loadAdminContent();
    } else {
      error.textContent = 'Incorrect password';
      input.value = '';
    }
  });
}

function showPasswordGate() {
  document.getElementById('password-gate').classList.remove('hidden');
  document.getElementById('admin-panel').classList.add('hidden');
}

function showAdminPanel() {
  document.getElementById('password-gate').classList.add('hidden');
  document.getElementById('admin-panel').classList.remove('hidden');
  setupAdminPanel();
}

function setupAdminPanel() {
  // Tab navigation
  document.querySelectorAll('.admin-nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('.admin-nav-item').forEach((b) => b.classList.remove('is-active'));
      document.querySelectorAll('.admin-tab').forEach((t) => t.classList.remove('is-active'));
      btn.classList.add('is-active');
      document.querySelector(`.admin-tab[data-tab="${tab}"]`).classList.add('is-active');
    });
  });

  // Export button
  document.getElementById('export-btn').addEventListener('click', exportContent);

  // Logout button
  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem(AUTH_KEY);
    location.reload();
  });
}

async function loadAdminContent() {
  try {
    const localData = localStorage.getItem(STORAGE_KEY);
    if (localData) {
      contentData = JSON.parse(localData);
    } else {
      const response = await fetch('data/content.json');
      contentData = await response.json();
    }
    renderAdminForms();
    setupFormListeners();
    restoreFormValues();
  } catch (error) {
    console.error('Error loading content:', error);
  }
}

function renderAdminForms() {
  // Facts
  const factsContainer = document.getElementById('facts-container');
  if (factsContainer && contentData.about) {
    factsContainer.innerHTML = '<div class="form-group"><label>Facts (label • value)</label></div>';
    contentData.about.facts.forEach((fact, i) => {
      const div = document.createElement('div');
      div.className = 'item-block';
      div.innerHTML = `
        <div class="form-group">
          <label>Fact ${i + 1} Label</label>
          <input type="text" name="about.facts.${i}.label" value="${fact.label}" />
        </div>
        <div class="form-group">
          <label>Fact ${i + 1} Value</label>
          <input type="text" name="about.facts.${i}.value" value="${fact.value}" />
        </div>
      `;
      factsContainer.appendChild(div);
    });
  }

  // Skills
  const skillsContainer = document.getElementById('skills-container');
  if (skillsContainer && contentData.skills) {
    skillsContainer.innerHTML = '';
    contentData.skills.items.forEach((skill, i) => {
      const div = document.createElement('div');
      div.className = 'item-block';
      div.innerHTML = `
        <div class="item-block__header">
          <span class="item-block__title">Skill ${i + 1}</span>
          <button class="item-block__remove" onclick="removeItem('skills.items', ${i})">Remove</button>
        </div>
        <div class="form-group">
          <label>Number</label>
          <input type="text" name="skills.items.${i}.number" value="${skill.number}" />
        </div>
        <div class="form-group">
          <label>Icon (lucide name)</label>
          <input type="text" name="skills.items.${i}.icon" value="${skill.icon || ''}" />
        </div>
        <div class="form-group">
          <label>Title</label>
          <input type="text" name="skills.items.${i}.title" value="${skill.title}" />
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea name="skills.items.${i}.description" rows="2">${skill.description}</textarea>
        </div>
        <div class="form-group">
          <label>Tags (comma-separated)</label>
          <input type="text" name="skills.items.${i}.tags" value="${(skill.tags || []).join(', ')}" />
        </div>
      `;
      skillsContainer.appendChild(div);
    });
  }

  // Services
  const servicesContainer = document.getElementById('services-container');
  if (servicesContainer && contentData.services) {
    servicesContainer.innerHTML = '';
    contentData.services.forEach((service, i) => {
      const div = document.createElement('div');
      div.className = 'item-block';
      div.innerHTML = `
        <div class="item-block__header">
          <span class="item-block__title">${service.title}</span>
          <button class="item-block__remove" onclick="removeItem('services', ${i})">Remove</button>
        </div>
        <div class="form-group">
          <label>Icon (lucide name)</label>
          <input type="text" name="services.${i}.icon" value="${service.icon}" />
        </div>
        <div class="form-group">
          <label>Title</label>
          <input type="text" name="services.${i}.title" value="${service.title}" />
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea name="services.${i}.description" rows="2">${service.description}</textarea>
        </div>
        <div class="form-group">
          <label>Bullet Points (comma-separated)</label>
          <input type="text" name="services.${i}.list" value="${(service.list || []).join(', ')}" />
        </div>
      `;
      servicesContainer.appendChild(div);
    });
  }

  // Portfolio
  const portfolioContainer = document.getElementById('portfolio-container');
  if (portfolioContainer && contentData.portfolio) {
    portfolioContainer.innerHTML = '';
    contentData.portfolio.projects.forEach((project, i) => {
      const div = document.createElement('div');
      div.className = 'item-block';
      div.innerHTML = `
        <div class="item-block__header">
          <span class="item-block__title">${project.title}</span>
          <button class="item-block__remove" onclick="removeItem('portfolio.projects', ${i})">Remove</button>
        </div>
        <div class="form-group">
          <label>Title</label>
          <input type="text" name="portfolio.projects.${i}.title" value="${project.title}" />
        </div>
        <div class="form-group">
          <label>Category</label>
          <input type="text" name="portfolio.projects.${i}.category" value="${project.category}" />
        </div>
        <div class="form-group">
          <label>Image URL</label>
          <input type="text" name="portfolio.projects.${i}.image" value="${project.image}" />
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea name="portfolio.projects.${i}.description" rows="2">${project.description}</textarea>
        </div>
        <div class="form-group">
          <label>Tags (comma-separated)</label>
          <input type="text" name="portfolio.projects.${i}.tags" value="${project.tags.join(', ')}" />
        </div>
        <div class="form-group">
          <label>Demo URL</label>
          <input type="text" name="portfolio.projects.${i}.demoUrl" value="${project.demoUrl}" />
        </div>
        <div class="form-group">
          <label>GitHub URL</label>
          <input type="text" name="portfolio.projects.${i}.githubUrl" value="${project.githubUrl}" />
        </div>
      `;
      portfolioContainer.appendChild(div);
    });
  }

  // Experience
  const expContainer = document.getElementById('experience-container');
  if (expContainer && contentData.experience) {
    expContainer.innerHTML = '';
    contentData.experience.timeline.forEach((exp, i) => {
      const div = document.createElement('div');
      div.className = 'item-block';
      div.innerHTML = `
        <div class="item-block__header">
          <span class="item-block__title">${exp.title}</span>
          <button class="item-block__remove" onclick="removeItem('experience.timeline', ${i})">Remove</button>
        </div>
        <div class="form-group">
          <label>Year Range</label>
          <input type="text" name="experience.timeline.${i}.year" value="${exp.year}" />
        </div>
        <div class="form-group">
          <label>Title</label>
          <input type="text" name="experience.timeline.${i}.title" value="${exp.title}" />
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea name="experience.timeline.${i}.description" rows="2">${exp.description}</textarea>
        </div>
        <div class="form-group">
          <label>Badge (e.g. Current)</label>
          <input type="text" name="experience.timeline.${i}.badge" value="${exp.badge || ''}" />
        </div>
        <div class="form-group">
          <label>Skills / Tech Used (comma-separated)</label>
          <input type="text" name="experience.timeline.${i}.skills" value="${(exp.skills || []).join(', ')}" />
        </div>
      `;
      expContainer.appendChild(div);
    });
  }

  // Testimonials
  const testContainer = document.getElementById('testimonials-container');
  if (testContainer && contentData.testimonials) {
    testContainer.innerHTML = '';
    contentData.testimonials.items.forEach((test, i) => {
      const div = document.createElement('div');
      div.className = 'item-block';
      div.innerHTML = `
        <div class="item-block__header">
          <span class="item-block__title">${test.name}</span>
          <button class="item-block__remove" onclick="removeItem('testimonials.items', ${i})">Remove</button>
        </div>
        <div class="form-group">
          <label>Quote</label>
          <textarea name="testimonials.items.${i}.quote" rows="2">${test.quote}</textarea>
        </div>
        <div class="form-group">
          <label>Name</label>
          <input type="text" name="testimonials.items.${i}.name" value="${test.name}" />
        </div>
        <div class="form-group">
          <label>Role</label>
          <input type="text" name="testimonials.items.${i}.role" value="${test.role}" />
        </div>
        <div class="form-group">
          <label>Company</label>
          <input type="text" name="testimonials.items.${i}.company" value="${test.company}" />
        </div>
      `;
      testContainer.appendChild(div);
    });
  }

  // Stats
  const statsContainer = document.getElementById('stats-container');
  if (statsContainer && contentData.stats) {
    statsContainer.innerHTML = '';
    contentData.stats.forEach((stat, i) => {
      const div = document.createElement('div');
      div.className = 'item-block';
      div.innerHTML = `
        <div class="item-block__header">
          <span class="item-block__title">${stat.label}</span>
          <button class="item-block__remove" onclick="removeItem('stats', ${i})">Remove</button>
        </div>
        <div class="form-group">
          <label>Value</label>
          <input type="number" name="stats.${i}.value" value="${stat.value}" />
        </div>
        <div class="form-group">
          <label>Label</label>
          <input type="text" name="stats.${i}.label" value="${stat.label}" />
        </div>
        <div class="form-group">
          <label>Suffix (e.g. +)</label>
          <input type="text" name="stats.${i}.suffix" value="${stat.suffix || ''}" />
        </div>
      `;
      statsContainer.appendChild(div);
    });
  }

  // Socials
  const socialsContainer = document.getElementById('socials-container');
  if (socialsContainer && contentData.contact) {
    socialsContainer.innerHTML = '';
    contentData.contact.socials.forEach((social, i) => {
      const div = document.createElement('div');
      div.className = 'item-block';
      div.innerHTML = `
        <div class="item-block__header">
          <span class="item-block__title">${social.name}</span>
          <button class="item-block__remove" onclick="removeItem('contact.socials', ${i})">Remove</button>
        </div>
        <div class="form-group">
          <label>Name</label>
          <input type="text" name="contact.socials.${i}.name" value="${social.name}" />
        </div>
        <div class="form-group">
          <label>URL</label>
          <input type="url" name="contact.socials.${i}.url" value="${social.url}" />
        </div>
      `;
      socialsContainer.appendChild(div);
    });
  }
}

function setupFormListeners() {
  document.querySelectorAll('input, textarea').forEach((el) => {
    el.addEventListener('change', saveFormState);
    el.addEventListener('blur', () => {
      updateContentFromForm();
      refreshPreview();
      showStatus('Saved');
    });
  });

  document.getElementById('add-skill-btn').addEventListener('click', () => {
    contentData.skills.items.push({ number: String(contentData.skills.items.length + 1).padStart(2, '0'), title: 'New Skill', description: '', icon: 'sparkles', tags: [] });
    renderAdminForms();
    setupFormListeners();
    updateContentFromForm();
  });

  document.getElementById('add-service-btn').addEventListener('click', () => {
    contentData.services.push({ icon: 'star', title: 'New Service', description: '', list: [] });
    renderAdminForms();
    setupFormListeners();
    updateContentFromForm();
  });

  document.getElementById('add-project-btn').addEventListener('click', () => {
    contentData.portfolio.projects.push({
      id: `project-${Date.now()}`,
      category: 'brand',
      image: 'assets/images/project-1.svg',
      title: 'New Project',
      description: '',
      tags: [],
      demoUrl: '#',
      githubUrl: '#',
    });
    renderAdminForms();
    setupFormListeners();
    updateContentFromForm();
  });

  document.getElementById('add-exp-btn').addEventListener('click', () => {
    contentData.experience.timeline.push({ year: '2026 — Present', title: 'New Role', description: '', badge: '', skills: [] });
    renderAdminForms();
    setupFormListeners();
    updateContentFromForm();
  });

  document.getElementById('add-testimonial-btn').addEventListener('click', () => {
    contentData.testimonials.items.push({ quote: 'Great work!', name: 'New Client', role: 'Role', company: 'Company' });
    renderAdminForms();
    setupFormListeners();
    updateContentFromForm();
  });

  document.getElementById('add-stat-btn').addEventListener('click', () => {
    contentData.stats.push({ value: 0, label: 'New Stat', suffix: '' });
    renderAdminForms();
    setupFormListeners();
    updateContentFromForm();
  });

  document.getElementById('add-social-btn').addEventListener('click', () => {
    contentData.contact.socials.push({ name: 'New Platform', url: 'https://example.com' });
    renderAdminForms();
    setupFormListeners();
    updateContentFromForm();
  });
}

function updateContentFromForm() {
  document.querySelectorAll('input, textarea').forEach((el) => {
    const path = el.name.split('.');
    let obj = contentData;
    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i];
      if (!isNaN(key)) {
        obj = obj[parseInt(key)];
      } else {
        obj = obj[key];
      }
    }
    const lastKey = path[path.length - 1];
    if (el.name.includes('.tags') || el.name.includes('.skills') || el.name.includes('.list')) {
      obj[lastKey] = el.value.split(',').map((t) => t.trim()).filter((t) => t);
    } else if (el.name.includes('.highlights')) {
      obj[lastKey] = el.value.split(',').map((h) => h.trim()).filter((h) => h);
    } else {
      obj[lastKey] = el.value;
    }
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contentData));
}

function saveFormState() {
  updateContentFromForm();
}

function restoreFormValues() {
  document.querySelectorAll('input, textarea').forEach((el) => {
    const path = el.name.split('.');
    let obj = contentData;
    for (let i = 0; i < path.length; i++) {
      const key = path[i];
      if (!isNaN(key)) {
        obj = obj[parseInt(key)];
      } else {
        obj = obj[key];
      }
    }
    if (Array.isArray(obj)) {
      el.value = obj.join(', ');
    } else {
      el.value = obj || '';
    }
  });
}

function removeItem(path, index) {
  const parts = path.split('.');
  let obj = contentData;
  for (let i = 0; i < parts.length; i++) {
    obj = obj[parts[i]];
  }
  obj.splice(index, 1);
  renderAdminForms();
  setupFormListeners();
  updateContentFromForm();
  refreshPreview();
  showStatus('Item removed');
}

function refreshPreview() {
  const frame = document.getElementById('preview-frame');
  if (frame) {
    frame.contentWindow.location.reload();
  }
}

function exportContent() {
  updateContentFromForm();
  const dataStr = JSON.stringify(contentData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'content.json';
  link.click();
  URL.revokeObjectURL(url);
  showStatus('content.json downloaded — replace data/content.json in your project');
}

function showStatus(message) {
  const status = document.getElementById('status-message');
  status.textContent = message;
  status.classList.remove('error');
  setTimeout(() => {
    status.textContent = '';
  }, 3000);
}
