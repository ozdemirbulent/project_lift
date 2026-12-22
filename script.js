/* 27 İstanbul Asansör — site betiği (2026 bakım sürümü) */
(function () {
  "use strict";

  /* ── Yardımcılar ─────────────────────────────────────────────*/
  const byId = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scrollBehavior = () => (reduceMotion.matches ? "auto" : "smooth");

  // Sayfa kaydırmasını kilitleyen kaynaklar (loader, modal, mobil menü)
  // birbirinin kilidini yanlışlıkla açmasın diye ayrı ayrı takip edilir.
  const scrollLocks = new Set();
  function setScrollLock(key, locked) {
    if (locked) scrollLocks.add(key);
    else scrollLocks.delete(key);
    document.body.style.overflow = scrollLocks.size ? "hidden" : "";
  }

  const footerYear = byId("footerYear");
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  /* ── 0. PRELOADER ───────────────────────────────────────────*/
  (function initPreloader() {
    const loader = byId("loader");
    if (!loader) return;

    const MIN_TIME = 1500; // logo en az bu kadar (ms) görünsün
    const MAX_TIME = 6000; // yavaş internette bile en fazla bu kadar beklesin
    let closed = false;

    setScrollLock("loader", true);

    function removeLoader() {
      loader.remove();
    }

    function hideLoader() {
      if (closed) return;
      closed = true;
      loader.classList.add("is-hidden");
      loader.setAttribute("aria-hidden", "true");
      setScrollLock("loader", false);
      // transitionend gelmezse bile DOM'da kalıp tıklamayı engellemesin
      setTimeout(removeLoader, 900);
    }

    function onLoaded() {
      // performance.now() = sayfanın açılışından beri geçen süre
      const wait = Math.max(0, MIN_TIME - performance.now());
      setTimeout(hideLoader, wait);
    }

    if (document.readyState === "complete") onLoaded();
    else window.addEventListener("load", onLoaded);

    setTimeout(hideLoader, MAX_TIME); // güvenlik: kaynak takılırsa loader sonsuza kadar kalmasın

    loader.addEventListener("transitionend", (e) => {
      if (e.propertyName === "opacity") removeLoader();
    });
  })();

  /* ── 1. ÇEREZ TERCİHİ ───────────────────────────────────────*/
  const LS_KEY = "cookie_consent_v1";

  function saveConsent(val) {
    try {
      localStorage.setItem(LS_KEY, val);
    } catch (e) {
      /* özel gezinti vb. durumlarda sessizce geç */
    }
  }
  function getConsent() {
    try {
      return localStorage.getItem(LS_KEY);
    } catch (e) {
      return null;
    }
  }

  const cookieBox = byId("cookieBox");
  const cookieAcceptBtn = byId("cookieAcceptBtn");
  const cookieRejectBtn = byId("cookieRejectBtn");
  const cookieSideBtn = byId("cookieSideBtn");
  const readPolicyBtn = byId("readPolicyBtn");
  const readKvkkBtn = byId("readKvkkBtn");

  function showBox() {
    if (cookieBox) cookieBox.classList.add("show");
  }
  function hideBox() {
    if (cookieBox) cookieBox.classList.remove("show");
  }

  // Karar verilmemişse sadece çerez bildirimi gösterilir; KVKK metni isteğe bağlı açılır.
  if (!getConsent()) {
    setTimeout(showBox, 800);
  }

  if (cookieAcceptBtn) {
    cookieAcceptBtn.addEventListener("click", () => {
      saveConsent("accepted");
      hideBox();
    });
  }
  if (cookieRejectBtn) {
    cookieRejectBtn.addEventListener("click", () => {
      saveConsent("rejected");
      hideBox();
    });
  }

  /* ── 2. MODALLAR (KVKK / ÇEREZ POLİTİKASI) ──────────────────*/
  let lastFocused = null;

  function openModal(id) {
    const m = byId(id);
    if (!m) return;

    closeMobileMenu();

    lastFocused = document.activeElement;
    m.classList.add("open");
    m.setAttribute("aria-hidden", "false");
    setScrollLock("modal", true);

    const box = m.querySelector(".modal-box");
    if (box) {
      box.setAttribute("tabindex", "-1");
      box.focus({ preventScroll: true });
    }
  }

  function closeModal(id) {
    const m = byId(id);
    if (!m || !m.classList.contains("open")) return;

    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");

    if (!document.querySelector(".modal-overlay.open")) {
      setScrollLock("modal", false);
    }
    if (lastFocused && document.contains(lastFocused)) {
      lastFocused.focus({ preventScroll: true });
    }
    lastFocused = null;
  }

  if (cookieSideBtn) {
    cookieSideBtn.addEventListener("click", () => {
      hideBox();
      openModal("cookiePolicyModal");
    });
  }
  if (readPolicyBtn) {
    readPolicyBtn.addEventListener("click", () =>
      openModal("cookiePolicyModal"),
    );
  }
  if (readKvkkBtn) {
    readKvkkBtn.addEventListener("click", () => openModal("kvkkModal"));
  }

  const cookiePolicyAccept = byId("cookiePolicyAccept");
  const cookiePolicyReject = byId("cookiePolicyReject");
  const closeCookiePolicy = byId("closeCookiePolicy");

  if (cookiePolicyAccept) {
    cookiePolicyAccept.addEventListener("click", () => {
      saveConsent("accepted");
      hideBox();
      closeModal("cookiePolicyModal");
    });
  }
  if (cookiePolicyReject) {
    cookiePolicyReject.addEventListener("click", () => {
      saveConsent("rejected");
      hideBox();
      closeModal("cookiePolicyModal");
    });
  }
  if (closeCookiePolicy) {
    closeCookiePolicy.addEventListener("click", () =>
      closeModal("cookiePolicyModal"),
    );
  }

  const footerKvkk = byId("footerKvkk");
  const footerCookiePolicy = byId("footerCookiePolicy");
  const closeKvkk = byId("closeKvkk");
  const closeKvkkBtn = byId("closeKvkkBtn");

  if (footerKvkk)
    footerKvkk.addEventListener("click", () => openModal("kvkkModal"));
  if (footerCookiePolicy) {
    footerCookiePolicy.addEventListener("click", () =>
      openModal("cookiePolicyModal"),
    );
  }
  if (closeKvkk)
    closeKvkk.addEventListener("click", () => closeModal("kvkkModal"));
  if (closeKvkkBtn)
    closeKvkkBtn.addEventListener("click", () => closeModal("kvkkModal"));

  // Dışarı tıklayınca kapat
  ["kvkkModal", "cookiePolicyModal"].forEach((id) => {
    const el = byId(id);
    if (el) {
      el.addEventListener("click", (e) => {
        if (e.target === el) closeModal(id);
      });
    }
  });

  // ESC ile kapat + modal açıkken Tab tuşu modalın içinde kalsın
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMobileMenu();
      document
        .querySelectorAll(".modal-overlay.open")
        .forEach((m) => closeModal(m.id));
      return;
    }

    if (e.key !== "Tab") return;
    const openModalEl = document.querySelector(".modal-overlay.open");
    if (!openModalEl) return;

    const focusables = Array.from(
      openModalEl.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.getClientRects().length > 0);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    const box = openModalEl.querySelector(".modal-box");

    if (e.shiftKey && (active === first || active === box)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ── 3. KAYDIRMA: NAVBAR + YUKARI ÇIK DÜĞMESİ ───────────────*/
  const navbar = byId("navbar");
  const scrollTopBtn = byId("scrollTopBtn");
  let scrollTicking = false;

  function updateOnScroll() {
    scrollTicking = false;
    const y = window.scrollY;

    if (navbar) navbar.classList.toggle("scrolled", y > 60);

    if (scrollTopBtn) {
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight -
          document.documentElement.clientHeight,
      );
      const percent = Math.min(100, (y / docHeight) * 100);
      scrollTopBtn.style.setProperty("--scroll-value", `${percent}%`);
      scrollTopBtn.classList.toggle("show", y > 300);
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(updateOnScroll);
    },
    { passive: true },
  );
  updateOnScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
    });
  }

  /* ── 4. HERO SLIDER ─────────────────────────────────────────*/
  const slideImages = [
    "./images/hero-1.webp",
    "./images/hero-2.webp",
    "./images/hero-3.webp",
    "./images/elevator.jpg",
    "./images/resim.jpg",
  ];

  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  let currentSlide = 0;
  let slideTimer = null;

  function loadSlideImage(slide, src) {
    if (!slide || !src) return;
    const img = new Image();
    img.onload = () => {
      // Sadece görseli ver; boyut/konum CSS'ten yönetilir (mobilde ayarlanabilsin diye)
      slide.style.backgroundImage = `url('${src}')`;
      // Mobilde görselin TAMAMI gösterilsin diye CSS değişkeni de veriyoruz
      slide.style.setProperty("--slide-img", `url('${src}')`);
    };
    img.onerror = () => {
      slide.style.background = "linear-gradient(135deg, #111 0%, #1a1a1a 100%)";
    };
    img.src = src;
  }

  // İlk görsel hemen, diğerleri sayfa yüklendikten sonra (ilk açılış hızlansın)
  loadSlideImage(slides[0], slideImages[0]);
  function loadRemainingSlides() {
    slides.forEach((slide, i) => {
      if (i > 0) loadSlideImage(slide, slideImages[i]);
    });
  }
  if (document.readyState === "complete") loadRemainingSlides();
  else window.addEventListener("load", loadRemainingSlides, { once: true });

  function goSlide(n) {
    if (!slides.length) return;
    slides[currentSlide].classList.remove("active");
    if (dots[currentSlide]) {
      dots[currentSlide].classList.remove("active");
      dots[currentSlide].removeAttribute("aria-current");
    }
    currentSlide = (n + slides.length) % slides.length;
    slides[currentSlide].classList.add("active");
    if (dots[currentSlide]) {
      dots[currentSlide].classList.add("active");
      dots[currentSlide].setAttribute("aria-current", "true");
    }
  }

  function stopAutoplay() {
    clearInterval(slideTimer);
    slideTimer = null;
  }
  function startAutoplay() {
    stopAutoplay();
    if (slides.length < 2 || reduceMotion.matches || document.hidden) return;
    slideTimer = setInterval(() => goSlide(currentSlide + 1), 5000);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      goSlide(i);
      startAutoplay(); // tıklamadan sonra süre baştan başlasın
    });
  });

  // Sekme arka plandayken veya "hareketi azalt" açıkken kendiliğinden dönmesin
  document.addEventListener("visibilitychange", startAutoplay);
  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", startAutoplay);
  }
  startAutoplay();

  /* ── 5. MOBİL MENÜ ──────────────────────────────────────────*/
  const navToggle = byId("navToggle");
  const navLinks = byId("navLinks");
  const navClose = byId("navClose");

  function closeMobileMenu() {
    if (!navLinks || !navToggle || !navLinks.classList.contains("open")) return;
    navLinks.classList.remove("open");
    if (navbar) navbar.classList.remove("menu-open");
    navToggle.textContent = "☰";
    navToggle.setAttribute("aria-expanded", "false");
    setScrollLock("menu", false);
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      if (window.innerWidth > 900) return;
      const isOpen = navLinks.classList.toggle("open");
      if (navbar) navbar.classList.toggle("menu-open", isOpen);
      navToggle.textContent = isOpen ? "✕" : "☰";
      navToggle.setAttribute("aria-expanded", String(isOpen));
      setScrollLock("menu", isOpen);
      if (isOpen && navClose) navClose.focus({ preventScroll: true });
    });

    if (navClose) {
      navClose.addEventListener("click", () => {
        closeMobileMenu();
        navToggle.focus({ preventScroll: true });
      });
    }

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeMobileMenu();
    });
  }

  /* ── 6. YUMUŞAK KAYDIRMA (sayfa içi bağlantılar) ────────────*/
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    if (a.classList.contains("skip-link")) return; // tarayıcı odağı da taşısın
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href.length < 2) return;
      const target = byId(decodeURIComponent(href.slice(1)));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: scrollBehavior() });
    });
  });

  /* ── 7. KAYDIRMA İLE BELİRME ────────────────────────────────*/
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("visible");
          observer.unobserve(el);
          // Giriş animasyonu bitince hover efektleri normale dönsün (CSS'te .revealed)
          setTimeout(() => el.classList.add("revealed"), 1200);
        });
      },
      { threshold: 0.1 },
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible", "revealed"));
  }

  /* ── 8. SAYAÇ ANİMASYONU ────────────────────────────────────*/
  const counters = Array.from(document.querySelectorAll("[data-target]"));

  function counterFinalText(el) {
    const target = parseInt(el.dataset.target, 10);
    return target === 24 ? "7/24" : target + "+";
  }

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    if (target === 24) {
      el.textContent = "7/24";
      return;
    }
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(Math.max(0, now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(ease * target) + "+";
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const statsBar = document.querySelector(".stats-bar");
  if (statsBar && "IntersectionObserver" in window && !reduceMotion.matches) {
    // HTML'de gerçek değerler yazılı (JS yoksa da doğru görünür); animasyon 0'dan başlasın
    counters.forEach((el) => {
      el.textContent = parseInt(el.dataset.target, 10) === 24 ? "7/24" : "0+";
    });
    let counterStarted = false;
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        if (entries[0].isIntersecting && !counterStarted) {
          counterStarted = true;
          counters.forEach(animateCounter);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    statsObserver.observe(statsBar);
  } else {
    counters.forEach((el) => {
      el.textContent = counterFinalText(el);
    });
  }

  /* ── 8b. KART PARLTISI (altın ışık imleci izler) ─────────────*/
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener(
      "pointermove",
      (e) => {
        const card = e.target.closest
          ? e.target.closest(".service-card, .ref-card, .gallery-item")
          : null;
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      },
      { passive: true },
    );
  }

  /* ── 8c. GALERİ + FOTOĞRAF BÜYÜTME ───────────────────────────*/
  (function initGallery() {
    const dialog = byId("lightbox");
    const items = Array.from(document.querySelectorAll(".gallery-item"));
    if (!dialog || !items.length || typeof dialog.showModal !== "function")
      return;

    const imgEl = byId("lightboxImg");
    const capEl = byId("lightboxCaption");
    let index = 0;

    function show(i) {
      index = (i + items.length) % items.length;
      const item = items[index];
      const thumb = item.querySelector("img");
      const caption = item.querySelector(".gallery-caption");
      imgEl.src = thumb.currentSrc || thumb.src;
      imgEl.alt = thumb.alt;
      capEl.textContent = caption ? caption.textContent : "";
    }

    items.forEach((item, i) => {
      item.addEventListener("click", () => {
        show(i);
        dialog.showModal();
        setScrollLock("lightbox", true);
      });
    });

    dialog.addEventListener("close", () => setScrollLock("lightbox", false));
    dialog
      .querySelector(".lightbox-close")
      .addEventListener("click", () => dialog.close());
    dialog
      .querySelector(".lightbox-prev")
      .addEventListener("click", () => show(index - 1));
    dialog
      .querySelector(".lightbox-next")
      .addEventListener("click", () => show(index + 1));

    // Fotoğrafın dışındaki karanlık alana tıklayınca kapat
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });

    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(index - 1);
      else if (e.key === "ArrowRight") show(index + 1);
    });

    // Telefonda parmakla kaydırarak geçiş
    let touchX = null;
    dialog.addEventListener(
      "touchstart",
      (e) => {
        touchX = e.changedTouches[0].clientX;
      },
      { passive: true },
    );
    dialog.addEventListener(
      "touchend",
      (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      },
      { passive: true },
    );
  })();

  /* ── 9. İLETİŞİM FORMU (WHATSAPP ENTEGRASYONU) ──────────────*/
  const WHATSAPP_NUMBER = "905352681166";

  const contactForm = byId("contactForm");
  const warningMessage = contactForm
    ? contactForm.querySelector(".warning")
    : null;
  const fields = {
    ad: byId("f-ad"),
    tel: byId("f-tel"),
    hizmet: byId("f-hizmet"),
    mesaj: byId("f-mesaj"),
    consent: byId("f-consent"),
  };

  // 10 haneli yerel numara: başındaki 0 ve +90/90 otomatik atılır, 5XX XXX XX XX biçimi verilir
  function formatPhone(raw) {
    let d = raw.replace(/\D/g, "");
    if (d.startsWith("90")) d = d.slice(2);
    if (d.startsWith("0")) d = d.slice(1);
    d = d.slice(0, 10);

    let out = d.substring(0, 3);
    if (d.length > 3) out += " " + d.substring(3, 6);
    if (d.length > 6) out += " " + d.substring(6, 8);
    if (d.length > 8) out += " " + d.substring(8, 10);
    return out;
  }

  function setInvalid(el, invalid) {
    if (!el) return;
    if (invalid) el.setAttribute("aria-invalid", "true");
    else el.removeAttribute("aria-invalid");
  }

  Object.values(fields).forEach((el) => {
    if (!el) return;
    const clear = () => setInvalid(el, false);
    el.addEventListener("input", clear);
    el.addEventListener("change", clear);
  });

  if (fields.ad) {
    fields.ad.addEventListener("input", (e) => {
      e.target.value = e.target.value.replace(/[0-9]/g, "");
    });
  }

  if (fields.tel) {
    fields.tel.addEventListener("input", (e) => {
      e.target.value = formatPhone(e.target.value);
    });
  }

  let formMessageTimer = null;

  function clearFormMessage() {
    if (!warningMessage) return;
    clearTimeout(formMessageTimer);
    formMessageTimer = null;
    warningMessage.hidden = true;
    warningMessage.textContent = "";
    warningMessage.removeAttribute("data-type");
  }

  function setFormMessage(message, type, autoHideMs) {
    if (!warningMessage) return;
    clearTimeout(formMessageTimer);
    formMessageTimer = null;

    if (!message) {
      clearFormMessage();
      return;
    }

    warningMessage.textContent = message;
    warningMessage.hidden = false;
    if (type) warningMessage.dataset.type = type;
    else warningMessage.removeAttribute("data-type");

    let ms = autoHideMs;
    if (ms === undefined) {
      ms = type === "error" || type === "success" ? 4500 : 0;
    }
    if (ms > 0) {
      formMessageTimer = setTimeout(clearFormMessage, ms);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;

    const adSoyad = fields.ad.value.trim();
    const telefon = fields.tel.value.trim();
    const digits = telefon.replace(/\D/g, "");
    const hizmet = fields.hizmet.value;
    const mesaj = fields.mesaj.value.trim();
    const consent = fields.consent.checked;

    Object.values(fields).forEach((el) => setInvalid(el, false));

    let invalid = null;
    let message = "";

    const missing = [];
    if (!adSoyad) missing.push(fields.ad);
    if (!digits) missing.push(fields.tel);
    if (!hizmet) missing.push(fields.hizmet);
    if (!mesaj) missing.push(fields.mesaj);

    if (missing.length) {
      invalid = missing;
      message = "Lütfen tüm zorunlu alanları doldurunuz.";
    } else if (digits.length < 10) {
      invalid = [fields.tel];
      message = "Telefon numarası en az 10 haneli olmalı.";
    } else if (!consent) {
      invalid = [fields.consent];
      message = "Devam etmek için KVKK onay kutusunu işaretleyin.";
    }

    if (invalid) {
      invalid.forEach((el) => setInvalid(el, true));
      setFormMessage(message, "error");
      invalid[0].focus();
      return;
    }

    const text = [
      "🔔 *27 İstanbul Asansör - Yeni Teklif Talebi*",
      "",
      `👤 *Ad Soyad:* ${adSoyad}`,
      `📞 *Telefon:* ${telefon}`,
      `🔧 *Hizmet:* ${hizmet}`,
      `💬 *Mesaj:* ${mesaj}`,
    ].join("\n");

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

    clearFormMessage();
    const waWindow = window.open(waUrl, "_blank");
    if (waWindow) {
      try {
        waWindow.opener = null;
      } catch (err) {
        /* yoksay */
      }
    } else {
      // Açılır pencere engellendiyse (uygulama içi tarayıcılar vb.) aynı sekmede aç
      window.location.href = waUrl;
      return;
    }

    form.reset();
    setFormMessage(
      "WhatsApp açılıyor. Talebinizin bize ulaşması için mesajı WhatsApp üzerinden göndermeyi unutmayın. Fiyat ve şartlar ayrı değerlendirme ile netleşir.",
      "success",
      7000,
    );
  }

  if (contactForm) {
    contactForm.addEventListener("submit", handleSubmit);
  }
})();
