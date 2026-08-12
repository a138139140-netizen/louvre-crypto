/* =====================================================================
   COINVERA EXCHANGE — Interactions
   ===================================================================== */
(function () {
  "use strict";
  const CFG = window.SITE_CONFIG || {};
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const IS_EN  = (document.documentElement.lang || "fr").toLowerCase().startsWith("en");
  const LOCALE = IS_EN ? "en-US" : "fr-FR";
  const fmt = (n, d = 2) =>
    Number(n).toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- Injecter les valeurs de config dans le DOM ----------- */
  function hydrate() {
    $$("[data-cfg]").forEach((el) => {
      const key = el.getAttribute("data-cfg");
      const val = key.split(".").reduce((o, k) => (o ? o[k] : undefined), CFG);
      if (val !== undefined && val !== "") {
        if (el.tagName === "A" && el.dataset.cfgHref) el.setAttribute("href", el.dataset.cfgHref + val);
        else el.textContent = val;
      }
    });
    $$("[data-cfg-mail]").forEach((el) => {
      const key = el.getAttribute("data-cfg-mail");
      const val = key.split(".").reduce((o, k) => (o ? o[k] : undefined), CFG);
      if (val) { el.textContent = val; el.setAttribute("href", "mailto:" + val); }
    });
    const y = $("#year"); if (y) y.textContent = "2025"; // date fixe pour build reproductible
  }

  /* --------------------------- Navigation -------------------------- */
  function nav() {
    const bar = $(".nav");
    if (bar) window.addEventListener("scroll", () =>
      bar.classList.toggle("scrolled", window.scrollY > 20), { passive: true });
    const burger = $(".burger"), links = $(".nav-links");
    if (burger && links) {
      burger.addEventListener("click", () => links.classList.toggle("open"));
      $$("a", links).forEach((a) => a.addEventListener("click", () => links.classList.remove("open")));
    }
  }

  /* ----------------------- Reveal on scroll ------------------------ */
  function reveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window) || !els.length) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
  }

  /* ------- Hero : Pyramide du Louvre animée (canvas interactif) ----- */
  function heroCanvas() {
    const cv = $("#hero-canvas");
    if (!cv) return;
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const ctx = cv.getContext("2d");
    let w, h, dpr, t = 0, dust = [];
    const mouse = { x: 0.5, y: 0.5 };
    const lerp = (a, b, f) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(70, Math.floor((w * h) / 20000));
      dust = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vy: -(Math.random() * 0.35 + 0.12), vx: (Math.random() - 0.5) * 0.2,
        r: Math.random() * 1.6 + 0.5, a: Math.random() * 0.5 + 0.2
      }));
    }

    // Dessine la trame de verre : rangées horizontales + arêtes convergentes
    function pyramidLines(A, BL, BR, N, shimY) {
      for (let i = 1; i <= N; i++) {
        const f = i / N, L = lerp(A, BL, f), R = lerp(A, BR, f);
        const glow = Math.max(0, 1 - Math.abs(L.y - shimY) / 46);
        ctx.strokeStyle = glow > 0.05
          ? `rgba(246,231,176,${0.18 + glow * 0.55})`
          : "rgba(201,162,75,0.16)";
        ctx.lineWidth = glow > 0.05 ? 1.4 : 1;
        ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.lineTo(R.x, R.y); ctx.stroke();
      }
      for (let j = 1; j < N; j++) {
        const B = lerp(BL, BR, j / N);
        ctx.strokeStyle = "rgba(201,162,75,0.14)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(B.x, B.y); ctx.lineTo(A.x, A.y); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(232,207,143,0.75)"; ctx.lineWidth = 1.6; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(BR.x, BR.y);
      ctx.lineTo(BL.x, BL.y); ctx.closePath(); ctx.stroke();
    }

    function draw() {
      t += 1;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.66 + (mouse.x - 0.5) * 34;
      const topY = h * 0.20 - (mouse.y - 0.5) * 16;
      const baseY = h * 0.86;
      const halfW = Math.min(w * 0.30, (baseY - topY) * 0.8);
      const A = { x: cx, y: topY }, BL = { x: cx - halfW, y: baseY }, BR = { x: cx + halfW, y: baseY };
      const N = 9;
      const shimY = topY + (baseY - topY) * (Math.sin(t * 0.011) * 0.5 + 0.5);

      // Halo de lumière chaude
      const gy = A.y + (baseY - topY) * 0.3;
      const g = ctx.createRadialGradient(A.x, gy, 0, A.x, gy, halfW * 1.7);
      g.addColorStop(0, "rgba(232,207,143,0.16)");
      g.addColorStop(1, "rgba(232,207,143,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

      // Reflet dans le bassin (pyramide inversée, discrète)
      ctx.save(); ctx.globalAlpha = 0.10;
      pyramidLines({ x: cx, y: baseY + (baseY - topY) * 0.55 }, BL, BR, N, -999);
      ctx.restore();

      // La pyramide
      pyramidLines(A, BL, BR, N, shimY);

      // Poussière dorée flottante
      for (const p of dust) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
        ctx.globalAlpha = p.a * (0.6 + Math.sin((t + p.x) * 0.05) * 0.4);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
        ctx.fillStyle = "#f2dd97"; ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize);
    cv.addEventListener("mousemove", (e) => {
      const r = cv.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = (e.clientY - r.top) / r.height;
    });
    cv.addEventListener("mouseleave", () => { mouse.x = 0.5; mouse.y = 0.5; });
    resize(); draw();
  }

  /* ---------------------------- Ticker ----------------------------- */
  function ticker() {
    const track = $(".ticker-track");
    if (!track || !CFG.coins) return;
    const seed = CFG.coins.map((c) => {
      const chg = (typeof c.chg === "number")
        ? c.chg                                              // variation réelle (24h)
        : parseFloat((Math.sin(c.eur % 7) * 4).toFixed(2)); // pseudo-variation avant chargement
      return { ...c, chg };
    });
    const html = seed.map((c) =>
      `<span class="ticker-item"><span class="coin-dot" style="background:${c.color}">${c.icon}</span>
       <span class="sym">${c.sym}</span> ${fmt(c.eur, c.eur > 100 ? 0 : 2)} €
       <span class="chg ${c.chg >= 0 ? "up" : "down"}">${c.chg >= 0 ? "▲" : "▼"} ${Math.abs(c.chg)}%</span></span>`
    ).join("");
    track.innerHTML = html + html; // doublé pour la boucle
  }

  /* ----------------- Barème dégressif : util partagé --------------- */
  function feeForEur(eur) {
    const tiers = CFG.feeTiers || [];
    const t = tiers.find((t) => eur >= t.min && eur <= t.max) || tiers[0] || { pct: CFG.baseFeePct || 5.5 };
    return t.pct;
  }
  window.COINVERA_feeForEur = feeForEur;

  /* ----------------- Widget d'échange (hero + page) ---------------- */
  function swap() {
    const root = $("[data-swap]");
    if (!root || !CFG.coins) return;
    const coins = CFG.coins;
    const price = (sym) => (coins.find((c) => c.sym === sym) || {}).eur || 0;

    const state = { mode: "buy", eurAmount: 500, crypto: "BTC" };

    const eurInput = $("[data-eur]", root);
    const cryInput = $("[data-cry]", root);
    const crySelect = $("[data-cryselect]", root);
    const dot = $("[data-crydot]", root);
    const sumFee = $("[data-sum-fee]", root);
    const sumRate = $("[data-sum-rate]", root);
    const sumNet = $("[data-sum-net]", root);
    const sumRecv = $("[data-sum-recv]", root);
    const feePct = $("[data-feepct]", root);
    const tabs = $$("[data-tab]", root);

    // remplir le select
    crySelect.innerHTML = coins.map((c) => `<option value="${c.sym}">${c.sym} · ${c.name}</option>`).join("");

    function setDot() {
      const c = coins.find((x) => x.sym === state.crypto);
      dot.style.background = c.color; dot.textContent = c.icon;
    }

    function recompute(from) {
      const c = coins.find((x) => x.sym === state.crypto);
      const p = price(state.crypto);
      let eur = state.eurAmount;
      if (from === "cry") {
        const cryAmt = parseFloat(cryInput.value) || 0;
        eur = cryAmt * p;
        state.eurAmount = eur;
      } else {
        eur = parseFloat(eurInput.value) || 0;
        state.eurAmount = eur;
      }
      const pct = feeForEur(eur);
      const fee = eur * pct / 100;
      // achat : frais prélevés sur le montant -> net converti ; vente : frais sur le produit
      const net = state.mode === "buy" ? eur - fee : eur;
      const cryAmt = p ? net / p : 0;

      if (from !== "cry") cryInput.value = cryAmt ? cryAmt.toFixed(c.decimals) : "";
      if (from === "cry") eurInput.value = eur ? eur.toFixed(2) : "";

      if (feePct)  feePct.textContent  = pct + " %";
      if (sumFee)  sumFee.textContent  = fmt(fee) + " €";
      if (sumRate) sumRate.textContent = "1 " + state.crypto + " ≈ " + fmt(p, p > 100 ? 0 : 2) + " €";
      if (sumNet)  sumNet.textContent  = fmt(net) + " €";
      if (sumRecv) sumRecv.textContent = state.mode === "buy"
        ? (cryAmt ? cryAmt.toFixed(c.decimals) + " " + state.crypto : "—")
        : fmt(net - (net * pct / 100)) + " €";

      // libellés selon le sens (localisés)
      const recvLabel = $("[data-recv-label]", root);
      if (recvLabel) recvLabel.textContent = IS_EN
        ? (state.mode === "buy" ? "You receive (estimated)" : "You receive (net)")
        : (state.mode === "buy" ? "Vous recevez (estimé)" : "Vous recevez (net)");
    }

    eurInput.addEventListener("input", () => recompute("eur"));
    cryInput.addEventListener("input", () => recompute("cry"));
    crySelect.addEventListener("change", () => { state.crypto = crySelect.value; setDot(); recompute("eur"); });

    tabs.forEach((t) => t.addEventListener("click", () => {
      tabs.forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      state.mode = t.getAttribute("data-tab");
      recompute("eur");
    }));

    const switchBtn = $("[data-switch]", root);
    if (switchBtn) switchBtn.addEventListener("click", () => {
      const active = $("[data-tab].active", root);
      const other = tabs.find((t) => t !== active);
      if (other) other.click();
    });

    eurInput.value = state.eurAmount;
    setDot(); recompute("eur");
  }

  /* ----------------- Remplir la grille des paliers ----------------- */
  function fillTiers() {
    const wrap = $("[data-tiers]");
    if (!wrap || !CFG.feeTiers) return;
    const min = Math.min(...CFG.feeTiers.map((t) => t.pct));
    wrap.innerHTML = CFG.feeTiers.map((t) => {
      const range = t.max === Infinity
        ? `≥ ${fmt(t.min, 0)} €`
        : `${fmt(t.min, 0)} – ${fmt(t.max + 0.01, 0)} €`;
      const label = IS_EN ? (t.labelEn || t.label) : t.label;
      return `<div class="card tier ${t.pct === min ? "best" : ""}">
        <div class="range">${label}</div>
        <div class="pct grad-text">${t.pct} %</div>
        <div class="range">${range}</div>
      </div>`;
    }).join("");
  }

  /* --------------- Sélecteur de pays EEE (contact) ----------------- */
  function euSelect() {
    const sel = $("[data-eea]");
    if (!sel || !CFG.eeaCountries) return;
    sel.innerHTML = `<option value="" disabled selected>Sélectionnez votre pays (EEE)</option>` +
      CFG.eeaCountries.map((c) => `<option>${c}</option>`).join("");
  }

  /* ------------------------ Contact form --------------------------- */
  function contactForm() {
    const form = $("#contact-form");
    if (!form) return;

    // Arrivée depuis un bouton « Inscription » -> présélectionne le sujet + met en avant l'encart
    if (location.hash === "#inscription") {
      const sub = $("#sub");
      if (sub) {
        const opt = Array.prototype.find.call(sub.options, (o) => /inscription|registration/i.test(o.textContent));
        if (opt) sub.value = opt.value;
      }
      const banner = $("#reg-notice");
      if (banner) {
        banner.classList.add("pulse");
        banner.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const ok = $("#contact-ok");
      const done = () => { form.style.display = "none"; if (ok) ok.style.display = "block"; };
      const endpoint = CFG.formEndpoint;
      const btn = form.querySelector("[type=submit]");

      if (endpoint && "fetch" in window) {
        const data = {};
        new FormData(form).forEach((v, k) => { data[k] = v; });
        data._subject = "Louvre Crypto — " + (data.subject || "Nouveau message");
        if (btn) { btn.disabled = true; btn.textContent = IS_EN ? "Sending…" : "Envoi…"; }
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(data)
        }).then((r) => r.json()).then(done).catch(done);
      } else {
        done(); // pas d'endpoint : simple accusé de réception
      }
    });
  }

  /* --------------------------- Cookies ----------------------------- */
  function cookies() {
    const bar = $("#cookie");
    if (!bar) return;
    let consent = null;
    try { consent = localStorage.getItem("cv_consent"); } catch (e) {}
    if (!consent) { bar.style.display = "block"; requestAnimationFrame(() => bar.classList.add("show")); }
    const close = (val) => { try { localStorage.setItem("cv_consent", val); } catch (e) {} bar.classList.remove("show"); setTimeout(() => bar.style.display = "none", 400); };
    $("[data-cookie-accept]", bar)?.addEventListener("click", () => close("all"));
    $("[data-cookie-reject]", bar)?.addEventListener("click", () => close("essential"));
  }

  /* -------------------- Taux réels (CoinGecko) --------------------- */
  /*  Récupère les prix EUR en temps réel et met à jour le ticker + le
      widget. Repli silencieux sur les taux indicatifs de config.js.    */
  function livePrices() {
    if (!CFG.coins || !("fetch" in window)) return;
    const ids = { BTC: "bitcoin", ETH: "ethereum", XRP: "ripple", USDT: "tether" };
    const wanted = CFG.coins.map((c) => ids[c.sym]).filter(Boolean).join(",");
    if (!wanted) return;
    const url = "https://api.coingecko.com/api/v3/simple/price?ids=" +
      wanted + "&vs_currencies=eur&include_24hr_change=true";

    fetch(url, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        let updated = false;
        CFG.coins.forEach((c) => {
          const d = data[ids[c.sym]];
          if (d && typeof d.eur === "number") {
            c.eur = d.eur;
            if (typeof d.eur_24h_change === "number") c.chg = +d.eur_24h_change.toFixed(2);
            updated = true;
          }
        });
        if (!updated) return;
        ticker();                                                   // reconstruit le ruban
        document.querySelectorAll("[data-eur]").forEach((el) =>     // recalcule le widget
          el.dispatchEvent(new Event("input", { bubbles: true })));
        document.querySelectorAll("[data-live-status]").forEach((el) => {
          el.textContent = IS_EN
            ? "Live rates · updated just now. The firm rate is confirmed when you place your order."
            : "Taux en temps réel · mis à jour à l'instant. Le taux ferme est confirmé au moment de l'ordre.";
        });
      })
      .catch(() => { /* repli : on garde les taux indicatifs */ });
  }

  /* ----------- Inscription : uniquement via le formulaire ---------- */
  /*  Les CTA « Se connecter / Commencer / Créer un compte » (et EN)
      renvoient vers le formulaire de contact avec l'ancre #inscription. */
  function registrationGate() {
    const labels = [
      "se connecter", "commencer", "créer un compte", "s'inscrire", "inscription",
      "sign in", "get started", "create an account", "register", "sign up"
    ];
    document.querySelectorAll("a.btn").forEach((a) => {
      const t = (a.textContent || "").trim().toLowerCase();
      if (labels.indexOf(t) !== -1) a.setAttribute("href", "contact.html#inscription");
    });
  }

  /* ----------------------------- Init ------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    hydrate(); nav(); reveal(); heroCanvas(); ticker();
    swap(); fillTiers(); euSelect(); contactForm(); cookies();
    registrationGate(); livePrices();
  });
})();
