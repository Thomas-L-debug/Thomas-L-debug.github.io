const LANG_KEY = "portfolio-lang";

let data = null;
let lang = localStorage.getItem(LANG_KEY) || "fr";

function resolvePath(relativePath) {
  const segments = window.location.pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1];

  if (last && last.includes(".")) {
    segments.pop();
  }

  const base = segments.length ? `/${segments.join("/")}/` : "/";
  return `${base}${relativePath}`;
}

function t(obj) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return obj[lang] || obj.fr || obj.en || "";
}

function githubHandle() {
  try {
    return new URL(data.profile.github).pathname.replaceAll("/", "");
  } catch {
    return "GitHub";
  }
}

function setMeta(key, content, attr = "name") {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLang(newLang) {
  lang = newLang;
  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;
  const toggle = document.getElementById("lang-toggle");
  toggle.textContent = lang.toUpperCase();
  if (data) {
    toggle.setAttribute("aria-label", t(data.labels.langAria));
    document.getElementById("skip-link").textContent = t(data.labels.skip);
    document.getElementById("nav-toggle").setAttribute("aria-label", t(data.labels.menu));
    render();
  }
}

function toggleLang() {
  setLang(lang === "fr" ? "en" : "fr");
}

function closeNav() {
  document.getElementById("nav").classList.remove("is-open");
  document.getElementById("nav-toggle").setAttribute("aria-expanded", "false");
}

function toggleNav() {
  const nav = document.getElementById("nav");
  const open = !nav.classList.contains("is-open");
  nav.classList.toggle("is-open", open);
  document.getElementById("nav-toggle").setAttribute("aria-expanded", String(open));
}

function renderNav() {
  const nav = document.getElementById("nav");
  const links = [
    { href: "#projects", label: t(data.nav.projects) },
    { href: "#experience", label: t(data.nav.experience) },
    { href: "#skills", label: t(data.nav.skills) },
    { href: "#education", label: t(data.nav.education) },
    { href: "#contact", label: t(data.nav.contact) },
  ];

  nav.innerHTML = links
    .map(({ href, label }) => `<a href="${href}">${label}</a>`)
    .join("");
}

function renderHero() {
  const { profile } = data;
  const labels = data.labels;

  document.getElementById("hero").innerHTML = `
    <div class="container hero-inner">
      <img
        class="hero-photo"
        src="${profile.photo}"
        alt="${profile.name}"
        width="160"
        height="160"
      />
      <div>
        <h1 class="hero-title">${profile.name}</h1>
        <p class="hero-role">${t(profile.title)}</p>
        <p class="hero-meta">${t(profile.location)} · ${t(profile.availability)}</p>
        <p class="hero-tagline">${t(profile.tagline)}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#contact">${t(labels.contactCta)}</a>
          <a class="btn btn-outline" href="${t(profile.cv)}" download>
            ${t(labels.downloadCv)}
          </a>
        </div>
      </div>
    </div>
  `;
}

function renderAbout() {
  document.getElementById("about").innerHTML = `
    <div class="container">
      <h2 class="section-title">${t(data.nav.about)}</h2>
      <p class="about-text">${t(data.about)}</p>
    </div>
  `;
}

function renderTimeline(items, { titleKey, orgKey }) {
  return items
    .map((item) => {
      const stack = item.stack?.length
        ? `<div class="timeline-stack">
            ${item.stack.map((tech) => `<span>${tech}</span>`).join("")}
          </div>`
        : "";

      const link = item.url
        ? `<p class="timeline-link"><a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.urlLabel ? t(item.urlLabel) : item.url}</a></p>`
        : "";

      return `
        <article class="timeline-item">
          <div class="timeline-meta">
            <span class="timeline-period">${t(item.period)}</span>
            <span class="timeline-location">${t(item.location)}</span>
          </div>
          <div class="timeline-body">
            <h3 class="timeline-title">${t(item[titleKey])}</h3>
            <p class="timeline-org">${item[orgKey]}</p>
            <p class="timeline-desc">${t(item.description)}</p>
            ${link}
            ${stack}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderExperience() {
  document.getElementById("experience").innerHTML = `
    <div class="container">
      <h2 class="section-title">${t(data.nav.experience)}</h2>
      <div class="timeline-list">${renderTimeline(data.experience, {
        titleKey: "role",
        orgKey: "company",
      })}</div>
    </div>
  `;
}

function renderEducation() {
  document.getElementById("education").innerHTML = `
    <div class="container">
      <h2 class="section-title">${t(data.nav.education)}</h2>
      <div class="timeline-list">${renderTimeline(data.education, {
        titleKey: "degree",
        orgKey: "school",
      })}</div>
    </div>
  `;
}

function renderSkills() {
  const groups = data.skills
    .map(
      (group) => `
      <div class="skill-group">
        <h3 class="skill-group-title">${t(group.category)}</h3>
        <div class="skill-tags">
          ${group.items.map((item) => `<span class="skill-tag">${item}</span>`).join("")}
        </div>
      </div>
    `
    )
    .join("");

  document.getElementById("skills").innerHTML = `
    <div class="container">
      <h2 class="section-title">${t(data.nav.skills)}</h2>
      <div class="skills-grid">${groups}</div>
    </div>
  `;
}

function renderProjects() {
  const featured = data.projects.filter((p) => p.featured);
  const labels = data.labels;

  const cards = featured
    .map((project) => {
      const title = t(project.title);
      const mediaHref = project.video_url || project.demo_url || project.repo_url;
      const playMark = project.video_url
        ? `<span class="project-play" aria-hidden="true">▶</span>`
        : "";
      const media = project.image
        ? mediaHref
          ? `<a class="project-media" href="${mediaHref}" target="_blank" rel="noopener noreferrer">
              <img src="${project.image}" alt="${title}" width="800" height="450" loading="lazy" />
              ${playMark}
            </a>`
          : `<div class="project-media">
              <img src="${project.image}" alt="${title}" width="800" height="450" loading="lazy" />
            </div>`
        : "";

      const badge = project.badge
        ? `<span class="project-badge">${t(project.badge)}</span>`
        : "";

      const links = [
        project.repo_url
          ? `<a href="${project.repo_url}" target="_blank" rel="noopener noreferrer">${t(labels.repo)}</a>`
          : "",
        project.video_url
          ? `<a href="${project.video_url}" target="_blank" rel="noopener noreferrer">${t(labels.video)}</a>`
          : "",
        project.demo_url
          ? `<a href="${project.demo_url}" target="_blank" rel="noopener noreferrer">${t(labels.demo)}</a>`
          : "",
      ]
        .filter(Boolean)
        .join("");

      const contextBlock = project.context
        ? `<div class="project-context">
            <span class="project-context-label">${t(labels.context)}</span>
            <p>${t(project.context)}</p>
          </div>`
        : "";

      return `
        <article class="project-card">
          ${media}
          <div class="project-body">
            <div class="project-head">
              <h3>${title}</h3>
              ${badge}
            </div>
            <p class="project-summary">${t(project.summary)}</p>
            ${contextBlock}
            <div class="project-stack">
              ${project.stack.map((tech) => `<span>${tech}</span>`).join("")}
            </div>
            ${links ? `<div class="project-links">${links}</div>` : ""}
          </div>
        </article>
      `;
    })
    .join("");

  document.getElementById("projects").innerHTML = `
    <div class="container">
      <h2 class="section-title">${t(data.nav.projects)}</h2>
      <div class="projects-grid">${cards}</div>
      <p class="projects-more">
        <a href="${data.profile.github}" target="_blank" rel="noopener noreferrer">${t(labels.moreGithub)}</a>
      </p>
    </div>
  `;
}

function renderContact() {
  const { profile } = data;
  const labels = data.labels;

  const items = [
    { label: t(labels.location), value: t(profile.location), href: null },
    { label: t(labels.email), value: profile.email, href: `mailto:${profile.email}` },
  ];

  if (profile.phone) {
    const tel = String(profile.phone).replace(/[^\d+]/g, "");
    items.push({ label: t(labels.phone), value: profile.phone, href: `tel:${tel}` });
  }

  items.push(
    { label: "GitHub", value: githubHandle(), href: profile.github },
    { label: "LinkedIn", value: t(labels.linkedinProfile), href: profile.linkedin },
  );

  document.getElementById("contact").innerHTML = `
    <div class="container">
      <h2 class="section-title">${t(data.nav.contact)}</h2>
      <p class="contact-lead">${t(labels.contactLead)}</p>
      <div class="contact-list">
        ${items
          .map(({ label, value, href }) => {
            const valueHtml = href
              ? href.startsWith("mailto:")
                ? `<a href="${href}">${value}</a>`
                : `<a href="${href}" target="_blank" rel="noopener noreferrer">${value}</a>`
              : `<span>${value}</span>`;
            return `
              <div class="contact-item">
                <span class="contact-label">${label}</span>
                ${valueHtml}
              </div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderFooter() {
  const year = new Date().getFullYear();
  document.getElementById("footer").innerHTML = `
    <div class="container">
      <p>&copy; ${year} ${data.profile.name}</p>
    </div>
  `;
}

function renderJsonLd() {
  let el = document.getElementById("jsonld");
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = "jsonld";
    document.head.appendChild(el);
  }

  const origin = data.meta.siteUrl.replace(/\/$/, "");
  el.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.profile.name,
    jobTitle: t(data.profile.title),
    url: origin,
    email: data.profile.email,
    telephone: data.profile.phone || undefined,
    image: `${origin}/${data.profile.photo}`,
    sameAs: [data.profile.github, data.profile.linkedin],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Paris",
      addressCountry: "FR",
    },
    knowsLanguage: ["fr", "en", "de"],
  });
}

function render() {
  const title = t(data.meta.siteTitle);
  const description = t(data.meta.description);

  document.title = title;
  setMeta("description", description);
  setMeta("og:title", title, "property");
  setMeta("og:description", description, "property");
  setMeta("og:locale", lang === "fr" ? "fr_FR" : "en_US", "property");
  setMeta("twitter:title", title);
  setMeta("twitter:description", description);

  document.getElementById("nav-name").textContent = data.profile.name;
  document.getElementById("lang-toggle").setAttribute("aria-label", t(data.labels.langAria));
  document.getElementById("skip-link").textContent = t(data.labels.skip);
  document.getElementById("nav-toggle").setAttribute("aria-label", t(data.labels.menu));
  renderNav();
  renderHero();
  renderAbout();
  renderProjects();
  renderExperience();
  renderSkills();
  renderEducation();
  renderContact();
  renderFooter();
  renderJsonLd();
}

function showError(message) {
  const banner = document.getElementById("error-banner");
  banner.textContent = message;
  banner.classList.remove("hidden");
}

async function init() {
  document.getElementById("lang-toggle").addEventListener("click", toggleLang);
  document.getElementById("nav-toggle").addEventListener("click", toggleNav);
  document.getElementById("nav").addEventListener("click", (event) => {
    if (event.target.tagName === "A") closeNav();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 720) closeNav();
  });

  setLang(lang);

  const dataUrl = resolvePath("data/portfolio.json");

  try {
    const response = await fetch(dataUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
    render();
  } catch (err) {
    const detail = err?.message ? ` (${err.message})` : "";
    showError(
      lang === "fr"
        ? `Impossible de charger ${dataUrl}${detail}. Lancez le serveur depuis le dossier du projet : python3 -m http.server 8081 puis ouvrez http://localhost:8081/`
        : `Unable to load ${dataUrl}${detail}. Start the server from the project folder: python3 -m http.server 8081 then open http://localhost:8081/`
    );
  }
}

document.addEventListener("DOMContentLoaded", init);
