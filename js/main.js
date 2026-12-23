/**
 * Modern Studio Executive Portfolio Controller (v3)
 * Handles: Bilingual TH/EN rendering, Featured + 2-Col Case Study showcase,
 * Category filtering, Scroll-Reveal choreography, Modern Dark/Light scheme,
 * One-click email copy, Clean Print view, Accessible Modal, and Scroll-Spy.
 */

(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const state = {
    lang: document.documentElement.lang === "en" ? "en" : "th",
    activeCategory: "all",
    openWorkId: null,
    copyTimer: null
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getNested(obj, path) {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ""), obj);
  }

  const ICONS = {
    external:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"></path><path d="M8 7h9v9"></path></svg>',
    arrow:
      '<svg class="arrow-glide" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
    print:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>',
    strategy:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>',
    tools:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect></svg>',
    language:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><line x1="3.6" y1="9" x2="20.4" y2="9"></line><line x1="3.6" y1="15" x2="20.4" y2="15"></line><path d="M12 3a14 14 0 0 0 0 18"></path><path d="M12 3a14 14 0 0 1 0 18"></path></svg>'
  };

  // =========================================================================
  // Scroll-Reveal Observer
  // =========================================================================

  let revealObserver = null;
  function observeReveals() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    els.forEach((el) => revealObserver.observe(el));
  }

  // =========================================================================
  // Work Filtering & Featured + 2-Column Showcase Renderer
  // =========================================================================

  function renderWorks(content) {
    const labels = content.workLabels;
    const works = content.works;

    const categories = [{ key: "all", label: `${labels.allFilter} (${works.length})` }];
    const seen = new Set();
    works.forEach((w) => {
      const key = w.categoryKey || w.category;
      if (!seen.has(key)) {
        seen.add(key);
        categories.push({ key, label: w.category });
      }
    });

    if (!categories.some((c) => c.key === state.activeCategory)) {
      state.activeCategory = "all";
    }

    $("#work-filters").innerHTML = categories
      .map(
        (cat) =>
          `<button type="button" class="filter-btn" data-filter="${escapeHtml(cat.key)}" aria-pressed="${
            cat.key === state.activeCategory ? "true" : "false"
          }">${escapeHtml(cat.label)}</button>`
      )
      .join("");

    const filtered =
      state.activeCategory === "all"
        ? works
        : works.filter((w) => (w.categoryKey || w.category) === state.activeCategory);

    $("#work-list").innerHTML = filtered
      .map((work, index) => {
        const isFeatured = index === 0;
        const visualHtml = work.cover
          ? `<button type="button" class="work-visual-btn js-open-case" data-work-id="${escapeHtml(
              work.id
            )}" aria-label="${escapeHtml(labels.previewAria)}: ${escapeHtml(work.title)}">
              <img src="${escapeHtml(work.cover)}" alt="${escapeHtml(
              work.coverAlt || work.title
            )}" width="1200" height="800" decoding="async" />
            </button>`
          : "";

        const kpisHtml = work.outcomes
          .map(
            (m) => `
            <div class="kpi-item">
              <span class="kpi-value">${escapeHtml(m.value)}</span>
              <span class="kpi-label">${escapeHtml(m.label)}</span>
            </div>`
          )
          .join("");

        const docLinksHtml = (work.links || [])
          .map(
            (link) =>
              `<a href="${escapeHtml(link.url)}" class="btn btn-secondary btn-sm" target="_blank" rel="noopener">
                <span>${escapeHtml(link.label)}</span>${ICONS.external}
              </a>`
          )
          .join("");

        return `
        <article class="work-card${isFeatured ? " is-featured" : ""} reveal is-visible">
          ${visualHtml}
          <div class="work-body">
            <div class="work-meta">
              <span class="work-tag" lang="en">${escapeHtml(work.category)}</span>
              <span class="work-year">${escapeHtml(work.year)}</span>
            </div>
            <h3 class="work-title">${escapeHtml(work.title)}</h3>
            <p class="work-summary">${escapeHtml(work.approach)}</p>

            <div class="work-kpis" aria-label="${escapeHtml(labels.keyOutcomes)}">
              ${kpisHtml}
            </div>

            <div class="work-actions">
              <button type="button" class="btn btn-primary btn-sm js-open-case" data-work-id="${escapeHtml(work.id)}">
                <span>${escapeHtml(labels.readMore)}</span>${ICONS.arrow}
              </button>
              ${docLinksHtml}
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  function renderPage() {
    const content = DATA[state.lang];
    document.documentElement.lang = state.lang;
    document.title = content.pageTitle;

    $$(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.lang === state.lang ? "true" : "false");
    });

    $("#theme-toggle").setAttribute("aria-label", content.a11y.themeToggle);
    $("#mobile-menu-toggle").setAttribute("aria-label", content.a11y.menuToggle);
    $("#modal-close").setAttribute("aria-label", content.a11y.closeModal);

    $$("[data-i18n]").forEach((el) => {
      const value = getNested(content, el.getAttribute("data-i18n"));
      if (value) el.textContent = value;
    });

    // Hero
    $("#nav-brand-name").textContent = content.brand;
    $("#hero-eyebrow").textContent = content.hero.eyebrow;
    $("#hero-name").textContent = content.hero.name;
    $("#hero-headline").textContent = content.hero.headline;
    $("#hero-bio").textContent = content.hero.bio;

    const photo = $("#hero-photo");
    photo.src = DATA.meta.profileImage;
    photo.alt = content.hero.photoAlt;
    $("#hero-photo-role").textContent = content.hero.photoRole;
    $("#hero-photo-loc").textContent = content.hero.photoLoc;

    $("#hero-resume-btn").href = DATA.meta.resumeUrl;
    $$(".btn-resume-nav, .mobile-nav-resume").forEach((el) => {
      el.href = DATA.meta.resumeUrl;
    });

    $("#hero-meta").innerHTML = content.hero.meta
      .map(
        (item) =>
          `<div class="hero-strip-item"><dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.value)}</dd></div>`
      )
      .join("");

    // Stage 2: Selected Work
    renderWorks(content);

    // Stage 3: Experience Ledger
    $("#experience-list").innerHTML = content.experience
      .map(
        (item) => `
        <article class="ledger-item reveal">
          <div class="ledger-period">${escapeHtml(item.period)}</div>
          <div>
            <h3 class="ledger-role">${escapeHtml(item.role)}</h3>
            <p class="ledger-org">${escapeHtml(item.org)}</p>
            <ul class="ledger-bullets">
              ${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
            </ul>
          </div>
        </article>`
      )
      .join("");

    // Stage 4: Education Cards
    $("#education-list").innerHTML = content.education
      .map(
        (item) => `
        <article class="edu-card reveal">
          <div class="edu-top">
            <span class="edu-period">${escapeHtml(item.period)}</span>
            ${item.badge ? `<span class="edu-badge">${escapeHtml(item.badge)}</span>` : ""}
          </div>
          <h3 class="edu-degree">${escapeHtml(item.degree)}</h3>
          <p class="edu-inst">${escapeHtml(item.institution)}</p>
          ${item.note ? `<p class="edu-note">${escapeHtml(item.note)}</p>` : ""}
        </article>`
      )
      .join("");

    // Stage 5: Capabilities 3-Panel Studio Matrix
    $("#skills-grid").innerHTML = content.skills
      .map(
        (group) => `
        <div class="matrix-card reveal">
          <div class="matrix-head">
            <span class="matrix-icon">${ICONS[group.icon] || ICONS.strategy}</span>
            <h3 class="matrix-title">${escapeHtml(group.title)}</h3>
          </div>
          <ul class="matrix-list">
            ${group.items
              .map(
                (skill) =>
                  `<li><span class="matrix-item-name">${escapeHtml(skill.name)}</span>${
                    skill.level ? `<span class="matrix-level">${escapeHtml(skill.level)}</span>` : ""
                  }</li>`
              )
              .join("")}
          </ul>
        </div>`
      )
      .join("");

    // Stage 6: Contact Panel
    $("#contact-headline").textContent = content.contact.headline;
    $("#contact-note").textContent = content.contact.note;
    $("#contact-email-text").textContent = DATA.meta.email;
    $("#mailto-btn").href = "mailto:" + DATA.meta.email;

    const copyBtn = $("#copy-email-btn");
    if (!copyBtn.classList.contains("is-copied")) {
      $("#copy-email-label").textContent = content.contact.copyBtn;
    }

    const linksHtml = content.contact.links
      .map(
        (link) =>
          `<a href="${escapeHtml(link.url)}" class="contact-link" target="_blank" rel="noopener">
            <span>${escapeHtml(link.label)}</span>${ICONS.external}
          </a>`
      )
      .join("");

    const printBtnHtml = content.contact.printResume
      ? `<button type="button" class="contact-link js-print-page">${ICONS.print}<span>${escapeHtml(
          content.contact.printResume
        )}</span></button>`
      : "";

    $("#contact-links").innerHTML = linksHtml + printBtnHtml;
    $("#footer-copy").textContent = content.footer.copy;

    if (state.openWorkId && $("#case-modal").open) {
      populateModal(state.openWorkId);
    }

    observeReveals();
  }

  // =========================================================================
  // Modern Web Guidance Theme Controller
  // =========================================================================

  const mqlDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const metaColorScheme = $('meta[name="color-scheme"]');

  function applyTheme(nextTheme, persistOverride) {
    document.documentElement.setAttribute("data-theme", nextTheme);
    if (persistOverride) {
      const systemTheme = mqlDark && mqlDark.matches ? "dark" : "light";
      try {
        if (nextTheme === systemTheme) {
          localStorage.removeItem("portfolio-theme");
          if (metaColorScheme) metaColorScheme.content = "light dark";
        } else {
          localStorage.setItem("portfolio-theme", nextTheme);
          if (metaColorScheme) metaColorScheme.content = nextTheme;
        }
      } catch (e) {}
    }
  }

  $("#theme-toggle").addEventListener("click", function () {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark", true);
  });

  if (mqlDark && typeof mqlDark.addEventListener === "function") {
    mqlDark.addEventListener("change", (e) => {
      try {
        if (!localStorage.getItem("portfolio-theme")) {
          applyTheme(e.matches ? "dark" : "light", false);
        }
      } catch (err) {}
    });
  }

  // =========================================================================
  // Language Switcher & Category Filter
  // =========================================================================

  $$(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      const nextLang = btn.dataset.lang;
      if (nextLang !== state.lang && DATA[nextLang]) {
        state.lang = nextLang;
        try { localStorage.setItem("portfolio-lang", nextLang); } catch (e) {}
        renderPage();
      }
    });
  });

  $("#work-filters").addEventListener("click", function (e) {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    const nextFilter = btn.dataset.filter;
    if (nextFilter && nextFilter !== state.activeCategory) {
      state.activeCategory = nextFilter;
      renderWorks(DATA[state.lang]);
    }
  });

  // =========================================================================
  // One-Click Copy Email & Print Trigger
  // =========================================================================

  $("#copy-email-btn").addEventListener("click", function () {
    const email = DATA.meta.email;
    const btn = this;
    const labelEl = $("#copy-email-label");

    function showCopied() {
      btn.classList.add("is-copied");
      labelEl.textContent = DATA[state.lang].contact.copiedBtn;
      clearTimeout(state.copyTimer);
      state.copyTimer = setTimeout(() => {
        btn.classList.remove("is-copied");
        labelEl.textContent = DATA[state.lang].contact.copyBtn;
      }, 2200);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(showCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      const temp = document.createElement("textarea");
      temp.value = email;
      temp.setAttribute("readonly", "");
      temp.style.position = "absolute";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      try { document.execCommand("copy"); showCopied(); } catch (e) {}
      document.body.removeChild(temp);
    }
  });

  $("#contact-links").addEventListener("click", function (e) {
    if (e.target.closest(".js-print-page")) window.print();
  });

  // =========================================================================
  // Case Study Modal (<dialog> with Light-Dismiss Fallback)
  // =========================================================================

  const modal = $("#case-modal");

  function populateModal(workId) {
    const content = DATA[state.lang];
    const work = content.works.find((w) => w.id === workId);
    if (!work) return;

    const labels = content.workLabels;
    $("#modal-eyebrow").textContent = `${work.category} · ${work.year}`;
    $("#modal-title").textContent = work.title;

    const coverHtml = work.cover
      ? `<div class="modal-cover"><img src="${escapeHtml(work.cover)}" alt="${escapeHtml(
          work.coverAlt || work.title
        )}" width="1200" height="800" /></div>`
      : "";

    const kpisHtml = work.outcomes
      .map(
        (m) => `
        <div class="kpi-item">
          <span class="kpi-value">${escapeHtml(m.value)}</span>
          <span class="kpi-label">${escapeHtml(m.label)}</span>
        </div>`
      )
      .join("");

    const deliverablesHtml = (work.details && work.details.deliverables ? work.details.deliverables : [])
      .map((d) => `<li>${escapeHtml(d)}</li>`)
      .join("");

    const docsHtml = (work.links || [])
      .map(
        (link) =>
          `<a href="${escapeHtml(link.url)}" class="btn btn-primary btn-sm" target="_blank" rel="noopener">
            <span>${escapeHtml(link.label)}</span>${ICONS.external}
          </a>`
      )
      .join("");

    $("#modal-body").innerHTML = `
      ${coverHtml}
      <div class="work-kpis">${kpisHtml}</div>
      <div class="modal-section">
        <h4>${escapeHtml(labels.challenge)}</h4>
        <p>${escapeHtml(work.challenge)}</p>
      </div>
      <div class="modal-section">
        <h4>${escapeHtml(labels.approach)}</h4>
        <p>${escapeHtml(work.approach)}</p>
      </div>
      ${
        work.details && work.details.context
          ? `<div class="modal-section"><p>${escapeHtml(work.details.context)}</p></div>`
          : ""
      }
      ${
        deliverablesHtml
          ? `<div class="modal-section">
              <h4>${escapeHtml(labels.deliverables)}</h4>
              <ul class="modal-deliverables">${deliverablesHtml}</ul>
            </div>`
          : ""
      }
      ${docsHtml ? `<div class="modal-docs">${docsHtml}</div>` : ""}
    `;
  }

  $("#work-list").addEventListener("click", function (e) {
    const trigger = e.target.closest(".js-open-case");
    if (!trigger) return;
    const workId = trigger.dataset.workId;
    state.openWorkId = workId;
    populateModal(workId);
    if (typeof modal.showModal === "function") modal.showModal();
  });

  $("#modal-close").addEventListener("click", () => modal.close());

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    modal.addEventListener("click", (event) => {
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) modal.close();
    });
  }

  modal.addEventListener("close", () => { state.openWorkId = null; });

  // =========================================================================
  // Mobile Navigation & Scroll-Spy + Progress Hairline
  // =========================================================================

  const mobileToggle = $("#mobile-menu-toggle");
  const mobileNav = $("#mobile-nav");

  mobileToggle.addEventListener("click", function () {
    const isOpen = mobileToggle.getAttribute("aria-expanded") === "true";
    mobileToggle.setAttribute("aria-expanded", String(!isOpen));
    mobileNav.hidden = isOpen;
  });

  mobileNav.addEventListener("click", function (e) {
    if (e.target.closest("a")) {
      mobileToggle.setAttribute("aria-expanded", "false");
      mobileNav.hidden = true;
    }
  });

  const navLinks = $$(".site-nav .nav-link");
  const sections = navLinks.map((link) => document.getElementById(link.dataset.section)).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: "-22% 0px -60% 0px", threshold: 0 }
    );
    sections.forEach((section) => spy.observe(section));
  }

  const progressEl = $("#scroll-progress");
  if (progressEl) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // Enable progressive reveal animations & initial render
  document.documentElement.classList.add("js-animate");
  renderPage();
})();
