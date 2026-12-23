/**
 * Editorial Portfolio Controller (v5)
 * Minimal, clean DOM rendering with zero unnecessary UI chrome.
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
      .map((work) => {
        const mediaHtml = work.cover
          ? `<button type="button" class="work-media-btn js-open-case" data-work-id="${escapeHtml(
              work.id
            )}" aria-label="${escapeHtml(labels.previewAria)}: ${escapeHtml(work.title)}">
              <img src="${escapeHtml(work.cover)}" alt="${escapeHtml(
              work.coverAlt || work.title
            )}" width="1200" height="800" decoding="async" />
            </button>`
          : "";

        const metricsHtml = work.outcomes
          .map(
            (m) => `
            <div>
              <span class="metric-val">${escapeHtml(m.value)}</span>
              <span class="metric-lbl">${escapeHtml(m.label)}</span>
            </div>`
          )
          .join("");

        const linksHtml = (work.links || [])
          .map(
            (link) =>
              `<a href="${escapeHtml(link.url)}" class="inline-link" target="_blank" rel="noopener">
                <span>${escapeHtml(link.label)}</span>
                <span aria-hidden="true">↗</span>
              </a>`
          )
          .join("");

        return `
        <article class="work-item">
          ${mediaHtml}
          <div class="work-info">
            <div class="work-meta">
              <span class="work-cat" lang="en">${escapeHtml(work.category)}</span>
              <span class="work-dot" aria-hidden="true">/</span>
              <span>${escapeHtml(work.year)}</span>
            </div>
            <h3 class="work-title">${escapeHtml(work.title)}</h3>
            <p class="work-summary">${escapeHtml(work.approach)}</p>
            <div class="work-metrics" aria-label="${escapeHtml(labels.keyOutcomes)}">
              ${metricsHtml}
            </div>
            <div class="work-links">
              <button type="button" class="btn btn-primary btn-sm js-open-case" data-work-id="${escapeHtml(work.id)}">
                <span>${escapeHtml(labels.readMore)}</span>
                <span aria-hidden="true">→</span>
              </button>
              ${linksHtml}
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

    // Show full name in header instead of fake monogram box
    $("#nav-brand-name").textContent = content.hero.name;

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
    $$(".nav-resume-link, .mobile-nav-resume").forEach((el) => {
      el.href = DATA.meta.resumeUrl;
    });

    $("#hero-meta").innerHTML = content.hero.meta
      .map(
        (item) =>
          `<div class="hero-meta-item"><dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.value)}</dd></div>`
      )
      .join("");

    renderWorks(content);

    $("#experience-list").innerHTML = content.experience
      .map(
        (item) => `
        <article class="exp-row">
          <div class="exp-period">${escapeHtml(item.period)}</div>
          <div>
            <h3 class="exp-role">${escapeHtml(item.role)}</h3>
            <p class="exp-org">${escapeHtml(item.org)}</p>
            <ul class="exp-bullets">
              ${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
            </ul>
          </div>
        </article>`
      )
      .join("");

    $("#education-list").innerHTML = content.education
      .map(
        (item) => `
        <article class="edu-item">
          <div class="edu-meta">
            <span class="edu-period">${escapeHtml(item.period)}</span>
            ${item.badge ? `<span class="edu-honor">${escapeHtml(item.badge)}</span>` : ""}
          </div>
          <h3 class="edu-degree">${escapeHtml(item.degree)}</h3>
          <p class="edu-inst">${escapeHtml(item.institution)}</p>
          ${item.note ? `<p class="edu-note">${escapeHtml(item.note)}</p>` : ""}
        </article>`
      )
      .join("");

    $("#skills-grid").innerHTML = content.skills
      .map(
        (group) => `
        <div class="skill-col">
          <h3 class="skill-col-title">${escapeHtml(group.title)}</h3>
          <ul class="skill-col-list">
            ${group.items
              .map(
                (skill) =>
                  `<li><span>${escapeHtml(skill.name)}</span>${
                    skill.level ? `<span class="skill-lvl">${escapeHtml(skill.level)}</span>` : ""
                  }</li>`
              )
              .join("")}
          </ul>
        </div>`
      )
      .join("");

    $("#contact-headline").textContent = content.contact.headline;
    $("#contact-note").textContent = content.contact.note;
    const emailEl = $("#contact-email-text");
    emailEl.textContent = DATA.meta.email;
    emailEl.href = "mailto:" + DATA.meta.email;
    $("#mailto-btn").href = "mailto:" + DATA.meta.email;

    if (!state.copyTimer) {
      $("#copy-email-label").textContent = content.contact.copyBtn;
    }

    const linksHtml = content.contact.links
      .map(
        (link) =>
          `<a href="${escapeHtml(link.url)}" class="contact-link" target="_blank" rel="noopener">
            <span>${escapeHtml(link.label)}</span>
            <span aria-hidden="true">↗</span>
          </a>`
      )
      .join("");

    const printBtnHtml = content.contact.printResume
      ? `<button type="button" class="contact-link js-print-page"><span>${escapeHtml(
          content.contact.printResume
        )}</span></button>`
      : "";

    $("#contact-links").innerHTML = linksHtml + printBtnHtml;
    $("#footer-copy").textContent = content.footer.copy;

    if (state.openWorkId && $("#case-modal").open) {
      populateModal(state.openWorkId);
    }
  }

  // Theme controller
  const mqlDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const metaColorScheme = $('meta[name="color-scheme"]');

  function applyTheme(nextTheme, persist) {
    document.documentElement.setAttribute("data-theme", nextTheme);
    if (persist) {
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

  // Language switcher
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

  // Category filter
  $("#work-filters").addEventListener("click", function (e) {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    const nextFilter = btn.dataset.filter;
    if (nextFilter && nextFilter !== state.activeCategory) {
      state.activeCategory = nextFilter;
      renderWorks(DATA[state.lang]);
    }
  });

  // Copy email
  $("#copy-email-btn").addEventListener("click", function () {
    const email = DATA.meta.email;
    const labelEl = $("#copy-email-label");

    function showCopied() {
      labelEl.textContent = DATA[state.lang].contact.copiedBtn;
      clearTimeout(state.copyTimer);
      state.copyTimer = setTimeout(() => {
        state.copyTimer = null;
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

  // Case Study Modal
  const modal = $("#case-modal");

  function populateModal(workId) {
    const content = DATA[state.lang];
    const work = content.works.find((w) => w.id === workId);
    if (!work) return;

    const labels = content.workLabels;
    $("#modal-eyebrow").textContent = `${work.category} / ${work.year}`;
    $("#modal-title").textContent = work.title;

    const coverHtml = work.cover
      ? `<div class="modal-cover"><img src="${escapeHtml(work.cover)}" alt="${escapeHtml(
          work.coverAlt || work.title
        )}" width="1200" height="800" /></div>`
      : "";

    const metricsHtml = work.outcomes
      .map(
        (m) => `
        <div>
          <span class="metric-val">${escapeHtml(m.value)}</span>
          <span class="metric-lbl">${escapeHtml(m.label)}</span>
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
            <span>${escapeHtml(link.label)}</span>
            <span aria-hidden="true">↗</span>
          </a>`
      )
      .join("");

    $("#modal-body").innerHTML = `
      ${coverHtml}
      <div class="work-metrics">${metricsHtml}</div>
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

  // Mobile menu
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

  // Scroll-spy & hairline reading progress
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

  renderPage();
})();
