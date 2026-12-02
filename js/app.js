/* ==========================================================================
   MY LIFE, MY SOUNDTRACK — Main Application Logic
   ========================================================================== */

(function () {
  const STORAGE_KEY = "khanhChiSoundtrack_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    const defaults = deepClone(window.PORTFOLIO_DEFAULTS);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const saved = JSON.parse(raw);
      return {
        ...defaults,
        ...saved,
        profile: { ...defaults.profile, ...(saved.profile || {}) },
        about: { ...defaults.about, ...(saved.about || {}) },
        skills: { ...defaults.skills, ...(saved.skills || {}) }
      };
    } catch {
      return defaults;
    }
  }

  let state = loadState();
  let editMode = false;
  let activeFilter = "All";
  let expandedTrackId = "track-01";
  let activeModalProjectId = null;

  const player = new window.SoundtrackPlayer(state.tracks);

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast("Storage full — consider exporting JSON for large media.");
    }
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-shown");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("is-shown");
    }, 2800);
  }

  function isPlaceholderText(text) {
    return typeof text === "string" && text.trim().startsWith("[Editable:");
  }

  function formatEditableHtml(text) {
    if (isPlaceholderText(text)) {
      return `<span class="placeholder-chip">${escapeHtml(text)}</span>`;
    }
    return escapeHtml(text || "");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     Custom Indie Album Cover SVG Generator (Burgundy, Cream, Black, Pink)
     ------------------------------------------------------------------------ */
  function createAlbumCoverSvg(project) {
    const { coverStyle, name, catalog } = project;
    const safeName = escapeHtml(name);
    const safeCat = escapeHtml(catalog);

    const artworks = {
      fami: `
        <svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeName} album cover">
          <rect width="320" height="320" fill="#FAF5EE"/>
          <circle cx="160" cy="145" r="96" fill="#D8A1AC" opacity="0.45"/>
          <circle cx="160" cy="145" r="64" fill="#6B1D2F"/>
          <path d="M52 248 Q160 198 268 248" stroke="#141112" stroke-width="2.5" fill="none"/>
          <path d="M72 266 Q160 222 248 266" stroke="#6B1D2F" stroke-width="1.5" fill="none"/>
          <text x="24" y="34" font-family="monospace" font-size="11" fill="#6B1D2F" letter-spacing="2">${safeCat}</text>
          <text x="160" y="154" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="600" fill="#FAF5EE">${safeName}</text>
        </svg>`,
      pnj: `
        <svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeName} album cover">
          <rect width="320" height="320" fill="#141112"/>
          <polygon points="160,52 248,140 160,228 72,140" fill="none" stroke="#D8A1AC" stroke-width="2"/>
          <polygon points="160,76 224,140 160,204 96,140" fill="#6B1D2F"/>
          <circle cx="160" cy="140" r="18" fill="#FAF5EE" opacity="0.9"/>
          <text x="24" y="34" font-family="monospace" font-size="11" fill="#D8A1AC" letter-spacing="2">${safeCat}</text>
          <text x="160" y="274" text-anchor="middle" font-family="Georgia, serif" font-size="32" font-weight="600" fill="#FAF5EE" letter-spacing="4">${safeName}</text>
        </svg>`,
      datadude: `
        <svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeName} album cover">
          <rect width="320" height="320" fill="#6B1D2F"/>
          <g stroke="#FAF5EE" stroke-opacity="0.2" stroke-width="1">
            <line x1="0" y1="80" x2="320" y2="80"/><line x1="0" y1="160" x2="320" y2="160"/><line x1="0" y1="240" x2="320" y2="240"/>
            <line x1="80" y1="0" x2="80" y2="320"/><line x1="160" y1="0" x2="160" y2="320"/><line x1="240" y1="0" x2="240" y2="320"/>
          </g>
          <path d="M36 185 L84 140 L124 168 L174 96 L220 150 L284 82" fill="none" stroke="#D8A1AC" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="174" cy="96" r="6" fill="#FAF5EE"/>
          <circle cx="284" cy="82" r="6" fill="#FAF5EE"/>
          <text x="24" y="34" font-family="monospace" font-size="11" fill="#EED3D8" letter-spacing="2">${safeCat}</text>
          <text x="26" y="280" font-family="Georgia, serif" font-size="32" font-weight="600" fill="#FAF5EE">${safeName}</text>
        </svg>`,
      gombut: `
        <svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeName} album cover">
          <rect width="320" height="320" fill="#F2E8DC"/>
          <path d="M110 232 C105 170 128 135 130 98 L190 98 C192 135 215 170 210 232 Z" fill="#6B1D2F"/>
          <ellipse cx="160" cy="98" rx="30" ry="8" fill="#141112"/>
          <circle cx="160" cy="175" r="78" fill="none" stroke="#141112" stroke-width="1.2" stroke-dasharray="4 5"/>
          <text x="24" y="34" font-family="monospace" font-size="11" fill="#6B1D2F" letter-spacing="2">${safeCat}</text>
          <text x="160" y="280" text-anchor="middle" font-family="'Cormorant Garamond', 'Times New Roman', serif" font-size="34" font-weight="600" fill="#141112">${safeName}</text>
        </svg>`,
      tedx: `
        <svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeName} album cover">
          <rect width="320" height="320" fill="#141112"/>
          <circle cx="160" cy="145" r="88" fill="none" stroke="#6B1D2F" stroke-width="24"/>
          <circle cx="160" cy="145" r="46" fill="#D8A1AC" opacity="0.22"/>
          <path d="M68 145 Q114 100 160 145 T252 145" fill="none" stroke="#FAF5EE" stroke-width="2.5"/>
          <text x="24" y="34" font-family="monospace" font-size="11" fill="#D8A1AC" letter-spacing="2">${safeCat}</text>
          <text x="160" y="276" text-anchor="middle" font-family="Georgia, serif" font-size="23" font-weight="600" fill="#FAF5EE">${safeName}</text>
        </svg>`
    };

    return artworks[coverStyle] || artworks.fami;
  }

  /* ------------------------------------------------------------------------
     Render Functions
     ------------------------------------------------------------------------ */
  function renderProfileAndAbout() {
    document.querySelectorAll("[data-editable]").forEach((el) => {
      const path = el.dataset.editable.split(".");
      let val = state;
      for (const key of path) {
        val = val ? val[key] : "";
      }
      if (el.dataset.editable === "profile.linkedinUrl") {
        const displayVal = val || state.profile.linkedinPlaceholder;
        el.innerHTML = formatEditableHtml(displayVal);
      } else if (el.dataset.editable === "profile.email") {
        el.textContent = val || "";
        el.setAttribute("href", `mailto:${val || ""}`);
      } else {
        el.innerHTML = formatEditableHtml(val || "");
      }
    });

    // Portrait image
    const img = document.getElementById("portraitImg");
    const placeholder = document.getElementById("portraitPlaceholder");
    if (state.profile.portraitUrl) {
      img.src = state.profile.portraitUrl;
      img.hidden = false;
      placeholder.style.display = "none";
    } else {
      img.removeAttribute("src");
      img.hidden = true;
      placeholder.style.display = "flex";
    }

    // LinkedIn button behavior
    const linkedinOpenBtn = document.getElementById("linkedinOpenBtn");
    if (state.profile.linkedinUrl && !isPlaceholderText(state.profile.linkedinUrl)) {
      const url = state.profile.linkedinUrl.startsWith("http")
        ? state.profile.linkedinUrl
        : `https://${state.profile.linkedinUrl}`;
      linkedinOpenBtn.href = url;
      linkedinOpenBtn.textContent = "Open Profile";
    } else {
      linkedinOpenBtn.href = "#contact";
      linkedinOpenBtn.textContent = "Add URL";
    }

    // About interests & strengths
    const interestsWrap = document.getElementById("aboutInterests");
    interestsWrap.innerHTML = state.about.interests
      .map(
        (item, idx) =>
          `<span class="interest-pill ${idx === 0 ? "is-accent" : ""}">${
            idx === 0 ? "♪ " : ""
          }${escapeHtml(item)}</span>`
      )
      .join("");

    const strengthsEl = document.getElementById("aboutStrengthsText");
    strengthsEl.textContent = `Core strengths: ${state.about.strengths.join(" · ")}`;

    // CV Label
    const cvLabel = document.getElementById("cvLabel");
    cvLabel.textContent = state.profile.cvPdfUrl
      ? "Custom Uploaded CV (PDF)"
      : `${state.profile.fullName} — Printable Resume`;
  }

  function renderJourney() {
    const container = document.getElementById("journeyTracklist");
    const items = state.journey.filter(
      (item) => activeFilter === "All" || item.category === activeFilter
    );

    if (!items.length) {
      container.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--ink-muted);">No tracks in this category yet.</div>`;
      return;
    }

    container.innerHTML = items
      .map((item, idx) => {
        const isExpanded = expandedTrackId === item.id;
        const tasksHtml = (item.tasks || [])
          .map((t) => `<li>${formatEditableHtml(t)}</li>`)
          .join("");

        return `
          <article class="track-row ${isExpanded ? "is-expanded is-active-track" : ""}" data-track-id="${escapeHtml(item.id)}">
            <button type="button" class="track-summary" aria-expanded="${isExpanded}">
              <span class="track-num-btn" title="Play & expand track">${escapeHtml(item.trackNumber)}</span>
              <div>
                <div class="track-main-title">${formatEditableHtml(item.title)}</div>
                <div class="track-org">${formatEditableHtml(item.organization)}</div>
              </div>
              <span class="track-badge">${escapeHtml(item.category)}</span>
              <span class="track-date">${formatEditableHtml(item.period)}</span>
            </button>
            <div class="track-details">
              <div class="liner-row-label" style="margin-bottom: 0.35rem;">Track Credits &amp; Responsibilities</div>
              <ul class="track-task-list">${tasksHtml}</ul>
              <div style="margin-top: 0.6rem;">
                <span class="liner-row-label" style="display:inline-block; margin-right:0.4rem;">Liner Note:</span>
                <span class="journey-note-text" data-journey-note="${escapeHtml(item.id)}">${formatEditableHtml(item.note)}</span>
              </div>
              <div style="margin-top: 0.85rem; display: flex; flex-wrap: wrap; gap: 0.5rem;">
                <button type="button" class="btn-upload-subtle" data-play-chapter="${idx % state.tracks.length}">
                  ▶ Play Chapter Vibe
                </button>
                <button type="button" class="btn-upload-subtle" data-edit-journey="${escapeHtml(item.id)}">
                  ✎ Edit Track Details
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderProjects() {
    const grid = document.getElementById("projectsGrid");
    grid.innerHTML = state.projects
      .map(
        (proj) => `
          <article class="album-card reveal is-visible" tabindex="0" role="button" data-project-id="${escapeHtml(proj.id)}" aria-label="Open ${escapeHtml(proj.name)} project liner notes">
            <div class="album-sleeve-wrap">
              <div class="album-vinyl-peek" aria-hidden="true"></div>
              <div class="album-sleeve">
                ${createAlbumCoverSvg(proj)}
              </div>
            </div>
            <div class="album-meta-top">
              <span>${escapeHtml(proj.catalog)}</span>
              <span>${escapeHtml(isPlaceholderText(proj.timeline) ? "EDITABLE" : proj.timeline)}</span>
            </div>
            <h3 class="album-title">${escapeHtml(proj.name)}</h3>
            <p class="album-role">${formatEditableHtml(proj.role)}</p>
            <div class="album-card-footer">
              <span>Open Liner Notes</span>
              <span aria-hidden="true">↗</span>
            </div>
          </article>
        `
      )
      .join("");
  }

  function renderSkills() {
    const eqWrap = document.getElementById("skillsEqualizer");
    eqWrap.innerHTML = state.skills.channels
      .map((ch) => {
        const segments = Array.from({ length: ch.maxLevel }, (_, idx) => {
          const active = idx < ch.level ? "active" : "";
          return `<span class="eq-segment ${active}"></span>`;
        }).join("");

        return `
          <div>
            <div class="eq-channel-head">
              <span class="eq-skill-name">${escapeHtml(ch.name)}</span>
              <span class="eq-skill-tag">${formatEditableHtml(ch.tag)}</span>
            </div>
            <div class="eq-track" aria-label="${escapeHtml(ch.name)} channel level">
              ${segments}
            </div>
          </div>
        `;
      })
      .join("");

    const langWrap = document.getElementById("languageCards");
    langWrap.innerHTML = state.skills.languages
      .map(
        (lang) => `
          <div class="language-card">
            <div class="language-card-top">
              <h3 class="language-name">${escapeHtml(lang.name)}</h3>
              <span class="level-badge ${lang.accent === "pink" ? "is-pink" : ""}">${escapeHtml(lang.level)}</span>
            </div>
            <p style="margin: 0; font-size: 0.88rem; color: var(--ink-muted);">
              ${formatEditableHtml(lang.note)}
            </p>
          </div>
        `
      )
      .join("");

    const traitsWrap = document.getElementById("studioTraits");
    traitsWrap.innerHTML = state.skills.studioTraits
      .map((t) => `<span class="trait-chip">${escapeHtml(t)}</span>`)
      .join("");
  }

  /* ------------------------------------------------------------------------
     Project Liner Notes Modal
     ------------------------------------------------------------------------ */
  function openProjectModal(projectId) {
    const project = state.projects.find((p) => p.id === projectId);
    if (!project) return;
    activeModalProjectId = projectId;

    document.getElementById("modalCoverWrap").innerHTML = createAlbumCoverSvg(project);
    document.getElementById("modalCatalog").textContent = project.catalog;
    document.getElementById("modalProjectTitle").textContent = project.name;
    document.getElementById("modalTagline").innerHTML = formatEditableHtml(project.tagline);
    document.getElementById("modalRole").innerHTML = formatEditableHtml(project.role);
    document.getElementById("modalTimeline").innerHTML = formatEditableHtml(project.timeline);
    document.getElementById("modalContributions").innerHTML = formatEditableHtml(project.contributions);
    document.getElementById("modalResults").innerHTML = formatEditableHtml(project.results);

    const modal = document.getElementById("projectModal");
    modal.classList.add("is-open");
  }

  function closeProjectModal() {
    document.getElementById("projectModal").classList.remove("is-open");
    activeModalProjectId = null;
  }

  function editProjectViaPrompts(projectId) {
    const project = state.projects.find((p) => p.id === projectId);
    if (!project) return;

    const newRole = window.prompt(`Role in ${project.name}:`, project.role);
    if (newRole !== null) project.role = newRole.trim() || project.role;

    const newTimeline = window.prompt(`Timeline for ${project.name}:`, project.timeline);
    if (newTimeline !== null) project.timeline = newTimeline.trim() || project.timeline;

    const newContrib = window.prompt(`Key Contributions for ${project.name}:`, project.contributions);
    if (newContrib !== null) project.contributions = newContrib.trim() || project.contributions;

    const newResults = window.prompt(`Results & Impact for ${project.name}:`, project.results);
    if (newResults !== null) project.results = newResults.trim() || project.results;

    saveState();
    renderProjects();
    openProjectModal(projectId);
    showToast(`Updated ${project.name} liner notes.`);
  }

  function editJourneyViaPrompts(trackId) {
    const item = state.journey.find((j) => j.id === trackId);
    if (!item) return;

    const title = window.prompt("Track / Role Title:", item.title);
    if (title !== null) item.title = title.trim() || item.title;

    const org = window.prompt("Organization / University:", item.organization);
    if (org !== null) item.organization = org.trim() || item.organization;

    const period = window.prompt("Period / Dates:", item.period);
    if (period !== null) item.period = period.trim() || item.period;

    const note = window.prompt("Liner Note / Key Takeaway:", item.note);
    if (note !== null) item.note = note.trim() || item.note;

    saveState();
    renderJourney();
    showToast("Updated journey track.");
  }

  /* ------------------------------------------------------------------------
     Printable / Downloadable CV Generator
     ------------------------------------------------------------------------ */
  function downloadCv() {
    if (state.profile.cvPdfUrl) {
      const a = document.createElement("a");
      a.href = state.profile.cvPdfUrl;
      a.download = "Phan-Thi-Khanh-Chi-CV.pdf";
      a.click();
      return;
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>CV — ${escapeHtml(state.profile.fullName)}</title>
<style>
  body { font-family: "Segoe UI", Arial, sans-serif; color: #141112; max-width: 780px; margin: 36px auto; padding: 0 24px; line-height: 1.55; }
  h1 { margin: 0; font-size: 26px; letter-spacing: 0.04em; color: #6B1D2F; }
  .sub { font-size: 14px; color: #4a3f42; margin: 4px 0 14px; }
  .meta { font-size: 13px; padding: 10px 0; border-top: 1px solid #ddd; border-bottom: 1px solid #ddd; margin-bottom: 18px; }
  h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; color: #6B1D2F; border-bottom: 1px solid #e5d8d0; padding-bottom: 4px; margin-top: 22px; }
  .item { margin-bottom: 12px; }
  .item-head { display: flex; justify-content: space-between; font-weight: 600; }
  ul { margin: 4px 0 0 18px; padding: 0; }
  @media print { .no-print { display: none; } }
</style>
</head>
<body>
  <div class="no-print" style="margin-bottom: 16px; padding: 10px 14px; background: #FAF5EE; border: 1px solid #D8A1AC; border-radius: 6px; font-size: 13px;">
    Tip: Use <strong>Ctrl+P / Print → Save as PDF</strong> to save a polished PDF copy, or close this tab.
    <button onclick="window.print()" style="margin-left: 10px; padding: 4px 10px; background: #6B1D2F; color: #fff; border: none; border-radius: 4px; cursor: pointer;">Print / Save PDF</button>
  </div>
  <h1>${escapeHtml(state.profile.fullName.toUpperCase())}</h1>
  <div class="sub">${escapeHtml(state.profile.title)} · ${escapeHtml(state.profile.university)} · ${escapeHtml(state.profile.location)}</div>
  <div class="meta">Email: ${escapeHtml(state.profile.email)} &nbsp;|&nbsp; Phone: ${escapeHtml(state.profile.phone)}</div>
  <h2>About Me</h2>
  <p>${escapeHtml(state.about.leadQuote)} ${escapeHtml(state.about.bio)}</p>
  <h2>Experience &amp; Honors</h2>
  ${state.journey
    .filter((j) => !j.isPlaceholder)
    .map(
      (j) => `<div class="item">
        <div class="item-head"><span>${escapeHtml(j.title)} — ${escapeHtml(j.organization)}</span><span>${escapeHtml(j.period)}</span></div>
        <ul>${j.tasks.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
      </div>`
    )
    .join("")}
  <h2>Skills &amp; Languages</h2>
  <p><strong>Skills:</strong> ${escapeHtml(state.about.strengths.join(", "))}</p>
  <p><strong>Languages:</strong> ${state.skills.languages.map((l) => `${escapeHtml(l.name)} (${escapeHtml(l.level)})`).join(" · ")}</p>
  <p><strong>Interests:</strong> ${escapeHtml(state.about.interests.join(", "))}</p>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    if (!win) {
      const a = document.createElement("a");
      a.href = url;
      a.download = "Phan-Thi-Khanh-Chi-CV.html";
      a.click();
    }
    showToast("Opened printable CV summary (use Save as PDF or upload your own PDF).");
  }

  /* ------------------------------------------------------------------------
     Studio Edit Mode & Inline Editing
     ------------------------------------------------------------------------ */
  function toggleEditMode(forceState) {
    editMode = typeof forceState === "boolean" ? forceState : !editMode;
    document.body.classList.toggle("edit-mode", editMode);
    document.getElementById("editModeLabel").textContent = editMode ? "Done Editing" : "Customize";

    document.querySelectorAll("[data-editable]").forEach((el) => {
      el.contentEditable = editMode ? "true" : "false";
    });

    if (editMode) {
      showToast("Studio Edit Mode active — click any highlighted text to edit.");
    }
  }

  function bindInlineEditing() {
    document.querySelectorAll("[data-editable]").forEach((el) => {
      el.addEventListener("blur", () => {
        if (!editMode) return;
        const path = el.dataset.editable.split(".");
        const newValue = el.textContent.trim();
        let target = state;
        for (let i = 0; i < path.length - 1; i++) {
          target = target[path[i]];
        }
        target[path[path.length - 1]] = newValue;
        saveState();
        renderProfileAndAbout();
        showToast("Saved edit.");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Waveform & Music Player UI Sync
     ------------------------------------------------------------------------ */
  function initWaveform() {
    const wrap = document.getElementById("heroWaveform");
    const barCount = 28;
    wrap.innerHTML = Array.from({ length: barCount }, () => `<span class="waveform-bar"></span>`).join("");
    const bars = Array.from(wrap.children);

    function animate() {
      const levels = player.getFrequencyLevels(barCount);
      wrap.classList.toggle("is-playing", player.isPlaying);
      bars.forEach((bar, i) => {
        const pct = Math.round((levels[i] || 0.2) * 100);
        bar.style.height = `${pct}%`;
      });
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  function syncPlayerUI(pState) {
    document.body.classList.toggle("audio-playing", pState.isPlaying);
    document.getElementById("dockTrackTitle").textContent = pState.track.title;
    document.getElementById("dockTrackSubtitle").textContent = pState.track.subtitle;
    document.getElementById("heroTrackName").textContent = pState.track.title;

    document.getElementById("playPauseBtn").textContent = pState.isPlaying ? "❚❚" : "▶";
    document.getElementById("heroPlayIcon").textContent = pState.isPlaying ? "❚❚" : "▶";
    document.getElementById("heroPlayLabel").textContent = pState.isPlaying
      ? "Pause Soundtrack"
      : "Play Soundtrack";

    const scrubber = document.getElementById("progressScrubber");
    const maxSec = Math.max(1, Math.floor(pState.duration || 48));
    scrubber.max = String(maxSec);
    scrubber.value = String(Math.floor(pState.elapsed || 0));

    document.getElementById("currentTimeLabel").textContent = player.formatTime(pState.elapsed);
    document.getElementById("durationTimeLabel").textContent = player.formatTime(maxSec);
  }

  /* ------------------------------------------------------------------------
     Scrollspy & Reveal Observer
     ------------------------------------------------------------------------ */
  function initObservers() {
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px 100px 0px", threshold: 0.04 }
      );
      reveals.forEach((el) => io.observe(el));

      const sections = document.querySelectorAll("main section[id]");
      const navLinks = document.querySelectorAll(".nav-links a");
      const navIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
              });
            }
          });
        },
        { rootMargin: "-40% 0px -50% 0px" }
      );
      sections.forEach((sec) => navIo.observe(sec));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ------------------------------------------------------------------------
     Event Wiring
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Mobile nav toggle
    const navToggleBtn = document.getElementById("navToggleBtn");
    const navLinks = document.getElementById("navLinks");
    navToggleBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      navToggleBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggleBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Journey filter tabs
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        activeFilter = tab.dataset.filter;
        renderJourney();
      });
    });

    // Journey accordion & actions
    document.getElementById("journeyTracklist").addEventListener("click", (e) => {
      const playBtn = e.target.closest("[data-play-chapter]");
      if (playBtn) {
        const idx = Number(playBtn.dataset.playChapter) || 0;
        player.selectTrack(idx);
        return;
      }

      const editBtn = e.target.closest("[data-edit-journey]");
      if (editBtn) {
        editJourneyViaPrompts(editBtn.dataset.editJourney);
        return;
      }

      const summary = e.target.closest(".track-summary");
      if (summary) {
        const row = summary.closest(".track-row");
        const id = row.dataset.trackId;
        expandedTrackId = expandedTrackId === id ? null : id;
        renderJourney();
      }
    });

    // Project card clicks
    document.getElementById("projectsGrid").addEventListener("click", (e) => {
      const card = e.target.closest("[data-project-id]");
      if (card) openProjectModal(card.dataset.projectId);
    });

    document.getElementById("projectsGrid").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest("[data-project-id]");
        if (card) {
          e.preventDefault();
          openProjectModal(card.dataset.projectId);
        }
      }
    });

    // Modal controls
    document.getElementById("closeModalBtn").addEventListener("click", closeProjectModal);
    document.getElementById("projectModal").addEventListener("click", (e) => {
      if (e.target.id === "projectModal") closeProjectModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && activeModalProjectId) closeProjectModal();
    });
    document.getElementById("modalEditToggleBtn").addEventListener("click", () => {
      if (activeModalProjectId) editProjectViaPrompts(activeModalProjectId);
    });

    // Music player controls
    player.onChange(syncPlayerUI);
    document.getElementById("playPauseBtn").addEventListener("click", () => player.togglePlay());
    document.getElementById("heroPlayBtn").addEventListener("click", () => player.togglePlay());
    document.getElementById("prevTrackBtn").addEventListener("click", () => player.prev());
    document.getElementById("nextTrackBtn").addEventListener("click", () => player.next());

    document.getElementById("progressScrubber").addEventListener("input", (e) => {
      player.seek(Number(e.target.value));
    });

    // Audio upload (Singing Track)
    const audioInput = document.getElementById("audioFileInput");
    document.getElementById("dockUploadAudioBtn").addEventListener("click", () => audioInput.click());
    document.getElementById("heroUploadVocalBtn").addEventListener("click", () => audioInput.click());
    audioInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      player.setCustomVocalFile(file);
      showToast(`Playing "${file.name}" on your vinyl player.`);
    });

    // Portrait upload
    const portraitInput = document.getElementById("portraitFileInput");
    document.getElementById("uploadPortraitBtn").addEventListener("click", () => portraitInput.click());
    portraitInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.profile.portraitUrl = reader.result;
        saveState();
        renderProfileAndAbout();
        showToast("Portrait updated.");
      };
      reader.readAsDataURL(file);
    });

    // CV PDF upload & download
    const cvInput = document.getElementById("cvFileInput");
    document.getElementById("uploadCvPdfBtn").addEventListener("click", () => cvInput.click());
    cvInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.profile.cvPdfUrl = reader.result;
        saveState();
        renderProfileAndAbout();
        showToast("Custom CV PDF attached for Download CV button.");
      };
      reader.readAsDataURL(file);
    });
    document.getElementById("downloadCvBtn").addEventListener("click", downloadCv);

    // Contact helpers
    document.getElementById("copyEmailBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(state.profile.email);
        showToast(`Copied ${state.profile.email}`);
      } catch {
        showToast(state.profile.email);
      }
    });

    document.getElementById("linkedinOpenBtn").addEventListener("click", (e) => {
      if (!state.profile.linkedinUrl || isPlaceholderText(state.profile.linkedinUrl)) {
        e.preventDefault();
        const url = window.prompt("Paste your LinkedIn profile URL:", "https://www.linkedin.com/in/");
        if (url && url.trim() && url.trim() !== "https://www.linkedin.com/in/") {
          state.profile.linkedinUrl = url.trim();
          saveState();
          renderProfileAndAbout();
          showToast("LinkedIn profile URL saved.");
        }
      }
    });

    // Studio Edit Mode controls
    document.getElementById("toggleEditModeBtn").addEventListener("click", () => toggleEditMode());

    document.getElementById("exportDataBtn").addEventListener("click", () => {
      const exportPayload = deepClone(state);
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "khanh-chi-soundtrack-data.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Exported portfolio data JSON.");
    });

    document.getElementById("resetDataBtn").addEventListener("click", () => {
      if (!window.confirm("Reset all customized fields back to defaults?")) return;
      localStorage.removeItem(STORAGE_KEY);
      state = deepClone(window.PORTFOLIO_DEFAULTS);
      renderProfileAndAbout();
      renderJourney();
      renderProjects();
      renderSkills();
      showToast("Restored default portfolio data.");
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function init() {
    renderProfileAndAbout();
    renderJourney();
    renderProjects();
    renderSkills();
    bindInlineEditing();
    bindEvents();
    initWaveform();
    initObservers();
    syncPlayerUI(player.getState());
  }

  document.addEventListener("DOMContentLoaded", init);
})();
