# Tamim Labs — Premium 3D Dark Portfolio

A fully responsive, dark portfolio concept built with plain HTML, CSS, and JavaScript. Features a motion-rich hero with a Three.js 3D scene and an included admin panel for content management.

## Local preview

Open the folder in a browser, or run:

```bash
python -m http.server 8000
```

Then visit http://127.0.0.1:8000/. Admin panel is at `/admin.html` (password: `admin`).

## Content Management

This portfolio uses **content.json** for all editable content. Instead of hand-editing HTML, edit `data/content.json` directly, or use the admin panel at `/admin.html`.

### Admin Panel

- **URL**: http://127.0.0.1:8000/admin.html
- **Password**: `admin` (change this in `js/admin.js` line 5)
- **Security note**: This is client-side only — not real security. The page is unlinked and marked `noindex`.

#### Features
- Tabs for each section (Hero, About, Skills, Services, Portfolio, Experience, Testimonials, Stats, Contact)
- Forms for all editable fields
- Add/edit/delete/reorder repeating content (projects, experience, testimonials, services, etc.)
- Auto-save to browser localStorage
- Live preview pane (reloads as you edit)
- "Export content.json" button to download changes

#### Workflow
1. Make edits in the admin panel
2. Changes auto-save to localStorage
3. Click "Export content.json" to download the updated file
4. Replace `data/content.json` with the downloaded file to make changes permanent

### content.json Schema

```json
{
  "site": {
    "brandName": "Tamim",
    "studioName": "Tamim Labs",
    "title": "Page title for <title> tag",
    "description": "Meta description",
    "email": "hello@email.com",
    "location": "City, Country"
  },
  "hero": {
    "eyebrow": "Small text above headline",
    "headline": "Main hero headline",
    "subheading": "Longer supporting text",
    "ctaMain": "Primary button text",
    "ctaMainHref": "#portfolio",
    "ctaSecondary": "Secondary button text",
    "ctaSecondaryHref": "#contact",
    "highlights": ["Array", "of", "bullet points"]
  },
  "about": {
    "eyebrow": "Eyebrow",
    "headline": "Headline",
    "paragraphs": ["Paragraph 1", "Paragraph 2"],
    "facts": [
      { "label": "Location", "value": "Berlin / Remote" },
      { "label": "Availability", "value": "Open for projects" }
    ]
  },
  "skills": {
    "eyebrow": "Eyebrow",
    "headline": "Headline",
    "items": [
      {
        "number": "01",
        "title": "Skill title",
        "description": "Description"
      }
    ]
  },
  "services": [
    {
      "icon": "lucide-icon-name",
      "title": "Service name",
      "description": "Description"
    }
  ],
  "portfolio": {
    "eyebrow": "Eyebrow",
    "headline": "Headline",
    "filters": ["All", "Brand", "Product", "Studio"],
    "projects": [
      {
        "id": "unique-id",
        "category": "brand",
        "image": "assets/images/project.svg",
        "title": "Project title",
        "description": "Description",
        "tags": ["Tag1", "Tag2"],
        "demoUrl": "https://demo.url",
        "githubUrl": "https://github.url"
      }
    ]
  },
  "experience": {
    "eyebrow": "Eyebrow",
    "headline": "Headline",
    "timeline": [
      {
        "year": "2024 — 2026",
        "title": "Job title",
        "description": "Description"
      }
    ]
  },
  "testimonials": {
    "eyebrow": "Eyebrow",
    "headline": "Headline",
    "items": [
      {
        "quote": "Testimonial quote",
        "name": "Client name",
        "role": "Role",
        "company": "Company"
      }
    ]
  },
  "stats": [
    { "value": 8, "label": "Years active" },
    { "value": 64, "label": "Projects shipped" }
  ],
  "contact": {
    "eyebrow": "Eyebrow",
    "headline": "Headline",
    "description": "Description",
    "socials": [
      { "name": "Instagram", "url": "https://instagram.com" }
    ]
  }
}
```

## File Structure

```
portfolio/
├── index.html              (Main site, auto-loaded from content.json)
├── admin.html              (Admin dashboard)
├── data/
│   └── content.json        (All editable content)
├── css/
│   ├── style.css           (Main site styles)
│   └── admin.css           (Admin dashboard styles)
├── js/
│   ├── main.js             (Loads content.json, renders site dynamically)
│   ├── animations.js       (GSAP scroll triggers, intro animation)
│   ├── three-scene.js      (Three.js 3D hero)
│   └── admin.js            (Admin panel logic)
├── assets/
│   ├── images/             (Project previews, portrait SVG)
│   └── docs/               (CV downloadable)
└── README.md
```

## Free libraries used

- **GSAP**: https://greensock.com/gsap/ (motion & scroll triggers)
- **Three.js**: https://threejs.org/ (3D scene)
- **Lucide Icons**: https://lucide.dev/ (icon set)
- **Google Fonts**: https://fonts.google.com/ (typography)
