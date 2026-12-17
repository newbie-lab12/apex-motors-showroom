(() => {
  const { I18N, FALLBACK_IMG, BRAND_LOGOS, PART_SCHEMATICS, PART_GROUPS, CARS, PAINTS, WHEELS } = window.SHOWROOM_DATA;
  const fmtVND = (amount) => Math.round(amount).toLocaleString("vi-VN") + " VNĐ";
  const getLogo = (brand) => BRAND_LOGOS[brand] || "";

  // 0. BILINGUAL STATE (VI / EN)
  let currentLang = localStorage.getItem("apex_lang") || "vi";
  const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.vi[key] || key;
  const catLabelOf = (car) => {
    const map = { ev: "catEv", sport: "catSport", supercar: "catSuper", luxury: "catLux", suv: "catSuv" };
    return t(map[car.cat]) || car.catLabel;
  };
  const paintShortOf = (p) => (currentLang === "en" && p.shortEn) ? p.shortEn : p.short;
  const wheelNameOf = (w) => (currentLang === "en" && w.nameEn) ? w.nameEn : w.name;

  const langToggleBtn = document.getElementById("langToggle");
  const mobileLangToggleBtn = document.getElementById("mobileLangToggle");

  function applyLanguage(lang, notify = false) {
    currentLang = lang === "en" ? "en" : "vi";
    localStorage.setItem("apex_lang", currentLang);
    document.documentElement.lang = currentLang;

    if (langToggleBtn) {
      langToggleBtn.innerHTML = currentLang === "vi"
        ? `<span>VI</span><span class="muted-lang">/ EN</span>`
        : `<span class="muted-lang">VI /</span><span>EN</span>`;
    }
    if (mobileLangToggleBtn) {
      mobileLangToggleBtn.textContent = currentLang === "vi" ? "Switch to English (EN)" : "Chuyển sang Tiếng Việt (VI)";
    }

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      const val = t(key);
      if (val) el.textContent = val;
    });

    searchInput.placeholder = t("searchPh");
    const savedBrand = brandSelect.value || "all";
    brandSelect.innerHTML = `<option value="all">${t("allBrands")}</option>` +
      [...new Set(CARS.map(c => c.brand))].map(b => `<option value="${b}">${b}</option>`).join("");
    brandSelect.value = savedBrand;

    const savedFin = finCarSelect.value || CARS[0].id;
    finCarSelect.innerHTML =
      CARS.map(c => `<option value="${c.id}">${c.brand} ${c.name} (${fmtVND(c.priceVND)})</option>`).join("") +
      `<option value="custom">${t("customStudioOpt")}</option>`;
    finCarSelect.value = savedFin;

    renderWheelButtons();
    renderPaintLabels();
    applyTheme(localStorage.getItem("apex_theme") || "light");
    renderCars();
    renderInspector();
    renderConfig();
    calcFinance();

    if (notify) showToast(t("toastLang"));
  }

  // 1. LIGHT / DARK THEME (Lucian #447 Sky Switch)
  const root = document.documentElement;
  const themeToggleBtn = document.getElementById("themeToggle");
  const mobileThemeToggleBtn = document.getElementById("mobileThemeToggle");

  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.setAttribute("data-theme", isDark ? "dark" : "light");
    localStorage.setItem("apex_theme", theme);
    if (themeToggleBtn) themeToggleBtn.setAttribute("aria-checked", String(isDark));
    if (mobileThemeToggleBtn) {
      mobileThemeToggleBtn.textContent = currentLang === "en"
        ? (isDark ? "Switch to Light Mode" : "Switch to Dark Mode")
        : (isDark ? "Chuyển Giao Diện Sáng" : "Chuyển Giao Diện Tối");
    }
  }

  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    showToast(next === "dark" ? t("toastDark") : t("toastLight"));
  }
  if (themeToggleBtn) themeToggleBtn.addEventListener("click", toggleTheme);
  if (mobileThemeToggleBtn) mobileThemeToggleBtn.addEventListener("click", toggleTheme);
  if (langToggleBtn) langToggleBtn.addEventListener("click", () => applyLanguage(currentLang === "vi" ? "en" : "vi", true));
  if (mobileLangToggleBtn) mobileLangToggleBtn.addEventListener("click", () => applyLanguage(currentLang === "vi" ? "en" : "vi", true));

  // Toast
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2300);
  }

  // 2. NAVBAR MODELS DROPDOWN
  const navDropdown = document.getElementById("navModelsDropdown");
  navDropdown.innerHTML = CARS.map(c => `
    <button type="button" class="nav-drop-item" data-detail="${c.id}">
      <span class="nav-drop-brand">${getLogo(c.brand)} <span><strong>${c.brand}</strong> ${c.name}</span></span>
      <span>${fmtVND(c.priceVND)}</span>
    </button>`).join("");

  // 3. INVENTORY
  let favorites = JSON.parse(localStorage.getItem("apex_favs") || "[]");
  let compareList = [];
  let activeCat = "all";
  let onlyFavorites = false;

  const carGrid = document.getElementById("carGrid");
  const searchInput = document.getElementById("searchInput");
  const brandSelect = document.getElementById("brandSelect");
  const sortSelect = document.getElementById("sortSelect");
  const resultCount = document.getElementById("resultCount");
  const favCountBadge = document.getElementById("favCount");
  const favFilterBtn = document.getElementById("favFilterBtn");
  const compareBar = document.getElementById("compareBar");
  const compareChips = document.getElementById("compareChips");

  function saveFavorites() {
    localStorage.setItem("apex_favs", JSON.stringify(favorites));
    favCountBadge.textContent = favorites.length;
  }

  function renderCars() {
    const q = searchInput.value.trim().toLowerCase();
    const brand = brandSelect.value || "all";
    const sort = sortSelect.value;

    let list = CARS.filter(c => {
      if (onlyFavorites && !favorites.includes(c.id)) return false;
      if (activeCat !== "all" && c.cat !== activeCat) return false;
      if (brand !== "all" && c.brand !== brand) return false;
      if (q && !(c.brand + " " + c.name + " " + c.catLabel + " " + c.powertrain).toLowerCase().includes(q)) return false;
      return true;
    });

    if (sort === "price-asc") list.sort((a, b) => a.priceVND - b.priceVND);
    if (sort === "price-desc") list.sort((a, b) => b.priceVND - a.priceVND);
    if (sort === "power-desc") list.sort((a, b) => b.power - a.power);
    if (sort === "accel-asc") list.sort((a, b) => a.accel - b.accel);

    resultCount.innerHTML = `${t("showing")} <strong>${list.length}</strong> / ${CARS.length} ${t("modelsUnit")}${onlyFavorites ? " " + t("favSuffix") : ""}`;

    if (!list.length) {
      carGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px 20px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-md);"><p style="color:var(--muted);margin-bottom:12px;">${t("noMatch")}</p><button type="button" class="btn btn-ghost btn-sm" id="resetFilterEmpty">${t("resetBtn")}</button></div>`;
      const btn = document.getElementById("resetFilterEmpty");
      if (btn) btn.addEventListener("click", resetFilters);
      return;
    }

    carGrid.innerHTML = list.map(c => {
      const isFav = favorites.includes(c.id);
      const isCmp = compareList.includes(c.id);
      return `
        <article class="car-card">
          <div class="car-thumb">
            <img src="${c.img}" alt="${c.brand} ${c.name}" loading="lazy" onerror="this.src='${FALLBACK_IMG}'">
            <div class="car-top-right">
              <button type="button" class="card-icon-btn ${isFav ? "active" : ""}" data-fav="${c.id}" aria-label="Favorite">${isFav ? "♥" : "♡"}</button>
              <button type="button" class="card-icon-btn ${isCmp ? "active" : ""}" data-cmp="${c.id}" aria-label="Compare">⇄</button>
            </div>
          </div>
          <div class="car-body">
            <div class="car-brand-row">${getLogo(c.brand)}<span class="car-brand">${c.brand} · ${catLabelOf(c)}</span></div>
            <h3 class="car-name">${c.name}</h3>
            <div class="car-price">${fmtVND(c.priceVND)}</div>
            <div class="car-brief">${c.power} hp · 0–100: ${c.accel}s · ${c.topSpeed} km/h</div>
            <div class="car-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-detail="${c.id}">${t("btnDetail")}</button>
              <button type="button" class="btn btn-primary btn-sm" data-open-booking="${c.brand} ${c.name} ${c.year}">${t("btnDrive")}</button>
              <button type="button" class="car-link-inspect" data-inspect-car="${c.id}">${t("btnCardInspect")}</button>
              <button type="button" class="car-link-inspect" data-paint-car="${c.id}">${t("btnCardPaint")}</button>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  function resetFilters() {
    activeCat = "all"; onlyFavorites = false;
    searchInput.value = ""; brandSelect.value = "all"; sortSelect.value = "featured";
    favFilterBtn.classList.remove("active");
    document.querySelectorAll("[data-cat]").forEach(el => el.classList.toggle("active", el.dataset.cat === "all"));
    renderCars();
  }

  document.getElementById("categoryPills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    activeCat = btn.dataset.cat; onlyFavorites = false; favFilterBtn.classList.remove("active");
    document.querySelectorAll("[data-cat]").forEach(el => el.classList.toggle("active", el === btn));
    renderCars();
  });
  searchInput.addEventListener("input", renderCars);
  brandSelect.addEventListener("change", renderCars);
  sortSelect.addEventListener("change", renderCars);
  document.getElementById("resetFiltersBtn").addEventListener("click", resetFilters);
  favFilterBtn.addEventListener("click", () => {
    onlyFavorites = !onlyFavorites; favFilterBtn.classList.toggle("active", onlyFavorites);
    if (onlyFavorites) document.getElementById("inventory").scrollIntoView({ behavior: "smooth" });
    renderCars();
  });

  // =========================================================
  // HARMONIOUS AUTOMOTIVE BODY-ONLY METALLIC PAINT ENGINE
  // Uses exact window/wheel/grille cutouts (destination-out) +
  // Photoshop Multiply/Clearcoat glaze so paint harmonizes 100%
  // with natural lighting, reflections, and body contours!
  // =========================================================
  const imageCache = new Map();
  const polyMaskCache = new Map();

  function loadSourceImage(src, maxWidth = 1200) {
    const cacheKey = `${src}@${maxWidth}`;
    if (imageCache.has(cacheKey)) return imageCache.get(cacheKey);
    const p = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const off = document.createElement("canvas");
        off.width = w; off.height = h;
        const octx = off.getContext("2d", { willReadFrequently: true });
        octx.drawImage(img, 0, 0, w, h);
        resolve({ width: w, height: h, baseData: octx.getImageData(0, 0, w, h) });
      };
      img.onerror = reject;
      img.src = src;
    });
    imageCache.set(cacheKey, p);
    return p;
  }

  function buildBodyCutoutMask(w, h, polyPct, excludePolys, excludeEllipses) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");

    // 1. Draw outer car body contour
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    polyPct.forEach(([px, py], i) => {
      const x = (px / 100) * w, y = (py / 100) * h;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();

    // 2. Punch out windows, grilles, headlights & curved wheel arches cleanly
    ctx.globalCompositeOperation = "destination-out";
    if (excludePolys && excludePolys.length) {
      excludePolys.forEach(ep => {
        ctx.beginPath();
        ep.forEach(([px, py], i) => {
          const x = (px / 100) * w, y = (py / 100) * h;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
      });
    }
    if (excludeEllipses && excludeEllipses.length) {
      excludeEllipses.forEach(([cx, cy, rx, ry]) => {
        ctx.beginPath();
        ctx.ellipse((cx / 100) * w, (cy / 100) * h, (rx / 100) * w, (ry / 100) * h, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 3. Soft feather pass for seamless edges
    const soft = document.createElement("canvas");
    soft.width = w; soft.height = h;
    const sctx = soft.getContext("2d");
    sctx.filter = "blur(4px)";
    sctx.drawImage(c, 0, 0);
    return sctx.getImageData(0, 0, w, h).data;
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    return [h, s, l];
  }

  function smoothstep(e0, e1, x) {
    const tVal = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return tVal * tVal * (3 - 2 * tVal);
  }

  // 3-Zone Luxury German-OEM Metallic Paint Shader (inspired by BMW Individual Ametrin Metallic):
  // Deep sculpted shadow + restrained metallic base + silky pearlescent horizon reflection!
  function blendHarmoniousPaint(dst, idx, r, g, b, a, weight, shader, isSatin, isNeutralSource) {
    const maxC = Math.max(r, g, b) / 255;
    const minC = Math.min(r, g, b) / 255;
    const recLum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

    // Illumination curve: preserves deep shadows & crisp upper-shoulder reflection bands
    const lum = isNeutralSource ? recLum : (0.74 * maxC + 0.26 * minC);
    const spec = isNeutralSource ? smoothstep(0.68, 0.96, recLum) : smoothstep(0.24, 0.74, minC);
    const sheen = smoothstep(0.48, 0.86, lum); // Silky metallic shoulder sheen

    let tr, tg, tb;
    if (shader.mode === "black") {
      const v = Math.pow(lum, 1.4) * 0.22 + spec * 0.56 + sheen * 0.08;
      tr = v * 238; tg = v * 242; tb = v * 252;
    } else if (shader.mode === "silver") {
      const v = Math.min(0.95, 0.09 + Math.pow(lum, 1.05) * 0.76 + spec * 0.22);
      tr = v * 242; tg = v * 246; tb = v * 254;
    } else {
      const [pr, pg, pb] = shader.rgb;
      const [hr, hg, hb] = shader.tintHi || [236, 236, 240];
      const depthCurve = Math.pow(lum, shader.depth || 1.16);

      // Base metallic coat: rich deep lower body + luminous midtone curve
      const scale = isNeutralSource ? (depthCurve * 1.62) : (depthCurve * 1.18 / Math.max(0.28, Math.max(pr, pg, pb) / 255));
      let baseR = Math.min(255, pr * scale);
      let baseG = Math.min(255, pg * scale);
      let baseB = Math.min(255, pb * scale);

      // Silky pearlescent metallic sheen along curved upper shoulders (like BMW Ametrin Metallic!)
      const sheenMix = isSatin ? sheen * 0.14 : sheen * 0.34;
      baseR = baseR * (1 - sheenMix) + hr * sheenMix;
      baseG = baseG * (1 - sheenMix) + hg * sheenMix;
      baseB = baseB * (1 - sheenMix) + hb * sheenMix;

      // Crisp glossy clearcoat white reflection on direct sky/light highlights
      const glareMix = isSatin ? spec * 0.18 : spec * 0.74;
      const glareVal = Math.min(255, (0.82 + maxC * 0.18) * 255);
      tr = baseR * (1 - glareMix) + glareVal * glareMix;
      tg = baseG * (1 - glareMix) + glareVal * glareMix;
      tb = baseB * (1 - glareMix) + glareVal * glareMix;

      // Keep luxury OEM chroma balanced & harmonious (zero loud crayon look)
      const gray = 0.2126 * tr + 0.7152 * tg + 0.0722 * tb;
      const sat = isSatin ? (shader.satFactor || 0.72) * 0.78 : (shader.satFactor || 0.72);
      tr = gray + (tr - gray) * sat;
      tg = gray + (tg - gray) * sat;
      tb = gray + (tb - gray) * sat;
    }

    if (isSatin) {
      tr = tr * 0.88 + 13; tg = tg * 0.88 + 13; tb = tb * 0.88 + 14;
    }

    const w = Math.max(0, Math.min(1, weight));
    dst[idx] = Math.round(Math.max(0, Math.min(255, r + (tr - r) * w)));
    dst[idx + 1] = Math.round(Math.max(0, Math.min(255, g + (tg - g) * w)));
    dst[idx + 2] = Math.round(Math.max(0, Math.min(255, b + (tb - b) * w)));
    dst[idx + 3] = a;
  }

  function renderPaintedCar(canvas, src, paint, paintConfig, finishMode = "gloss", maxWidth = 1200) {
    const cfg = paintConfig || { type: "red" };
    loadSourceImage(src, maxWidth).then(({ width, height, baseData }) => {
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext("2d");
      const shader = paint.shader;
      if (!shader || shader.mode === "original") {
        ctx.putImageData(baseData, 0, 0);
        return;
      }

      let polyAlpha = null;
      if (cfg.poly) {
        const key = `${src}@${width}x${height}` + JSON.stringify(cfg.poly) + JSON.stringify(cfg.excludePolys || []) + JSON.stringify(cfg.excludeEllipses || []);
        if (!polyMaskCache.has(key)) {
          polyMaskCache.set(key, buildBodyCutoutMask(width, height, cfg.poly, cfg.excludePolys, cfg.excludeEllipses));
        }
        polyAlpha = polyMaskCache.get(key);
      }

      const out = ctx.createImageData(width, height);
      const srcArr = baseData.data;
      const dstArr = out.data;
      const isSatin = finishMode === "satin";

      for (let idx = 0, px = 0; idx < srcArr.length; idx += 4, px++) {
        const r = srcArr[idx], g = srcArr[idx + 1], b = srcArr[idx + 2], a = srcArr[idx + 3];

        if (cfg.type === "red") {
          const yNorm = Math.floor(px / width) / height;
          if (cfg.maxY && yNorm > cfg.maxY) {
            dstArr[idx] = r; dstArr[idx + 1] = g; dstArr[idx + 2] = b; dstArr[idx + 3] = a;
            continue;
          }
          if (cfg.skipRect) {
            const xNorm = (px % width) / width;
            const [sx, sy, sw, sh] = cfg.skipRect;
            if (xNorm >= sx && xNorm <= sx + sw && yNorm >= sy && yNorm <= sy + sh) {
              dstArr[idx] = r; dstArr[idx + 1] = g; dstArr[idx + 2] = b; dstArr[idx + 3] = a;
              continue;
            }
          }
          const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
          const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
          if (maxC - minC >= 10 && r >= g + 3) {
            const [h, s] = rgbToHsl(r, g, b);
            // Wide feathered red + magenta/lavender reflection sweep (zero pink streaks!)
            let hueW = 0;
            if (h <= 32 || h >= 295) hueW = 1;
            else if (h > 32 && h < 50) hueW = 1 - smoothstep(32, 50, h);
            else if (h > 265 && h < 295) hueW = smoothstep(265, 295, h);

            if (hueW > 0.01 && s > 0.06) {
              const weight = hueW * smoothstep(0.06, 0.24, s);
              if (weight > 0.02) {
                blendHarmoniousPaint(dstArr, idx, r, g, b, a, weight, shader, isSatin, false);
                continue;
              }
            }
          }
        } else if (cfg.type === "blue") {
          const pAlpha = polyAlpha ? polyAlpha[idx] / 255 : 1;
          if (pAlpha > 0.04 && b >= r + 3) {
            const [h, s, l] = rgbToHsl(r, g, b);
            if (h >= 175 && h <= 248 && s >= 0.06 && l > 0.14 && l < 0.88) {
              const weight = pAlpha * smoothstep(175, 192, h) * (1 - smoothstep(232, 248, h)) * smoothstep(0.06, 0.15, s);
              if (weight > 0.02) {
                blendHarmoniousPaint(dstArr, idx, r, g, b, a, weight, shader, isSatin, true);
                continue;
              }
            }
          }
        } else if (cfg.type === "poly") {
          const pAlpha = polyAlpha ? polyAlpha[idx] / 255 : 0;
          if (pAlpha > 0.04) {
            const [, s, l] = rgbToHsl(r, g, b);
            if (l >= cfg.minL && l <= cfg.maxL && s <= cfg.maxS) {
              const lEdge = smoothstep(cfg.minL, cfg.minL + 0.09, l) * (1 - smoothstep(cfg.maxL - 0.07, cfg.maxL, l));
              const sEdge = 1 - smoothstep(cfg.maxS - 0.07, cfg.maxS, s);
              const weight = pAlpha * lEdge * sEdge * 0.88;
              if (weight > 0.02) {
                blendHarmoniousPaint(dstArr, idx, r, g, b, a, weight, shader, isSatin, true);
                continue;
              }
            }
          }
        }

        dstArr[idx] = r; dstArr[idx + 1] = g; dstArr[idx + 2] = b; dstArr[idx + 3] = a;
      }
      ctx.putImageData(out, 0, 0);
    });
  }

  // 4. PER-CAR DETAILED COMPONENT DISASSEMBLY INSPECTOR (WITH PRECISION CLOSE-UP ZOOM & PAN)
  let inspCarId = CARS[0].id;
  let inspMode = "real";
  let inspPaint = "original";
  let selectedGroupId = "engine";
  let zoomScale = 1; // 1.0 to 2.6
  let panX = 0, panY = 0;

  const inspCarStrip = document.getElementById("inspCarStrip");
  const cutawayViewport = document.getElementById("cutawayViewport");
  const cutawayStageInner = document.getElementById("cutawayStageInner");
  const cutawayCanvas = document.getElementById("cutawayCanvas");
  const hotspotLayer = document.getElementById("hotspotLayer");
  const partsChecklist = document.getElementById("partsChecklist");
  const inspectorSwatches = document.getElementById("inspectorSwatches");
  const toggleZoomBtn = document.getElementById("toggleZoomBtn");
  const zoomReadout = document.getElementById("zoomReadout");
  const zoomHint = document.getElementById("zoomHint");

  const GENERIC_COORDS = {
    exploded: { engine: { x: 33, y: 71 }, cockpit: { x: 52, y: 18 }, body: { x: 66, y: 31 }, chassis: { x: 54, y: 63 }, front: { x: 20, y: 78 }, brakes: { x: 48, y: 86 } },
    cutaway: { engine: { x: 31, y: 55 }, cockpit: { x: 48, y: 37 }, body: { x: 71, y: 24 }, chassis: { x: 58, y: 54 }, front: { x: 24, y: 67 }, brakes: { x: 44, y: 74 } }
  };

  function clampPan(tx, ty, scale) {
    const vw = cutawayViewport.clientWidth || 720;
    const vh = cutawayStageInner.clientHeight || cutawayViewport.clientHeight || 450;
    const minX = vw - vw * scale;
    const minY = vh - vh * scale;
    return [
      Math.min(0, Math.max(minX, tx)),
      Math.min(0, Math.max(minY, ty))
    ];
  }

  function applyZoomTransform() {
    const isZoomed = zoomScale > 1.02;
    if (!isZoomed) { zoomScale = 1; panX = 0; panY = 0; }
    else { [panX, panY] = clampPan(panX, panY, zoomScale); }

    cutawayStageInner.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoomScale.toFixed(3)})`;
    cutawayViewport.style.setProperty("--inv-zoom", (1 / zoomScale).toFixed(3));
    cutawayViewport.classList.toggle("can-pan", isZoomed);
    zoomReadout.textContent = `${Math.round(zoomScale * 100)}%`;
    toggleZoomBtn.classList.toggle("active", isZoomed);
    toggleZoomBtn.textContent = isZoomed ? t("zoomOut") : t("zoomIn");
    if (zoomHint) zoomHint.textContent = currentLang === "en" ? "Drag to pan · Scroll to zoom" : "Kéo chuột để di chuyển · Cuộn để thu phóng";
  }

  function focusZoomOnCoords(xPct, yPct, targetScale = 2.0) {
    zoomScale = Math.min(2.6, Math.max(1, targetScale));
    const vw = cutawayViewport.clientWidth || 720;
    const vh = cutawayStageInner.clientHeight || cutawayViewport.clientHeight || 450;
    const focusX = (xPct / 100) * vw;
    const focusY = (yPct / 100) * vh;
    panX = vw / 2 - focusX * zoomScale;
    panY = vh / 2 - focusY * zoomScale;
    applyZoomTransform();
  }

  function getActivePartCoords() {
    const car = CARS.find(c => c.id === inspCarId) || CARS[0];
    const coordsMap = inspMode === "real" ? car.pins : GENERIC_COORDS[inspMode];
    return coordsMap[selectedGroupId] || { x: 50, y: 50 };
  }

  inspCarStrip.innerHTML = CARS.map(c => `
    <button type="button" class="car-sel-chip ${c.id === inspCarId ? "active" : ""}" data-insp-car="${c.id}">
      ${getLogo(c.brand)} <span>${c.brand} ${c.name}</span>
    </button>`).join("");

  inspectorSwatches.innerHTML = Object.entries(PAINTS).map(([key, p]) => `
    <button type="button" class="mini-swatch-btn ${key === inspPaint ? "active" : ""}" data-insp-paint="${key}">
      <span class="mini-swatch-dot" style="background:${p.swatchBg};"></span>
      <span>${p.short}</span>
    </button>`).join("");

  function renderInspector(keepZoomFocus = false) {
    const car = CARS.find(c => c.id === inspCarId) || CARS[0];
    const paint = PAINTS[inspPaint];
    const group = PART_GROUPS.find(g => g.id === selectedGroupId) || PART_GROUPS[0];
    const partInfo = car.parts[group.id];
    const grpTitle = (I18N[currentLang].groups && I18N[currentLang].groups[group.id]) || group.title;

    const isLightBg = inspMode !== "real" || !!car.paintConfig.bgStudio;
    cutawayViewport.classList.toggle("is-light-studio", isLightBg);

    if (inspMode === "real") {
      renderPaintedCar(cutawayCanvas, car.img, paint, car.paintConfig, "gloss");
    } else {
      const targetSrc = inspMode === "exploded" ? "assets/car-exploded.jpg" : "assets/car-cutaway.jpg";
      renderPaintedCar(cutawayCanvas, targetSrc, paint, { type: "red" }, "gloss");
    }

    inspCarStrip.querySelectorAll("[data-insp-car]").forEach(b => b.classList.toggle("active", b.dataset.inspCar === inspCarId));
    document.querySelectorAll("[data-insp-mode]").forEach(b => b.classList.toggle("active", b.dataset.inspMode === inspMode));
    inspectorSwatches.querySelectorAll("[data-insp-paint]").forEach(b => b.classList.toggle("active", b.dataset.inspPaint === inspPaint));

    const coordsMap = inspMode === "real" ? car.pins : GENERIC_COORDS[inspMode];
    const activeCoords = coordsMap[group.id];

    if (keepZoomFocus && zoomScale > 1.02) {
      focusZoomOnCoords(activeCoords.x, activeCoords.y, zoomScale);
    } else {
      applyZoomTransform();
    }

    hotspotLayer.innerHTML = PART_GROUPS.map(g => {
      const pos = coordsMap[g.id];
      const lbl = (I18N[currentLang].groups && I18N[currentLang].groups[g.id]) || g.title;
      return `
        <button type="button" class="callout-pill ${g.id === selectedGroupId ? "active" : ""}"
                style="left:${pos.x}%;top:${pos.y}%;" data-select-part="${g.id}">
          <span class="callout-num">${g.code}</span>
          <span>${lbl}</span>
        </button>`;
    }).join("");

    document.getElementById("inspCarLogo").innerHTML = getLogo(car.brand);
    document.getElementById("inspCarName").textContent = `${car.brand} ${car.name} ${car.year}`;
    document.getElementById("inspCarPrice").textContent = `${fmtVND(car.priceVND)} · ${car.powertrain}`;

    document.getElementById("partCodeBadge").textContent = `${group.code} / 06 · OEM ${partInfo.oem}`;
    document.getElementById("partTitle").textContent = grpTitle;
    document.getElementById("partSchematicBox").innerHTML = PART_SCHEMATICS[group.id] || "";
    document.getElementById("partOemMeta").innerHTML = `
      <strong>${partInfo.oem}</strong>
      <span>${t("matLabel")}: ${partInfo.mat}</span>
      <span>${t("weightLabel")}: ${partInfo.weight}</span>`;
    document.getElementById("partStats").innerHTML = partInfo.specs.map((v, i) => `
      <div class="part-stat-box"><strong>${v}</strong><span>${t("specWord")} ${i + 1}</span></div>`).join("");
    document.getElementById("partDesc").textContent = partInfo.desc;
    document.getElementById("partSubList").innerHTML = partInfo.subs.map(s => `<div class="subpart-chip">${s}</div>`).join("");

    partsChecklist.innerHTML = PART_GROUPS.map(g => {
      const lbl = (I18N[currentLang].groups && I18N[currentLang].groups[g.id]) || g.title;
      return `
        <button type="button" class="part-item-btn ${g.id === selectedGroupId ? "active" : ""}" data-select-part="${g.id}">
          <span class="part-mini-tag">${g.code}</span>
          <span>${lbl}</span>
        </button>`;
    }).join("");
  }

  // Smooth zoom buttons, wheel zoom, and click-drag panning
  document.getElementById("zoomInBtn").addEventListener("click", () => {
    const c = getActivePartCoords();
    focusZoomOnCoords(c.x, c.y, Math.min(2.6, zoomScale + 0.35));
  });
  document.getElementById("zoomOutBtn").addEventListener("click", () => {
    const next = Math.max(1, zoomScale - 0.35);
    if (next <= 1.02) { zoomScale = 1; applyZoomTransform(); }
    else { const c = getActivePartCoords(); focusZoomOnCoords(c.x, c.y, next); }
  });
  toggleZoomBtn.addEventListener("click", () => {
    if (zoomScale > 1.02) { zoomScale = 1; applyZoomTransform(); }
    else { const c = getActivePartCoords(); focusZoomOnCoords(c.x, c.y, 2.0); }
  });

  cutawayViewport.addEventListener("wheel", (e) => {
    if (!e.ctrlKey && zoomScale <= 1.02 && e.deltaY > 0) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    const next = Math.min(2.6, Math.max(1, zoomScale + delta));
    if (next <= 1.02) { zoomScale = 1; applyZoomTransform(); }
    else { const c = getActivePartCoords(); focusZoomOnCoords(c.x, c.y, next); }
  }, { passive: false });

  let isDragging = false, dragStartX = 0, dragStartY = 0, panStartX = 0, panStartY = 0;
  cutawayViewport.addEventListener("pointerdown", (e) => {
    if (zoomScale <= 1.02 || e.target.closest(".callout-pill")) return;
    isDragging = true;
    dragStartX = e.clientX; dragStartY = e.clientY;
    panStartX = panX; panStartY = panY;
    cutawayViewport.classList.add("is-panning");
    cutawayViewport.setPointerCapture(e.pointerId);
  });
  cutawayViewport.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    panX = panStartX + (e.clientX - dragStartX);
    panY = panStartY + (e.clientY - dragStartY);
    applyZoomTransform();
  });
  cutawayViewport.addEventListener("pointerup", () => {
    isDragging = false;
    cutawayViewport.classList.remove("is-panning");
  });

  inspCarStrip.addEventListener("click", (e) => { const b = e.target.closest("[data-insp-car]"); if (b) { inspCarId = b.dataset.inspCar; zoomScale = 1; renderInspector(false); } });
  document.querySelectorAll("[data-insp-mode]").forEach(btn => btn.addEventListener("click", () => { inspMode = btn.dataset.inspMode; zoomScale = 1; renderInspector(false); }));
  inspectorSwatches.addEventListener("click", (e) => { const b = e.target.closest("[data-insp-paint]"); if (b) { inspPaint = b.dataset.inspPaint; renderInspector(true); } });
  hotspotLayer.addEventListener("click", (e) => { const b = e.target.closest("[data-select-part]"); if (b) { selectedGroupId = b.dataset.selectPart; renderInspector(true); } });
  partsChecklist.addEventListener("click", (e) => { const b = e.target.closest("[data-select-part]"); if (b) { selectedGroupId = b.dataset.selectPart; renderInspector(true); } });

  // 5. VW-STYLE CAR COLOR SHOWCASE GALLERY (MAIN STAGE + MINI CAR COLOR THUMBNAILS + DOTS + LIGHTBOX)
  let cfgCarId = CARS[0].id;
  let cfgPaint = "ametrin";
  let cfgFinish = "gloss";
  let cfgWheel = "aero20";
  let lastThumbCarKey = "";

  const cfgCarStrip = document.getElementById("cfgCarStrip");
  const swatchRow = document.getElementById("swatchRow");
  const vwDotsRow = document.getElementById("vwDotsRow");
  const wheelRow = document.getElementById("wheelRow");
  const paintCanvasWrap = document.getElementById("paintCanvasWrap");
  const paintCarCanvas = document.getElementById("paintCarCanvas");
  const paintKeys = Object.keys(PAINTS);

  cfgCarStrip.innerHTML = CARS.map(c => `
    <button type="button" class="car-sel-chip ${c.id === cfgCarId ? "active" : ""}" data-cfg-car="${c.id}">
      ${getLogo(c.brand)} <span>${c.brand} ${c.name}</span>
    </button>`).join("");

  // Build thumbnail gallery buttons & VW pagination dots
  swatchRow.innerHTML = paintKeys.map(key => {
    const p = PAINTS[key];
    return `
      <button type="button" class="vw-thumb-btn ${key === cfgPaint ? "active" : ""}" data-color="${key}" title="${p.name}">
        <canvas data-thumb-canvas="${key}"></canvas>
        <span class="vw-thumb-cap">${p.short}</span>
      </button>`;
  }).join("");

  vwDotsRow.innerHTML = paintKeys.map(key => `
    <button type="button" class="vw-dot ${key === cfgPaint ? "active" : ""}" data-color="${key}" aria-label="${PAINTS[key].name}"></button>`
  ).join("");

  function renderPaintLabels() {
    inspectorSwatches.querySelectorAll("[data-insp-paint]").forEach(btn => {
      const p = PAINTS[btn.dataset.inspPaint];
      const lbl = btn.querySelector("span:last-child");
      if (p && lbl) lbl.textContent = paintShortOf(p);
    });
    swatchRow.querySelectorAll("[data-color]").forEach(btn => {
      const p = PAINTS[btn.dataset.color];
      const cap = btn.querySelector(".vw-thumb-cap");
      if (p && cap) cap.textContent = paintShortOf(p);
    });
  }

  function renderWheelButtons() {
    wheelRow.innerHTML = WHEELS.map(w => `
      <button type="button" class="wheel-btn ${w.id === cfgWheel ? "active" : ""}" data-wheel="${w.id}">
        <strong>${wheelNameOf(w)}</strong>
        <span>${w.deltaVND ? `+${fmtVND(w.deltaVND)}` : t("wheelStd")}</span>
      </button>`).join("");
  }

  function getConfigTotalVND() {
    const car = CARS.find(c => c.id === cfgCarId) || CARS[0];
    const paint = PAINTS[cfgPaint];
    const wheel = WHEELS.find(w => w.id === cfgWheel);
    const satinExtra = (cfgFinish === "satin" && cfgPaint !== "original") ? 40000000 : 0;
    return car.priceVND + paint.deltaVND + wheel.deltaVND + satinExtra;
  }

  // Render mini car-photo thumbnails for all 8 colors of the active car (fast low-res 280px render!)
  function renderColorThumbnails(car) {
    const thumbKey = `${car.id}_${cfgFinish}`;
    if (lastThumbCarKey === thumbKey) return;
    lastThumbCarKey = thumbKey;
    swatchRow.querySelectorAll("[data-thumb-canvas]").forEach(c => {
      const pKey = c.dataset.thumbCanvas;
      renderPaintedCar(c, car.img, PAINTS[pKey], car.paintConfig, cfgFinish, 260);
    });
  }

  function renderConfig(animate = false) {
    const car = CARS.find(c => c.id === cfgCarId) || CARS[0];
    const paint = PAINTS[cfgPaint];
    const totalVND = getConfigTotalVND();

    cfgCarStrip.querySelectorAll("[data-cfg-car]").forEach(b => b.classList.toggle("active", b.dataset.cfgCar === cfgCarId));
    swatchRow.querySelectorAll("[data-color]").forEach(b => b.classList.toggle("active", b.dataset.color === cfgPaint));
    vwDotsRow.querySelectorAll("[data-color]").forEach(b => b.classList.toggle("active", b.dataset.color === cfgPaint));
    wheelRow.querySelectorAll("[data-wheel]").forEach(b => b.classList.toggle("active", b.dataset.wheel === cfgWheel));
    document.querySelectorAll("[data-finish]").forEach(b => b.classList.toggle("active", b.dataset.finish === cfgFinish));

    if (animate) {
      paintCanvasWrap.classList.add("is-switching");
      setTimeout(() => paintCanvasWrap.classList.remove("is-switching"), 220);
    }

    paintCanvasWrap.classList.toggle("is-light-studio", !!car.paintConfig.bgStudio);
    renderPaintedCar(paintCarCanvas, car.img, paint, car.paintConfig, cfgFinish);
    renderColorThumbnails(car);

    document.getElementById("cfgBrandLogo").innerHTML = getLogo(car.brand);
    document.getElementById("cfgBrandTitle").textContent = `${car.brand} ${car.name}`;
    document.getElementById("paintChip").style.background = paint.swatchBg;
    document.getElementById("paintName").textContent = `${paint.name}${cfgFinish === "satin" && cfgPaint !== "original" ? " · Satin" : ""}`;
    document.getElementById("paintCode").textContent = `${currentLang === "en" ? "Exterior Paint" : "Màu sơn"}: ${paintShortOf(paint)}`;
    document.getElementById("paintDelta").textContent = paint.deltaVND ? `+${fmtVND(paint.deltaVND)}` : t("factoryColor");
    document.getElementById("trimBadge").textContent = car.powertrain;
    document.getElementById("vwPriceBarTitle").textContent = `${currentLang === "en" ? "PRICE & SPEC SUMMARY" : "BẢNG GIÁ XE"} ${car.brand.toUpperCase()} ${car.name.toUpperCase()}`;
    document.getElementById("vwBaseLabel").textContent = `${car.name} ${car.year}`;
    document.getElementById("vwBasePrice").textContent = fmtVND(car.priceVND);
    document.getElementById("configPrice").innerHTML = `${Math.round(totalVND).toLocaleString("vi-VN")}<sup>VNĐ</sup>`;
    document.getElementById("specAccel").textContent = `${car.accel} s`;
    document.getElementById("specRange").textContent = car.range;
    document.getElementById("specPower").textContent = `${car.power} hp`;
  }

  cfgCarStrip.addEventListener("click", (e) => { const b = e.target.closest("[data-cfg-car]"); if (b) { cfgCarId = b.dataset.cfgCar; renderConfig(true); } });
  swatchRow.addEventListener("click", (e) => { const b = e.target.closest("[data-color]"); if (b) { cfgPaint = b.dataset.color; renderConfig(true); } });
  vwDotsRow.addEventListener("click", (e) => { const b = e.target.closest("[data-color]"); if (b) { cfgPaint = b.dataset.color; renderConfig(true); } });
  document.querySelectorAll("[data-finish]").forEach(btn => btn.addEventListener("click", () => { cfgFinish = btn.dataset.finish; renderConfig(true); }));
  wheelRow.addEventListener("click", (e) => { const b = e.target.closest("[data-wheel]"); if (b) { cfgWheel = b.dataset.wheel; renderConfig(false); } });
  document.getElementById("expandCarBtn").addEventListener("click", () => {
    const car = CARS.find(c => c.id === cfgCarId) || CARS[0];
    document.getElementById("lightboxTitle").textContent = `${car.brand} ${car.name} ${car.year}`;
    document.getElementById("lightboxSub").textContent = `${PAINTS[cfgPaint].name} · ${fmtVND(getConfigTotalVND())}`;
    document.getElementById("lightboxImg").src = paintCarCanvas.toDataURL("image/jpeg", 0.92);
    showModal(document.getElementById("lightboxModal"));
  });
  document.getElementById("bookConfigBtn").addEventListener("click", () => {
    const car = CARS.find(c => c.id === cfgCarId);
    openBooking(`${car.brand} ${car.name} · ${PAINTS[cfgPaint].name} · ${WHEELS.find(x => x.id === cfgWheel).name}`);
  });
  document.getElementById("sendToFinanceBtn").addEventListener("click", () => {
    const car = CARS.find(c => c.id === cfgCarId);
    finCustomPriceVND = getConfigTotalVND(); finCustomIsEV = car.cat === "ev";
    finCustomName = `${car.brand} ${car.name} (${PAINTS[cfgPaint].short})`;
    finCarSelect.value = "custom"; calcFinance();
    document.getElementById("finance").scrollIntoView({ behavior: "smooth" });
    showToast(`${fmtVND(finCustomPriceVND)}`);
  });

  // 6. FINANCE CALCULATOR
  const finCarSelect = document.getElementById("finCarSelect");
  const finCity = document.getElementById("finCity");
  const finDown = document.getElementById("finDown");
  const finTerm = document.getElementById("finTerm");
  const finRate = document.getElementById("finRate");
  let finCustomPriceVND = 8600000000, finCustomIsEV = true, finCustomName = "Studio Build";

  function calcFinance() {
    let priceVND = finCustomPriceVND, isEV = finCustomIsEV, label = finCustomName;
    if (finCarSelect.value !== "custom") {
      const car = CARS.find(c => c.id === finCarSelect.value) || CARS[0];
      priceVND = car.priceVND; isEV = car.cat === "ev"; label = `${car.brand} ${car.name}`;
    }
    const city = finCity.value;
    const taxRate = isEV ? 0 : (city === "hn" ? 0.12 : 0.1);
    const plateFeeVND = city === "other" ? 2000000 : 20000000;
    const onRoadVND = priceVND * (1 + taxRate) + plateFeeVND + 5000000;

    const downPct = parseInt(finDown.value, 10);
    const months = parseInt(finTerm.value, 10);
    const annualRate = parseFloat(finRate.value) / 100;
    const downVND = onRoadVND * (downPct / 100);
    const loanVND = onRoadVND - downVND;
    const r = annualRate / 12;
    const monthlyVND = loanVND * (r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);

    document.getElementById("finCarPriceLabel").textContent = `${fmtVND(priceVND)}${isEV ? " " + t("evExempt") : ""}`;
    document.getElementById("finDownLabel").textContent = `${downPct}%`;
    document.getElementById("finTermLabel").textContent = `${months} ${t("monthsUnit")}`;
    document.getElementById("finRateLabel").textContent = `${(annualRate * 100).toFixed(1)}%${t("perYear")}`;
    document.getElementById("finOnRoad").textContent = fmtVND(onRoadVND);
    document.getElementById("finDownAmt").textContent = fmtVND(downVND);
    document.getElementById("finLoanAmt").textContent = fmtVND(loanVND);
    document.getElementById("finMonthly").textContent = `${fmtVND(Math.round(monthlyVND / 1000) * 1000)} ${t("perMonth")}`;
    document.getElementById("finConsultBtn").dataset.carLabel = `${label} (${fmtVND(onRoadVND)})`;
  }
  [finCarSelect, finCity, finDown, finTerm, finRate].forEach(el => el.addEventListener("input", calcFinance));
  document.getElementById("finConsultBtn").addEventListener("click", (e) => openBooking(e.currentTarget.dataset.carLabel));

  // 7. COMPARE & MODALS
  function renderCompareBar() {
    if (!compareList.length) {
      compareBar.classList.remove("show");
      compareChips.innerHTML = "";
      return;
    }
    compareBar.classList.add("show");
    compareChips.innerHTML = compareList.map(id => {
      const c = CARS.find(x => x.id === id);
      return `<span class="compare-chip">${c.brand} ${c.name} <button type="button" data-remove-cmp="${id}" aria-label="Remove">✕</button></span>`;
    }).join("");
  }

  document.getElementById("openCompareBtn").addEventListener("click", () => {
    if (compareList.length < 2) { showToast(currentLang === "en" ? "Select at least 2 cars to compare." : "Chọn ít nhất 2 mẫu xe để so sánh."); return; }
    const items = compareList.map(id => CARS.find(c => c.id === id));
    const parseNum = (str) => parseInt(String(str).replace(/\D/g, ""), 10) || 0;
    const minPrice = Math.min(...items.map(c => c.priceVND));
    const maxPower = Math.max(...items.map(c => c.power));
    const maxTorque = Math.max(...items.map(c => parseNum(c.torque)));
    const minAccel = Math.min(...items.map(c => c.accel));
    const maxTop = Math.max(...items.map(c => c.topSpeed));

    const headCols = items.map(c => `<td style="font-family:'Space Grotesk',sans-serif;font-weight:700;color:var(--heading);">${getLogo(c.brand)}<br>${c.brand} ${c.name}</td>`).join("");
    const rows = [
      [currentLang === "en" ? "List Price" : "Giá niêm yết", items.map(c => `<td class="${c.priceVND === minPrice ? "best-val" : ""}">${fmtVND(c.priceVND)}</td>`).join("")],
      [t("powerShort"), items.map(c => `<td class="${c.power === maxPower ? "best-val" : ""}">${c.power} hp</td>`).join("")],
      [currentLang === "en" ? "Torque" : "Mô-men xoắn", items.map(c => `<td class="${parseNum(c.torque) === maxTorque ? "best-val" : ""}">${c.torque}</td>`).join("")],
      ["0–100 km/h", items.map(c => `<td class="${c.accel === minAccel ? "best-val" : ""}">${c.accel} s</td>`).join("")],
      [t("topPrefix"), items.map(c => `<td class="${c.topSpeed === maxTop ? "best-val" : ""}">${c.topSpeed} km/h</td>`).join("")],
      ["Powertrain", items.map(c => `<td>${c.powertrain}</td>`).join("")]
    ];
    document.getElementById("compareTableWrap").innerHTML = `<table class="compare-table"><thead><tr><th>${t("specWord")}</th>${headCols}</tr></thead><tbody>${rows.map(([l, cols]) => `<tr><th>${l}</th>${cols}</tr>`).join("")}</tbody></table>`;
    showModal(document.getElementById("compareModal"));
  });

  document.getElementById("clearCompareBtn").addEventListener("click", () => { compareList = []; renderCompareBar(); renderCars(); });

  const bookingModal = document.getElementById("bookingModal");
  const detailModal = document.getElementById("detailModal");
  const bookingForm = document.getElementById("bookingForm");
  const modalStatus = document.getElementById("modalStatus");
  const guestCar = document.getElementById("guestCar");
  const dateInput = document.getElementById("guestDate");
  dateInput.min = new Date().toISOString().split("T")[0];

  function showModal(el) { el.classList.add("open"); el.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
  function hideModal(el) { el.classList.remove("open"); el.setAttribute("aria-hidden", "true"); if (!document.querySelector(".modal-backdrop.open")) document.body.style.overflow = ""; }

  function openBooking(carLabel) {
    const car = CARS.find(c => c.id === cfgCarId) || CARS[0];
    const label = carLabel || `${car.brand} ${car.name} · ${PAINTS[cfgPaint].name}`;
    guestCar.value = label;
    document.getElementById("modalConfigSummary").textContent = label;
    bookingForm.style.display = "flex"; modalStatus.classList.remove("show");
    showModal(bookingModal);
    setTimeout(() => document.getElementById("guestName").focus(), 100);
  }

  function openDetail(id) {
    const car = CARS.find(c => c.id === id);
    if (!car) return;
    document.getElementById("detailTitle").innerHTML = `<span class="brand-badge-inline">${getLogo(car.brand)} ${car.brand} ${car.name}</span>`;
    document.getElementById("detailSubtitle").textContent = `${car.catLabel} · ${car.year} · ${fmtVND(car.priceVND)}`;
    const img = document.getElementById("detailImg");
    img.src = car.img; img.onerror = () => { img.src = FALLBACK_IMG; };
    document.getElementById("detailDesc").textContent = car.desc;
    document.getElementById("detailSpecs").innerHTML = `
      <div class="mini-spec"><strong>${car.power} hp</strong><span>${t("powerShort")}</span></div>
      <div class="mini-spec"><strong>${car.torque}</strong><span>Torque</span></div>
      <div class="mini-spec"><strong>${car.accel} s</strong><span>0–100 km/h</span></div>
      <div class="mini-spec"><strong>${car.topSpeed} km/h</strong><span>${t("topPrefix")}</span></div>
      <div class="mini-spec"><strong>${car.range}</strong><span>${t("rangeShort")}</span></div>
      <div class="mini-spec"><strong>${car.warranty}</strong><span>Warranty</span></div>`;
    document.getElementById("detailTags").innerHTML = car.highlights.map(h => `<span class="tag-chip">✓ ${h}</span>`).join("");
    document.getElementById("detailBookBtn").onclick = () => { hideModal(detailModal); openBooking(`${car.brand} ${car.name} ${car.year}`); };
    document.getElementById("detailFinanceBtn").onclick = () => { hideModal(detailModal); finCarSelect.value = car.id; calcFinance(); document.getElementById("finance").scrollIntoView({ behavior: "smooth" }); };
    showModal(detailModal);
  }

  document.addEventListener("click", (e) => {
    const inspectBtn = e.target.closest("[data-inspect-car]");
    if (inspectBtn) { inspCarId = inspectBtn.dataset.inspectCar; inspMode = "real"; zoomScale = 1; renderInspector(false); document.getElementById("exploded").scrollIntoView({ behavior: "smooth" }); return; }
    const paintBtn = e.target.closest("[data-paint-car]");
    if (paintBtn) { cfgCarId = paintBtn.dataset.paintCar; renderConfig(); document.getElementById("configurator").scrollIntoView({ behavior: "smooth" }); return; }
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      const id = favBtn.dataset.fav;
      const car = CARS.find(c => c.id === id);
      if (favorites.includes(id)) { favorites = favorites.filter(x => x !== id); showToast(currentLang === "en" ? `Removed ${car.name}` : `Đã bỏ ${car.name}`); }
      else { favorites.push(id); showToast(currentLang === "en" ? `Saved ${car.name}` : `Đã lưu ${car.name}`); }
      saveFavorites(); renderCars(); return;
    }
    const cmpBtn = e.target.closest("[data-cmp]");
    if (cmpBtn) {
      const id = cmpBtn.dataset.cmp;
      if (compareList.includes(id)) compareList = compareList.filter(x => x !== id);
      else { if (compareList.length >= 3) { showToast(currentLang === "en" ? "Maximum 3 models." : "Tối đa 3 mẫu xe."); return; } compareList.push(id); }
      renderCompareBar(); renderCars(); return;
    }
    const remCmp = e.target.closest("[data-remove-cmp]");
    if (remCmp) { compareList = compareList.filter(x => x !== remCmp.dataset.removeCmp); renderCompareBar(); renderCars(); return; }
    const bookBtn = e.target.closest("[data-open-booking]");
    if (bookBtn) { openBooking(bookBtn.dataset.openBooking); return; }
    const detailBtn = e.target.closest("[data-detail]");
    if (detailBtn) { openDetail(detailBtn.dataset.detail); return; }
    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) { hideModal(document.getElementById(closeBtn.dataset.closeModal)); return; }
    if (e.target.classList.contains("modal-backdrop")) hideModal(e.target);
  });

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".modal-backdrop.open").forEach(hideModal); });

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("guestName").value.trim();
    const car = guestCar.value.trim();
    const date = dateInput.value;
    const slot = document.getElementById("guestSlot").value;
    const code = "APX-" + Math.floor(100000 + Math.random() * 900000);
    document.getElementById("statusDetail").innerHTML = currentLang === "en"
      ? `Code <strong>${code}</strong><br>Thank you <strong>${name}</strong>! Your test drive for <strong>${car}</strong> on <strong>${date} (${slot})</strong> is confirmed.`
      : `Mã hẹn <strong>${code}</strong><br>Cảm ơn <strong>${name}</strong>! Lịch lái thử <strong>${car}</strong> vào <strong>${slot}, ngày ${date}</strong> đã được ghi nhận.`;
    bookingForm.style.display = "none"; modalStatus.classList.add("show"); bookingForm.reset();
    showToast(`${code}`);
  });

  // Mobile Menu, Sticky Navbar & Back-to-Top
  const navbar = document.getElementById("navbar");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const backToTop = document.getElementById("backToTop");
  document.getElementById("menuToggle").addEventListener("click", () => mobileDrawer.classList.toggle("open"));
  mobileDrawer.addEventListener("click", (e) => { if (e.target.tagName === "A") mobileDrawer.classList.remove("open"); });
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 30);
    backToTop.classList.toggle("show", window.scrollY > 420);
  }, { passive: true });

  // Initial Boot
  saveFavorites();
  applyTheme(localStorage.getItem("apex_theme") || "light");
  applyLanguage(currentLang, false);
})();
