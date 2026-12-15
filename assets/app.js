(function () {
  'use strict';

  const DATA = window.PORTFOLIO;
  const LANGS = ['ru', 'en'];
  const TABS = ['projects', 'experience', 'about'];
  const DESIGNS = ['1', '2', '3'];
  const STORAGE_KEY = 'portfolio-lang';

  const ICONS = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    github:
      '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    pin: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  };

  const state = {
    lang: detectLang(),
    cvLang: null,
  };

  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function readStorage() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function writeStorage(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* file:// в некоторых браузерах запрещает localStorage */
    }
  }

  function replaceUrl(url) {
    try {
      history.replaceState(null, '', url);
    } catch {
      /* Chrome не даёт менять URL у страниц, открытых через file:// */
    }
  }

  function detectLang() {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(fromUrl)) return fromUrl;
    const saved = readStorage();
    if (LANGS.includes(saved)) return saved;
    return (navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en';
  }

  function t() {
    return DATA.i18n[state.lang];
  }

  function lookup(path) {
    return path.split('.').reduce((obj, key) => (obj == null ? undefined : obj[key]), t());
  }

  function chips(items) {
    return `<ul class="chips">${items.map((item) => `<li class="chip">${esc(item)}</li>`).join('')}</ul>`;
  }

  function bullets(items, className) {
    return `<ul class="${className}">${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
  }

  const renderers = {
    'lang-switcher': () =>
      LANGS.map(
        (code) =>
          `<button type="button" class="lang__btn" data-lang-switch="${code}" aria-pressed="${code === state.lang}">${code.toUpperCase()}</button>`,
      ).join(''),

    status: () => `<span class="status__dot" aria-hidden="true"></span>${esc(t().hero.status)}`,

    location: () => `${icon('pin')}<span>${esc(t().hero.location)}</span>`,

    stats: () =>
      t()
        .stats.map(
          (text, index) => `
            <div class="accent">
              <span class="accent__num">${String(index + 1).padStart(2, '0')}</span>
              <p class="accent__text">${esc(text)}</p>
            </div>`,
        )
        .join(''),

    stack: () => chips(DATA.stack),

    projects: () => {
      const ui = t().ui.project;
      const experienceId = {
        Chambers: 'chambers',
        goLance: 'golance',
        Casimir: 'casimir',
        Paramerch: 'paramerch',
        Authera: 'paramerch',
        Visxa: 'paramerch',
      };
      return t()
        .projects.map((project, index) => {
          const links = [];
          if (project.links.demo) {
            links.push(
              `<a class="link-arrow" href="${esc(project.links.demo)}" target="_blank" rel="noopener">${esc(ui.demo)}${icon('arrow')}</a>`,
            );
          }
          if (project.links.code) {
            links.push(
              `<a class="link-arrow" href="${esc(project.links.code)}" target="_blank" rel="noopener">${esc(ui.code)}${icon('arrow')}</a>`,
            );
          }
          const github = project.type === 'personal' ? project.links.code : '';
          const xp = experienceId[project.title] || '';
          const action = github
            ? `data-project-href="${esc(github)}"`
            : xp
              ? `data-project-xp="${xp}" role="button" tabindex="0"`
              : '';
          return `
            <article class="project project--${project.type}${project.compact ? ' project--compact' : ''}" ${action}>
              <div class="project__top">
                <span class="project__tag">${esc(ui[project.type])}</span>
                <span class="project__period">${esc(project.period)}</span>
              </div>
              <span class="project__index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
              <h3 class="project__title">${esc(project.title)}</h3>
              <p class="project__desc">${esc(project.description)}</p>
              ${bullets(project.highlights, 'project__highlights')}
              <div class="project__bottom">
                ${chips(project.stack)}
                ${links.length ? `<div class="project__links">${links.join('')}</div>` : ''}
              </div>
            </article>`;
        })
        .join('');
    },

    experience: () => {
      const xp = t().experience;
      const experienceId = {
        Chambers: 'chambers',
        goLance: 'golance',
        Casimir: 'casimir',
        'Paramerch, Authera, Visxa': 'paramerch',
      };
      const items = xp.items
        .map(
          (item) => `
            <li class="xp-item" id="xp-${experienceId[item.title] || ''}">
              <div class="xp-item__meta">
                <span class="xp-item__period">${esc(item.period)}</span>
              </div>
              <div class="xp-item__body">
                <h3 class="xp-item__title">${esc(item.title)}</h3>
                ${item.description ? `<p class="xp-item__desc">${esc(item.description)}</p>` : ''}
                ${bullets(item.bullets, 'xp-item__bullets')}
                ${chips(item.stack)}
              </div>
            </li>`,
        )
        .join('');
      return `
        <header class="xp-company">
          <div>
            <h3 class="xp-company__name">${esc(xp.company)}</h3>
            <p class="xp-company__role">${esc(xp.role)}</p>
          </div>
          <span class="xp-company__period">${esc(xp.period)}</span>
        </header>
        <ol class="xp-list">${items}</ol>`;
    },

    about: () => {
      const about = t().about;
      const sections = t().ui.sections;
      const certificates = about.certificates
        .map(
          (cert) => `
            <li class="proof__item">
              <a class="proof__link" href="${esc(cert.url)}" target="_blank" rel="noopener">${esc(cert.title)}${icon('arrow')}</a>
              <span class="proof__meta">${esc(cert.date)}</span>
            </li>`,
        )
        .join('');
      const language = about.languages[0];
      const tools = about.skills
        .map(
          (group) => `
            <div class="tool-row">
              <h4 class="tool-row__label">${esc(group.label)}</h4>
              ${chips(group.items)}
            </div>`,
        )
        .join('');
      return `
        <div class="profile">
          <div class="proof">
            <section class="proof__cell">
              <h3 class="proof__label">${esc(sections.education)}</h3>
              <p class="proof__title">${esc(about.education.title)}</p>
              <p class="proof__meta">${esc(about.education.details)}</p>
              <p class="proof__meta">${esc(about.education.period)}</p>
            </section>
            <section class="proof__cell">
              <h3 class="proof__label">${esc(sections.certificates)}</h3>
              <ul class="proof__list">${certificates}</ul>
            </section>
            <section class="proof__cell proof__cell--lang">
              <h3 class="proof__label">${esc(language.title)}</h3>
              <a class="proof__level" href="${esc(language.url)}" target="_blank" rel="noopener">${esc(language.level)}</a>
            </section>
          </div>
          <section class="tools">
            <h3 class="proof__label">${esc(sections.skills)}</h3>
            <div class="tool-rows">${tools}</div>
          </section>
        </div>`;
    },

    'contact-links': () => {
      const { email, linkedin, github } = DATA.contacts;
      return [
        { icon: 'mail', href: `mailto:${email}`, label: email },
        { icon: 'linkedin', href: linkedin.url, label: linkedin.label, external: true },
        { icon: 'github', href: github.url, label: github.label, external: true },
      ]
        .map(
          (link) =>
            `<li><a class="contact-link" href="${esc(link.href)}"${link.external ? ' target="_blank" rel="noopener"' : ''}>${icon(link.icon)}<span>${esc(link.label)}</span></a></li>`,
        )
        .join('');
    },

    'cv-dialog': () => {
      const ui = t().ui;
      const cvLang = state.cvLang || state.lang;
      const file = DATA.cv[cvLang];
      const downloads = LANGS.map((code) => {
        const variant = code === cvLang ? 'btn--primary' : 'btn--ghost';
        return `<a class="btn ${variant}" href="${esc(DATA.cv[code].href)}" download="${esc(DATA.cv[code].downloadName)}">${icon('download')}<span>${esc(ui.cv.download)} ${code.toUpperCase()}</span></a>`;
      }).join('');
      return `
        <div class="modal__inner">
          <div class="modal__head">
            <div>
              <h2 class="modal__title">${esc(ui.cv.title)}</h2>
              <p class="modal__text">${esc(ui.cv.text)}</p>
            </div>
            <button type="button" class="icon-btn" data-close aria-label="${esc(ui.actions.close)}">${icon('close')}</button>
          </div>
          <div class="segmented" role="group" aria-label="${esc(ui.cv.langLabel)}">
            ${LANGS.map(
              (code) =>
                `<button type="button" class="segmented__btn" data-cv-switch="${code}" aria-pressed="${code === cvLang}">${esc(ui.cv.langs[code])}</button>`,
            ).join('')}
          </div>
          <iframe class="cv-frame" src="${esc(file.href)}#view=FitH" title="${esc(ui.cv.frameTitle)}"></iframe>
          <div class="modal__actions">
            ${downloads}
            <a class="btn btn--ghost" href="${esc(file.href)}" target="_blank" rel="noopener">${icon('external')}<span>${esc(ui.cv.openTab)}</span></a>
          </div>
        </div>`;
    },

    'contact-dialog': () => {
      const ui = t().ui;
      const { email, linkedin, github } = DATA.contacts;
      const subject = encodeURIComponent(ui.contact.subject);
      return `
        <div class="modal__inner">
          <div class="modal__head">
            <div>
              <h2 class="modal__title">${esc(ui.contact.title)}</h2>
              <p class="modal__text">${esc(ui.contact.text)}</p>
            </div>
            <button type="button" class="icon-btn" data-close aria-label="${esc(ui.actions.close)}">${icon('close')}</button>
          </div>
          <ul class="contact-list">
            <li class="contact-row">
              <span class="contact-row__icon">${icon('mail')}</span>
              <a class="contact-row__body" href="mailto:${esc(email)}">
                <span class="contact-row__label">${esc(ui.contact.email)}</span>
                <span class="contact-row__value">${esc(email)}</span>
              </a>
              <button type="button" class="icon-btn" data-copy="${esc(email)}" aria-label="${esc(ui.actions.copy)}">${icon('copy')}</button>
            </li>
            <li class="contact-row">
              <span class="contact-row__icon">${icon('linkedin')}</span>
              <a class="contact-row__body" href="${esc(linkedin.url)}" target="_blank" rel="noopener">
                <span class="contact-row__label">LinkedIn</span>
                <span class="contact-row__value">${esc(linkedin.label)}</span>
              </a>
              <span class="contact-row__end">${icon('arrow')}</span>
            </li>
            <li class="contact-row">
              <span class="contact-row__icon">${icon('github')}</span>
              <a class="contact-row__body" href="${esc(github.url)}" target="_blank" rel="noopener">
                <span class="contact-row__label">GitHub</span>
                <span class="contact-row__value">${esc(github.label)}</span>
              </a>
              <span class="contact-row__end">${icon('arrow')}</span>
            </li>
            <li class="contact-row">
              <span class="contact-row__icon">${icon('pin')}</span>
              <div class="contact-row__body">
                <span class="contact-row__label">${esc(ui.contact.location)}</span>
                <span class="contact-row__value">${esc(t().hero.location)}</span>
              </div>
            </li>
          </ul>
          <a class="btn btn--primary btn--block" href="mailto:${esc(email)}?subject=${subject}">${icon('send')}<span>${esc(ui.contact.write)}</span></a>
        </div>`;
    },

    'design-switcher': () => {
      const current = document.body.dataset.design;
      const links = DESIGNS.map(
        (design) =>
          `<a href="design-${design}.html?lang=${state.lang}"${design === current ? ' aria-current="page"' : ''}>${design}</a>`,
      ).join('');
      return `<span>${esc(t().ui.designs)}</span>${links}<a href="index.html?lang=${state.lang}">${esc(t().ui.allDesigns)}</a>`;
    },

    year: () => String(new Date().getFullYear()),
  };

  function render() {
    const content = t();
    document.documentElement.lang = state.lang;
    document.title = content.meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', content.meta.description);

    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const value = lookup(element.dataset.i18n);
      if (typeof value === 'string') element.textContent = value;
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      const value = lookup(element.dataset.i18nAria);
      if (typeof value === 'string') element.setAttribute('aria-label', value);
    });

    document.querySelectorAll('[data-i18n-alt]').forEach((element) => {
      const value = lookup(element.dataset.i18nAlt);
      if (typeof value === 'string') element.setAttribute('alt', value);
    });

    document.querySelectorAll('[data-icon]').forEach((element) => {
      element.innerHTML = icon(element.dataset.icon);
    });

    document.querySelectorAll('[data-render]').forEach((element) => {
      const renderer = renderers[element.dataset.render];
      if (renderer) element.innerHTML = renderer();
    });
  }

  function setLang(code) {
    if (!LANGS.includes(code) || code === state.lang) return;
    state.lang = code;
    writeStorage(code);
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    replaceUrl(url);
    render();
  }

  function createDialogs() {
    ['cv', 'contact'].forEach((name) => {
      const dialog = document.createElement('dialog');
      dialog.className = `modal modal--${name}`;
      dialog.id = `${name}-dialog`;
      dialog.dataset.render = `${name}-dialog`;
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
      document.body.append(dialog);
    });
  }

  function createDesignSwitcher() {
    if (!document.body.dataset.design) return;
    const nav = document.createElement('nav');
    nav.className = 'design-switcher';
    nav.dataset.render = 'design-switcher';
    nav.dataset.i18nAria = 'ui.designs';
    document.body.append(nav);
  }

  function openDialog(name, cvLang) {
    const dialog = document.getElementById(`${name}-dialog`);
    if (!dialog) return;
    if (name === 'cv') {
      state.cvLang = LANGS.includes(cvLang) ? cvLang : state.lang;
    }
    dialog.innerHTML = renderers[`${name}-dialog`]();
    dialog.showModal();
  }

  function setCvLang(code) {
    state.cvLang = code;
    const dialog = document.getElementById('cv-dialog');
    dialog.innerHTML = renderers['cv-dialog']();
    dialog.querySelector(`[data-cv-switch="${code}"]`).focus();
  }

  async function copyText(button) {
    const value = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const field = document.createElement('textarea');
      field.value = value;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      button.closest('dialog, body').append(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    button.innerHTML = icon('check');
    button.classList.add('is-done');
    button.setAttribute('aria-label', t().ui.actions.copied);
    setTimeout(() => {
      button.innerHTML = icon('copy');
      button.classList.remove('is-done');
      button.setAttribute('aria-label', t().ui.actions.copy);
    }, 2000);
  }

  function openProject(card) {
    if (card.dataset.projectHref) {
      window.open(card.dataset.projectHref, '_blank', 'noopener');
      return;
    }

    activateTab('experience');
    const item = document.getElementById(`xp-${card.dataset.projectXp}`);
    if (!item) return;
    item.getBoundingClientRect();
    item.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function getTabs() {
    return [...document.querySelectorAll('[data-tab]')];
  }

  function activateTab(name, options = {}) {
    if (!TABS.includes(name)) return;

    getTabs().forEach((tab) => {
      const selected = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    document.querySelectorAll('[data-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.panel !== name;
    });

    const url = new URL(location.href);
    url.hash = name;
    replaceUrl(url);

    if (options.scroll) {
      const tablist = document.querySelector('[role="tablist"]');
      const target = document.querySelector(tablist.dataset.scrollTarget || '[data-panel]:not([hidden])');
      const top = target.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function setupTabs() {
    if (!getTabs().length) return;

    getTabs().forEach((tab) => {
      const name = tab.dataset.tab;
      tab.type = 'button';
      tab.id = `tab-${name}`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', `panel-${name}`);
    });

    document.querySelectorAll('[data-panel]').forEach((panel) => {
      const name = panel.dataset.panel;
      panel.id = `panel-${name}`;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', `tab-${name}`);
    });

    document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
      tablist.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        const tabs = [...tablist.querySelectorAll('[data-tab]')];
        const current = tabs.indexOf(document.activeElement);
        if (current === -1) return;
        event.preventDefault();
        let next = current;
        if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        tabs[next].focus();
        activateTab(tabs[next].dataset.tab);
      });
    });

    const fromHash = location.hash.slice(1);
    activateTab(TABS.includes(fromHash) ? fromHash : 'projects');
  }

  document.addEventListener('click', (event) => {
    const langButton = event.target.closest('[data-lang-switch]');
    if (langButton) return setLang(langButton.dataset.langSwitch);

    const opener = event.target.closest('[data-open]');
    if (opener) return openDialog(opener.dataset.open, opener.dataset.cvLang);

    const closer = event.target.closest('[data-close]');
    if (closer) return closer.closest('dialog').close();

    const cvSwitch = event.target.closest('[data-cv-switch]');
    if (cvSwitch) return setCvLang(cvSwitch.dataset.cvSwitch);

    const copyButton = event.target.closest('[data-copy]');
    if (copyButton) return copyText(copyButton);

    const projectCard = event.target.closest('[data-project-href], [data-project-xp]');
    if (projectCard && !event.target.closest('a')) return openProject(projectCard);

    const tab = event.target.closest('[data-tab]');
    if (tab) return activateTab(tab.dataset.tab, { scroll: true });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const projectCard = event.target.closest('[data-project-href], [data-project-xp]');
    if (!projectCard || event.target !== projectCard) return;
    event.preventDefault();
    openProject(projectCard);
  });

  createDialogs();
  createDesignSwitcher();
  render();
  setupTabs();
})();
