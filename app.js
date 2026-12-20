(() => {
  "use strict";

  const CFG = window.WEDDING_CONFIG;
  if (!CFG) return;

  const STORAGE_KEY = "wedding_rsvp_liuke_gehongyao_v1";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     DOM Helpers
     ------------------------------------------------------------------------ */
  const $ = (sel) => document.querySelector(sel);
  const setText = (sel, text) => {
    const el = $(sel);
    if (el && typeof text === "string") el.textContent = text;
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     1. Hydrate Page Content from wedding-config.js
     ------------------------------------------------------------------------ */
  function hydrateContent() {
    document.title = CFG.meta.title;
    const setMeta = (selector, val) => {
      const tag = document.querySelector(selector);
      if (tag && val) tag.setAttribute("content", val);
    };
    setMeta('meta[name="description"]', CFG.meta.description);
    setMeta('meta[property="og:title"]', CFG.meta.title);
    setMeta('meta[property="og:description"]', CFG.meta.description);
    const ogImg = CFG.meta.shareUrl
      ? new URL(CFG.heroPhoto.src, CFG.meta.shareUrl).href
      : CFG.heroPhoto.src;
    setMeta('meta[property="og:image"]', ogImg);
    setMeta('meta[itemprop="name"]', CFG.meta.title);
    setMeta('meta[itemprop="description"]', CFG.meta.description);
    setMeta('meta[itemprop="image"]', ogImg);

    const wxImg = $("#wx-share-img");
    if (wxImg) wxImg.src = CFG.heroPhoto.src;

    // Envelope
    setText("#env-date", CFG.date.displayDot);
    const envNames = $("#env-names");
    if (envNames) {
      envNames.innerHTML = `${escapeHtml(CFG.couple.groomCn)} <span class="amp">&amp;</span> ${escapeHtml(CFG.couple.brideCn)}`;
    }
    setText("#env-en-names", `${CFG.couple.groomEn} & ${CFG.couple.brideEn}`);
    setText("#env-monogram", CFG.couple.monogram);

    // Hero
    setText("#hero-tagline", CFG.couple.taglineEn);
    const heroPhoto = $("#hero-photo");
    if (heroPhoto) {
      heroPhoto.src = CFG.heroPhoto.src;
      heroPhoto.alt = CFG.heroPhoto.alt;
      heroPhoto.style.objectPosition = CFG.heroPhoto.position || "center center";
    }
    setText("#hero-en-names", `${CFG.couple.groomEn} & ${CFG.couple.brideEn}`);
    const heroCn = $("#hero-cn-names");
    if (heroCn) {
      heroCn.innerHTML = `<span>${escapeHtml(CFG.couple.groomCn)}</span><span class="hero-amp" aria-hidden="true">&amp;</span><span>${escapeHtml(CFG.couple.brideCn)}</span>`;
    }
    setText("#hero-poetic", CFG.couple.poeticLine);
    setText("#hero-date-dot", CFG.date.displayDot);
    setText("#hero-city", CFG.date.cityDisplay);

    // Invitation letter
    setText("#letter-salutation", CFG.invitation.salutation);
    const letterBody = $("#letter-paragraphs");
    if (letterBody) {
      letterBody.innerHTML = CFG.invitation.paragraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
    }
    setText("#letter-date-cn", CFG.date.displayCn);
    setText("#letter-date-lunar", CFG.date.lunarCn);
    setText("#letter-signature", CFG.invitation.signature);

    // Gallery
    renderGallery();

    // Timeline
    const timelineList = $("#timeline-list");
    if (timelineList) {
      timelineList.innerHTML = CFG.timeline
        .map(
          (item) => `
          <li class="timeline-item reveal">
            <div class="timeline-top">
              <span class="timeline-time">${escapeHtml(item.time)}</span>
              <span class="timeline-en">${escapeHtml(item.enTitle)}</span>
            </div>
            <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
            <p class="timeline-detail">${escapeHtml(item.detail)}</p>
          </li>`
        )
        .join("");
    }

    // Venue & Maps
    setText("#venue-map-badge", CFG.venue.hotelName);
    setText("#venue-hotel", CFG.venue.hotelName);
    setText("#venue-hall", CFG.venue.hallName);
    setText("#venue-address", CFG.venue.address);

    const amapBtn = $("#nav-amap-btn");
    const mapQuery = encodeURIComponent(CFG.venue.mapKeyword || `${CFG.venue.address} ${CFG.venue.hotelName}`);
    if (amapBtn) {
      amapBtn.href =
        CFG.venue.lat && CFG.venue.lng
          ? `https://uri.amap.com/marker?position=${CFG.venue.lng},${CFG.venue.lat}&name=${encodeURIComponent(CFG.venue.hotelName)}&callnative=1`
          : `https://uri.amap.com/search?keyword=${mapQuery}&callnative=1`;
    }
    const bmapBtn = $("#nav-bmap-btn");
    if (bmapBtn) {
      bmapBtn.href =
        CFG.venue.lat && CFG.venue.lng
          ? `https://api.map.baidu.com/marker?location=${CFG.venue.lat},${CFG.venue.lng}&title=${encodeURIComponent(CFG.venue.hotelName)}&content=${encodeURIComponent(CFG.venue.address)}&output=html`
          : `https://api.map.baidu.com/geocoder?address=${mapQuery}&output=html`;
    }

    const tipsEl = $("#venue-tips");
    if (tipsEl) {
      tipsEl.innerHTML = CFG.venue.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    }

    // RSVP & Footer
    setText("#rsvp-deadline", CFG.rsvp.deadlineText);
    setText("#footer-monogram", CFG.couple.monogram);
    setText("#footer-date", `${CFG.date.displayDot} · ${CFG.date.cityDisplay.split("·").pop().trim()}`);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     2. Envelope Intro & Audio Engine (Custom MP3 or Built-in Romantic Piano)
     ------------------------------------------------------------------------ */
  const audioController = createMusicController();

  function createMusicController() {
    const audioEl = $("#bgm-audio");
    const toggleBtn = $("#music-toggle-btn");
    let isPlaying = false;
    let audioCtx = null;
    let synthTimer = null;
    let stepIndex = 0;

    // 温柔法式慢板钢琴/八音盒和弦序列（Hz）
    const notes = [
      261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63, // Cmaj7
      220.0, 261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 261.63,  // Am9
      174.61, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63,  // Fmaj7
      196.0, 246.94, 329.63, 392.0, 440.0, 392.0, 293.66, 246.94,   // G6
    ];

    if (CFG.music.src && audioEl) {
      audioEl.src = CFG.music.src;
      audioEl.volume = 0.85;
      audioEl.load();
    }

    function updateUi() {
      if (!toggleBtn) return;
      toggleBtn.classList.toggle("is-playing", isPlaying);
      toggleBtn.setAttribute("aria-pressed", String(isPlaying));
      toggleBtn.setAttribute("aria-label", isPlaying ? "暂停背景音乐" : "播放背景音乐");
    }

    function playSoftNote(freq) {
      if (!audioCtx || audioCtx.state !== "running") return;
      const now = audioCtx.currentTime;

      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

      const overtoneGain = audioCtx.createGain();
      overtoneGain.gain.setValueAtTime(0.14, now);

      osc1.connect(filter);
      osc2.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.0);
      osc2.stop(now + 2.0);
    }

    async function play() {
      if (isPlaying) return;
      if (CFG.music.src && audioEl) {
        try {
          await audioEl.play();
          isPlaying = true;
          updateUi();
        } catch {
          showToast("请轻触右上角音符开启音乐");
        }
        return;
      }

      // Built-in Web Audio API gentle French music box
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }
      isPlaying = true;
      updateUi();
      playSoftNote(notes[stepIndex % notes.length]);
      stepIndex += 1;
      synthTimer = window.setInterval(() => {
        if (!isPlaying) return;
        playSoftNote(notes[stepIndex % notes.length]);
        stepIndex += 1;
      }, 620);
    }

    function pause() {
      if (!isPlaying) return;
      isPlaying = false;
      updateUi();
      if (CFG.music.src && audioEl) {
        audioEl.pause();
      }
      if (synthTimer) {
        clearInterval(synthTimer);
        synthTimer = null;
      }
    }

    function toggle() {
      if (isPlaying) {
        pause();
        showToast("已暂停背景音乐");
      } else {
        play();
        showToast(`正在播放 · ${CFG.music.title}`);
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", toggle);
    }

    // 微信切后台自动暂停音乐
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && isPlaying) {
        pause();
      }
    });

    return { play, pause, toggle };
  }

  function setupEnvelope() {
    const overlay = $("#envelope-overlay");
    const openBtn = $("#open-envelope-btn");
    const silentBtn = $("#open-silent-btn");
    if (!overlay) return;

    document.body.classList.add("envelope-locked");

    function openInvitation(withMusic) {
      if (withMusic) {
        audioController.play();
      }
      if (prefersReducedMotion) {
        overlay.classList.add("is-opened");
        overlay.setAttribute("aria-hidden", "true");
        document.body.classList.remove("envelope-locked");
        revealVisibleNow();
        return;
      }

      overlay.classList.add("is-opening");
      setTimeout(() => {
        overlay.classList.add("is-opened");
        overlay.setAttribute("aria-hidden", "true");
        document.body.classList.remove("envelope-locked");
        revealVisibleNow();
      }, 420);
    }

    if (openBtn) openBtn.addEventListener("click", () => openInvitation(true));
    if (silentBtn) silentBtn.addEventListener("click", () => openInvitation(false));
  }

  /* ------------------------------------------------------------------------
     3. Countdown Timer
     ------------------------------------------------------------------------ */
  function setupCountdown() {
    const targetTime = new Date(CFG.date.iso).getTime();
    const daysEl = $("#cd-days");
    const hoursEl = $("#cd-hours");
    const minsEl = $("#cd-mins");
    const secsEl = $("#cd-secs");
    const captionEl = $("#countdown-caption");

    function pad(n) {
      return String(Math.max(0, n)).padStart(2, "0");
    }

    function tick() {
      const diff = targetTime - Date.now();
      if (Number.isNaN(targetTime)) return;

      if (diff <= 0) {
        const passedDays = Math.floor(Math.abs(diff) / 86400000);
        if (captionEl) {
          captionEl.textContent =
            passedDays === 0 ? "今天就是我们的婚礼日 · 欢迎赴约" : "我们已携手开启幸福新篇章";
        }
        if (daysEl) daysEl.textContent = "00";
        if (hoursEl) hoursEl.textContent = "00";
        if (minsEl) minsEl.textContent = "00";
        if (secsEl) secsEl.textContent = "00";
        return;
      }

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      if (daysEl) daysEl.textContent = pad(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minsEl) minsEl.textContent = pad(mins);
      if (secsEl) secsEl.textContent = pad(secs);
    }

    tick();
    window.setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     4. Editorial Gallery & Lightbox
     ------------------------------------------------------------------------ */
  let currentPhotoIdx = 0;

  function renderGallery() {
    const grid = $("#gallery-grid");
    if (!grid) return;

    grid.innerHTML = CFG.gallery
      .map((item, idx) => {
        const isWidePortrait = item.aspect === "wide-portrait";
        const isWide = isWidePortrait || item.aspect === "landscape" || (CFG.gallery.length % 2 === 1 && idx === CFG.gallery.length - 1);
        const cardClass = isWidePortrait ? "is-wide is-wide-portrait" : isWide ? "is-wide" : "is-portrait";
        return `
          <figure class="gallery-card ${cardClass} reveal">
            <button type="button" class="gallery-photo-btn" data-photo-idx="${idx}" aria-label="查看大图：${escapeHtml(item.alt)}">
              <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" loading="lazy" decoding="async" style="object-position: ${escapeHtml(item.position || "center center")}" />
              <span class="gallery-zoom-hint" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35M11 8v6M8 11h6" stroke-linecap="round" />
                </svg>
              </span>
            </button>
            <figcaption class="gallery-caption-wrap">
              <span class="gallery-en-tag">${escapeHtml(item.enTag || "")}</span>
              <p class="gallery-caption">${escapeHtml(item.caption || "")}</p>
            </figcaption>
          </figure>`;
      })
      .join("");

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".gallery-photo-btn");
      if (!btn) return;
      openLightbox(Number(btn.dataset.photoIdx) || 0);
    });
  }

  function openLightbox(idx) {
    const modal = $("#lightbox-modal");
    if (!modal || !CFG.gallery.length) return;
    currentPhotoIdx = (idx + CFG.gallery.length) % CFG.gallery.length;
    renderLightboxFrame();
    modal.hidden = false;
    document.body.classList.add("modal-open");
    $("#lightbox-close")?.focus();
  }

  function closeLightbox() {
    const modal = $("#lightbox-modal");
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  function renderLightboxFrame() {
    const item = CFG.gallery[currentPhotoIdx];
    const img = $("#lightbox-img");
    if (img) {
      img.src = item.src;
      img.alt = item.alt;
    }
    setText("#lightbox-caption", item.caption || item.alt);
    setText("#lightbox-counter", `${currentPhotoIdx + 1} / ${CFG.gallery.length}`);
  }

  function setupLightbox() {
    const modal = $("#lightbox-modal");
    $("#lightbox-close")?.addEventListener("click", closeLightbox);
    $("#lightbox-prev")?.addEventListener("click", () => {
      currentPhotoIdx = (currentPhotoIdx - 1 + CFG.gallery.length) % CFG.gallery.length;
      renderLightboxFrame();
    });
    $("#lightbox-next")?.addEventListener("click", () => {
      currentPhotoIdx = (currentPhotoIdx + 1) % CFG.gallery.length;
      renderLightboxFrame();
    });
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (modal && !modal.hidden) {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") {
          currentPhotoIdx = (currentPhotoIdx - 1 + CFG.gallery.length) % CFG.gallery.length;
          renderLightboxFrame();
        }
        if (e.key === "ArrowRight") {
          currentPhotoIdx = (currentPhotoIdx + 1) % CFG.gallery.length;
          renderLightboxFrame();
        }
      }
      const posterModal = $("#poster-modal");
      if (posterModal && !posterModal.hidden && e.key === "Escape") {
        closePosterModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Copy Helper & Venue Address Copy
     ------------------------------------------------------------------------ */
  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast("复制失败，请长按手动复制");
    }
  }

  function setupVenueActions() {
    $("#copy-address-btn")?.addEventListener("click", () => {
      const fullAddr = `${CFG.venue.hotelName}（${CFG.venue.hallName}）\n${CFG.venue.address}`;
      copyText(fullAddr, "婚礼地址已复制，可直接粘贴到导航");
    });

    $("#back-to-top-btn")?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     6. RSVP Form & Blessings Wall
     ------------------------------------------------------------------------ */
  let lastRsvpText = "";

  function loadBlessings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved) && saved.length > 0) {
        return [...saved, ...CFG.rsvp.initialBlessings];
      }
    } catch {
      // ignore storage read error
    }
    return [...CFG.rsvp.initialBlessings];
  }

  function renderBlessings() {
    const listEl = $("#blessings-list");
    const countEl = $("#blessings-count");
    if (!listEl) return;

    const items = loadBlessings();
    if (countEl) countEl.textContent = `${items.length} 条祝福`;

    listEl.innerHTML = items
      .map(
        (b) => `
        <li class="blessing-item">
          <div class="blessing-meta">
            <span class="blessing-author">
              <span>${escapeHtml(b.name)}</span>
              <span class="blessing-tag">${escapeHtml(b.relation || "亲友")}</span>
            </span>
            <span class="blessing-time">${escapeHtml(b.time || "刚刚")}</span>
          </div>
          <p class="blessing-text">${escapeHtml(b.message)}</p>
        </li>`
      )
      .join("");
  }

  function setupRsvpForm() {
    const form = $("#rsvp-form");
    if (!form) return;

    const nameInput = $("#guest-name");
    const errName = $("#err-name");
    const countRow = $("#guest-count-row");
    const successBox = $("#rsvp-success-box");
    const copyRsvpBtn = $("#copy-rsvp-btn");

    // Toggle guest count when attendance switches
    form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        const isAttending = form.querySelector('input[name="attendance"]:checked')?.value === "attending";
        if (countRow) countRow.style.display = isAttending ? "grid" : "none";
      });
    });

    nameInput?.addEventListener("input", () => {
      nameInput.classList.remove("is-invalid");
      if (errName) errName.textContent = "";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = (nameInput?.value || "").trim();
      if (!name) {
        nameInput?.classList.add("is-invalid");
        if (errName) errName.textContent = "请填写您的姓名或称呼";
        nameInput?.focus();
        return;
      }

      const attendance = form.querySelector('input[name="attendance"]:checked')?.value || "attending";
      const guests = attendance === "attending" ? Number($("#guest-count")?.value || 1) : 0;
      const relation = $("#guest-relation")?.value || "挚友";
      const diet = ($("#guest-diet")?.value || "").trim();
      const rawMsg = ($("#guest-message")?.value || "").trim();
      const message = rawMsg || (attendance === "attending" ? "祝新婚快乐，百年好合！婚礼现场见～" : "虽遗憾无法到场，遥祝新婚快乐、永远幸福！");

      const record = {
        name,
        relation,
        attendance,
        guests,
        diet,
        message,
        time: "刚刚",
        createdAt: new Date().toISOString(),
      };

      // Save locally
      try {
        const prev = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        const next = [record, ...(Array.isArray(prev) ? prev : [])].slice(0, 50);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }

      // Optional remote webhook submission
      if (CFG.rsvp.webhookUrl) {
        try {
          await fetch(CFG.rsvp.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(record),
          });
        } catch {
          // Keep smooth UX even if webhook fails
        }
      }

      renderBlessings();

      lastRsvpText = [
        `【婚礼回执 · ${CFG.couple.groomCn} & ${CFG.couple.brideCn}】`,
        `姓名：${name}（${relation}）`,
        `状态：${attendance === "attending" ? `欣然赴约（同行 ${guests} 人）` : "遗憾缺席，送上祝福"}`,
        diet ? `饮食备注：${diet}` : null,
        `祝福：${message}`,
      ]
        .filter(Boolean)
        .join("\n");

      if (successBox) successBox.hidden = false;
      showToast("回执已提交，感谢您的温暖祝福！");
      form.reset();
      if (countRow) countRow.style.display = "grid";
    });

    copyRsvpBtn?.addEventListener("click", () => {
      if (lastRsvpText) {
        copyText(lastRsvpText, "回执文案已复制，可直接微信发给新人");
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. 微信朋友圈 1080×1920 高清海报生成器 (HTML5 Canvas)
     ------------------------------------------------------------------------ */
  let cachedPosterDataUrl = "";

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  async function generateMomentsPoster() {
    const canvas = $("#poster-canvas");
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    const W = 1080;
    const H = 1920;

    // 1. Cream paper backdrop
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#FDFBF7");
    grad.addColorStop(0.55, "#FAF5ED");
    grad.addColorStop(1, "#F3EADF");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 2. Luxury double gold border
    ctx.strokeStyle = "rgba(184, 147, 90, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = "rgba(184, 147, 90, 0.22)";
    ctx.strokeRect(66, 66, W - 132, H - 132);

    // 3. Top Eyebrow
    ctx.fillStyle = "#8F6A32";
    ctx.textAlign = "center";
    ctx.font = '500 24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(CFG.couple.taglineEn, W / 2, 146);

    // 4. Arch-clipped Hero Photo
    const archX = 165;
    const archY = 200;
    const archW = 750;
    const archH = 960;
    const archR = archW / 2;

    const drawArchPath = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x, y + h - 24);
      ctx.lineTo(x, y + r);
      ctx.arc(x + r, y + r, r, Math.PI, 0, false);
      ctx.lineTo(x + w, y + h - 24);
      ctx.quadraticCurveTo(x + w, y + h, x + w - 24, y + h);
      ctx.lineTo(x + 24, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - 24);
      ctx.closePath();
    };

    // Outer offset arch outline
    ctx.save();
    drawArchPath(archX - 14, archY - 14, archW + 28, archH + 28, archR + 14);
    ctx.strokeStyle = "rgba(184, 147, 90, 0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    try {
      const heroImg = await loadImage(CFG.heroPhoto.src);
      ctx.save();
      drawArchPath(archX, archY, archW, archH, archR);
      ctx.clip();

      // object-fit: cover math respecting heroPhoto.posterPosY
      const imgRatio = heroImg.naturalWidth / heroImg.naturalHeight;
      const boxRatio = archW / archH;
      const posY = typeof CFG.heroPhoto.posterPosY === "number" ? CFG.heroPhoto.posterPosY : 0.25;
      let drawW = archW;
      let drawH = archH;
      let drawX = archX;
      let drawY = archY;
      if (imgRatio > boxRatio) {
        drawH = archH;
        drawW = archH * imgRatio;
        drawX = archX - (drawW - archW) / 2;
      } else {
        drawW = archW;
        drawH = archW / imgRatio;
        drawY = archY - (drawH - archH) * posY;
      }
      ctx.drawImage(heroImg, drawX, drawY, drawW, drawH);
      ctx.restore();
    } catch {
      ctx.save();
      drawArchPath(archX, archY, archW, archH, archR);
      ctx.fillStyle = "#EFE6D8";
      ctx.fill();
      ctx.restore();
    }

    // 5. Couple Names & Romantic Copy
    ctx.fillStyle = "#8F6A32";
    ctx.font = '400 76px "Great Vibes", "Cormorant Garamond", cursive';
    ctx.fillText(`${CFG.couple.groomEn} & ${CFG.couple.brideEn}`, W / 2, 1295);

    ctx.fillStyle = "#3E332B";
    ctx.font = '500 72px "Noto Serif SC", "Songti SC", serif';
    ctx.fillText(`${CFG.couple.groomCn}  &  ${CFG.couple.brideCn}`, W / 2, 1396);

    ctx.fillStyle = "#6B5B4E";
    ctx.font = '400 30px "Noto Serif SC", "Songti SC", serif';
    ctx.fillText(CFG.couple.poeticLine, W / 2, 1472);

    // Gold divider line
    ctx.strokeStyle = "rgba(184, 147, 90, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 180, 1528);
    ctx.lineTo(W / 2 + 180, 1528);
    ctx.stroke();

    // 6. Date & Venue
    ctx.fillStyle = "#3E332B";
    ctx.font = '600 40px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(CFG.date.displayDot, W / 2, 1598);

    ctx.fillStyle = "#6B5B4E";
    ctx.font = '400 28px "Noto Serif SC", "Songti SC", serif';
    ctx.fillText(`${CFG.venue.hotelName} · ${CFG.venue.hallName}`, W / 2, 1660);

    ctx.fillStyle = "#847466";
    ctx.font = '400 24px "Noto Sans SC", sans-serif';
    ctx.fillText(CFG.venue.address, W / 2, 1708);

    // 7. Footer Tagline
    ctx.fillStyle = "#8F6A32";
    ctx.font = '500 22px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("SAVE THE DATE · 诚挚邀请您共赴喜宴", W / 2, 1810);

    try {
      cachedPosterDataUrl = canvas.toDataURL("image/png");
      return cachedPosterDataUrl;
    } catch {
      return null;
    }
  }

  async function openPosterModal() {
    const modal = $("#poster-modal");
    const previewImg = $("#poster-preview-img");
    if (!modal || !previewImg) return;

    modal.hidden = false;
    document.body.classList.add("modal-open");

    const url = cachedPosterDataUrl || (await generateMomentsPoster());
    if (url) {
      previewImg.src = url;
    } else {
      previewImg.src = CFG.heroPhoto.src;
      showToast("本地直接打开文件时浏览器限制导出画布，部署到线上即可一键生成海报");
    }
    $("#poster-close-btn")?.focus();
  }

  function closePosterModal() {
    const modal = $("#poster-modal");
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  function setupPosterModal() {
    const modal = $("#poster-modal");
    $("#poster-open-btn")?.addEventListener("click", openPosterModal);
    $("#footer-poster-btn")?.addEventListener("click", openPosterModal);
    $("#poster-close-btn")?.addEventListener("click", closePosterModal);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closePosterModal();
    });

    $("#poster-download-btn")?.addEventListener("click", async () => {
      const url = cachedPosterDataUrl || (await generateMomentsPoster());
      if (!url) {
        showToast("请通过本地服务器或部署网址访问以导出高清原图");
        return;
      }
      const a = document.createElement("a");
      a.href = url;
      a.download = `${CFG.couple.groomCn}-${CFG.couple.brideCn}-婚礼请柬海报.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("高清朋友圈海报已开始下载");
    });
  }

  /* ------------------------------------------------------------------------
     8. Scroll Reveal Animation
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  function setupScrollReveal() {
    const targets = document.querySelectorAll(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 40px 0px" }
    );

    targets.forEach((el) => revealObserver.observe(el));
  }

  function revealVisibleNow() {
    document.querySelectorAll(".hero-section .reveal").forEach((el) => {
      el.classList.add("is-visible");
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  hydrateContent();
  renderBlessings();
  setupCountdown();
  setupLightbox();
  setupVenueActions();
  setupRsvpForm();
  setupPosterModal();
  setupScrollReveal();
  setupEnvelope();
})();
