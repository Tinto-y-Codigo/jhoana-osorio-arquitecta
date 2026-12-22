(function () {
  "use strict";
  /* Jhoana Osorio · Arquitecta — main.js
     Script clásico (IIFE). El contenido vive en el HTML; aquí solo se enriquece. */

  const data = window.__BRAND__ || {};
  const $  = (sel, scope) => (scope || document).querySelector(sel);
  const $$ = (sel, scope) => Array.from((scope || document).querySelectorAll(sel));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n) => String(n).padStart(2, "0");
  const escHTML = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* ---------- Entrada (20 s): monograma, fotos de la galería y el arco que se cierra sobre el inicio ---------- */
  const INTRO = { photos: 2400, each: 1500, arch: 17400, end: 20000 };
  const INTRO_SHOTS = [   // [proyecto, foto, encuadre en pantallas verticales]
    ["kaneli", 0, "50% 50%"], ["inity", 0, "62% 50%"], ["gabo-pr", 3, "45% 50%"], ["estetica", 0, "55% 50%"],
    ["natro", 0, "60% 50%"], ["beret", 0, "72% 50%"], ["gabo-envigado", 0, "50% 50%"], ["hogar", 0, "20% 50%"],
    ["kaneli", 3, "32% 50%"], ["gabo-pr", 0, "50% 50%"],
  ];
  const heroArch = { hold: null, release: null };   // lo llena initHero

  function initSplash() {
    const splash = $("[data-splash]");
    if (!splash) return;
    if (document.documentElement.classList.contains("no-splash")) { splash.remove(); return; }

    const stage = $("[data-intro-stage]", splash);
    const cap = $("[data-intro-cap]", splash);
    const skip = $("[data-intro-skip]", splash);
    const behind = $$("body > main, body > footer, body > .nav, body > .skip-link");
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(() => safe(fn, "intro"), ms));
    let done = false;

    const slides = INTRO_SHOTS.map(([slug, n, pos]) => {
      const p = (data.projects || {})[slug];
      const img = p && p.images[n];
      if (!img) return null;
      const el = document.createElement("div");
      el.className = "intro-slide";
      el.style.setProperty("--pos", pos);
      el.innerHTML = '<img alt="" decoding="sync" sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" srcset="' +
        escHTML(img.src) + "-800.webp 800w, " + escHTML(img.src) + "-1600.webp " + img.w + 'w">';
      stage.appendChild(el);
      const s = { el, p, ready: false };
      $("img", el).decode().then(() => { s.ready = true; }, () => {});   // decodificada antes de mostrarse: sin fotogramas negros
      return s;
    }).filter(Boolean);

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      splash.classList.add("is-out");
      behind.forEach((el) => { el.inert = false; });
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      if (heroArch.release) heroArch.release();
      setTimeout(() => splash.remove(), 1000);
    };
    const onKey = (e) => { if (e.key === "Escape") finish(); };

    splash.classList.add("is-playing");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, behavior: "auto" });
    document.documentElement.style.overflow = "hidden";
    behind.forEach((el) => { el.inert = true; });
    document.addEventListener("keydown", onKey);
    skip.addEventListener("click", finish);

    slides.forEach((s, i) => at(INTRO.photos + i * INTRO.each, () => {
      if (!s.ready) return;   // conexión lenta: se queda la foto anterior
      s.el.style.zIndex = i + 1;
      s.el.classList.add("is-on");
      splash.classList.add("is-photos");
      at(300, () => {   // el nombre cambia cuando la foto ya cubre la anterior
        $("strong", cap).textContent = s.p.name;
        $("span", cap).textContent = s.p.type + " · " + s.p.year;
      });
    }));
    at(INTRO.arch - 200, () => { if (heroArch.hold) heroArch.hold(); });
    at(INTRO.arch, () => {
      splash.classList.add("is-out");
      if (heroArch.release) heroArch.release(INTRO.end - INTRO.arch);
    });
    at(INTRO.end, finish);
  }

  /* ---------- Nav: sólida al bajar + menú móvil ---------- */
  function initNav() {
    const nav = $("[data-nav]");
    const toggle = $("[data-menu-toggle]");
    const menu = $("[data-menu]");
    if (!nav) return;

    const onScroll = () => nav.classList.toggle("is-solid", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!toggle || !menu) return;
    const label = $(".nav-toggle-label", toggle);
    const setOpen = (open) => {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-menu-open", open);
      document.documentElement.style.overflow = open ? "hidden" : "";
      if (label) label.textContent = open ? "Cerrar" : "Menú";
    };
    toggle.addEventListener("click", () => setOpen(menu.hidden));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setOpen(false); });
    matchMedia("(min-width: 960px)").addEventListener("change", (m) => { if (m.matches) setOpen(false); });
  }

  /* ---------- Hero: el arco se abre hasta llenar la pantalla ---------- */
  function initHero() {
    const hero = $("[data-hero]");
    if (!hero) return;
    hero.classList.add("is-armed");

    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    let target = 0, current = 0, raf = 0, held = false;

    // La entrada termina con la foto a pantalla completa y el arco cerrándose hasta su sitio
    heroArch.hold = () => { held = true; hero.style.setProperty("--p", "1"); };
    heroArch.release = (ms) => {
      if (!held) return;
      if (!ms) { held = false; current = 0; hero.style.setProperty("--p", "0"); measure(); return; }
      const t0 = performance.now();
      const close = (now) => {
        if (!held) return;
        const t = clamp((now - t0) / ms, 0, 1);
        hero.style.setProperty("--p", (1 - ease(clamp((t - 0.2) / 0.8, 0, 1))).toFixed(4));
        if (t < 1) requestAnimationFrame(close);
        else { held = false; measure(); }
      };
      requestAnimationFrame(close);
    };

    const tick = () => {
      if (held) { raf = 0; return; }
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.0004) current = target;
      hero.style.setProperty("--p", ease(current).toFixed(4));
      raf = current !== target ? requestAnimationFrame(tick) : 0;
    };
    const measure = () => {
      const rect = hero.getBoundingClientRect();
      const distance = Math.max(1, hero.offsetHeight - window.innerHeight);
      target = clamp(-rect.top / (distance * 0.8), 0, 1);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
  }

  /* ---------- Reveals (umbral bajo + red de seguridad a los 6 s) ---------- */
  function initReveals() {
    const items = $$("[data-reveal]");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-revealed"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
      visible.forEach((e, i) => {
        e.target.style.setProperty("--d", Math.min(i * 0.08, 0.4) + "s");
        e.target.classList.add("is-revealed");
        io.unobserve(e.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => io.observe(el));

    setTimeout(() => {
      $$("[data-reveal]:not(.is-revealed)").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-revealed");
      });
    }, 6000);
  }

  /* ---------- Cursor: un anillo de latón que se vuelve «Ver» sobre las imágenes ---------- */
  function initCursor() {
    const cursor = $("[data-cursor]");
    if (!cursor || !fineHover) return;
    const ring = $(".cursor-ring", cursor);
    let x = 0, y = 0, rx = 0, ry = 0, ready = false, raf = 0;

    const loop = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener("mousemove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!ready) {
        ready = true; rx = x; ry = y;
        cursor.classList.add("is-ready");
      }
      cursor.classList.remove("is-hidden");
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });

    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest("[data-cursor-view]");
      if (t && !t.contains(e.relatedTarget)) cursor.classList.add("is-view");
    });
    document.addEventListener("mouseout", (e) => {
      const t = e.target.closest("[data-cursor-view]");
      if (t && !t.contains(e.relatedTarget)) cursor.classList.remove("is-view");
      if (!e.relatedTarget) cursor.classList.add("is-hidden");
    });
  }

  /* ---------- Galería de proyecto con cortina ---------- */
  function initLightbox() {
    const dialog = $("[data-lightbox]");
    const curtain = $("[data-curtain]");
    const projects = data.projects || {};
    if (!dialog || typeof dialog.showModal !== "function") return;

    const track = $("[data-lb-track]", dialog);
    const thumbs = $("[data-lb-thumbs]", dialog);
    const elNum = $("[data-lb-num]", dialog);
    const elName = $("[data-lb-name]", dialog);
    const elType = $("[data-lb-type]", dialog);
    const elCurrent = $("[data-lb-current]", dialog);
    const elTotal = $("[data-lb-total]", dialog);
    const btnPrev = $("[data-lb-prev]", dialog);
    const btnNext = $("[data-lb-next]", dialog);
    const cursor = $("[data-cursor]");

    let slug = null, index = 0, total = 0, busy = false;

    const srcset = (img) => img.src + "-800.webp 800w, " + img.src + "-1600.webp " + img.w + "w";

    function build(key) {
      const p = projects[key];
      if (!p) return false;
      if (slug === key && track.children.length > 0) return true;   // idempotente
      slug = key;
      total = p.images.length;
      elNum.textContent = p.num;
      elName.textContent = p.name;
      elType.textContent = p.type + " · " + p.year;
      elTotal.textContent = pad(total);
      track.innerHTML = p.images.map((img, i) =>
        '<figure class="lb-slide" role="group" aria-roledescription="imagen" aria-label="' + (i + 1) + " de " + total + '">' +
          '<img src="' + escHTML(img.src) + '-1600.webp" srcset="' + escHTML(srcset(img)) + '" sizes="92vw"' +
          ' width="' + img.w + '" height="' + img.h + '" alt="' + escHTML(img.alt) + '" decoding="async" loading="lazy">' +
          (img.title ? '<figcaption class="lb-cap">' + escHTML(img.title) + "</figcaption>" : "") +
        "</figure>").join("");
      thumbs.innerHTML = p.images.map((img, i) =>
        '<button class="lb-thumb" type="button" data-lb-go="' + i + '" aria-label="Ir a la imagen ' + (i + 1) + '">' +
          '<img src="' + escHTML(img.src) + '-240.webp" alt="" decoding="async">' +
        "</button>").join("");
      return true;
    }

    function eagerAround(i) {
      $$(".lb-slide img", track).forEach((img, k) => { if (Math.abs(k - i) <= 1) img.loading = "eager"; });
    }

    function sync(i) {
      index = clamp(i, 0, total - 1);
      elCurrent.textContent = pad(index + 1);
      btnPrev.disabled = index === 0;
      btnNext.disabled = index === total - 1;
      $$(".lb-thumb", thumbs).forEach((t, k) => t.setAttribute("aria-current", String(k === index)));
      const active = thumbs.children[index];
      if (active) {
        const left = active.offsetLeft - (thumbs.clientWidth - active.offsetWidth) / 2;
        thumbs.scrollTo({ left: left, behavior: reduced ? "auto" : "smooth" });
      }
      eagerAround(index);
    }

    function go(i, instant) {
      const k = clamp(i, 0, total - 1);
      track.scrollTo({ left: k * track.clientWidth, behavior: instant || reduced ? "auto" : "smooth" });
      sync(k);
    }

    function open(key, start) {
      if (busy || !build(key)) return;
      busy = true;
      const show = () => {
        dialog.showModal();
        document.documentElement.style.overflow = "hidden";
        go(start || 0, true);
        track.focus({ preventScroll: true });
        if (curtain) curtain.classList.remove("is-in");
        if (cursor) cursor.classList.add("is-hidden");
        busy = false;
      };
      if (curtain && !reduced) {
        curtain.classList.remove("is-out", "is-cover");
        void curtain.offsetWidth;
        curtain.classList.add("is-in");
        setTimeout(show, 560);
      } else {
        show();
      }
    }

    function close() {
      if (!dialog.open) return;
      if (curtain && !reduced) {
        curtain.classList.add("is-cover");
        dialog.close();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          curtain.classList.remove("is-cover");
          curtain.classList.add("is-out");
          setTimeout(() => curtain.classList.remove("is-out"), 750);
        }));
      } else {
        dialog.close();
      }
    }

    dialog.addEventListener("close", () => { document.documentElement.style.overflow = ""; });
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
    $("[data-lb-close]", dialog).addEventListener("click", close);
    btnPrev.addEventListener("click", () => go(index - 1));
    btnNext.addEventListener("click", () => go(index + 1));
    thumbs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-lb-go]");
      if (b) go(Number(b.dataset.lbGo));
    });
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    });

    let scrollTimer = 0;
    track.addEventListener("scroll", () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
        if (i !== index) sync(i);
      }, 60);
    }, { passive: true });
    window.addEventListener("resize", () => { if (dialog.open) go(index, true); });

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open]");
      if (!trigger || !projects[trigger.dataset.open]) return;
      e.preventDefault();
      open(trigger.dataset.open, Number(trigger.dataset.index || 0));
    });
  }

  /* ---------- Contacto: muestra los canales que estén configurados ---------- */
  function initContact() {
    const c = data.contact || {};
    const links = {
      whatsapp: c.whatsapp ? { href: "https://wa.me/" + String(c.whatsapp).replace(/\D/g, ""), text: c.whatsapp } : null,
      email: c.email ? { href: "mailto:" + c.email, text: c.email } : null,
      instagram: c.instagram ? { href: "https://instagram.com/" + String(c.instagram).replace(/^@/, ""), text: "@" + String(c.instagram).replace(/^@/, "") } : null,
    };
    $$("[data-channel]").forEach((a) => {
      const info = links[a.dataset.channel];
      const li = a.closest("li");
      if (!info || !li || a.getAttribute("href")) return;   // el HTML manda si ya está escrito
      a.href = info.href;
      if (a.dataset.channel !== "email") { a.target = "_blank"; a.rel = "noopener"; }
      $("strong", a).textContent = info.text;
      li.hidden = false;
    });
  }

  /* ---------- Portafolio: cada sala es un muro que se recorre con el scroll ---------- */
  function initGallery() {
    const salas = $$("[data-sala]");
    if (!salas.length) return;
    document.documentElement.classList.add("has-gallery");

    const hud = $("[data-hud]");
    const hudNum = $("[data-hud-num]");
    const hudName = $("[data-hud-name]");
    const hudCount = $("[data-hud-count]");
    const hudBar = $("[data-hud-bar]");
    const smooth = (t) => t * t * (3 - 2 * t);
    const SPEED = 1.25;   // el muro avanza un poco más rápido que el dedo/la rueda

    const rooms = salas.map((sala, i) => ({
      sala, i,
      track: $(".sala-track", sala),
      mark: $(".sala-mark", sala),
      arts: $$(".art", sala),
      centers: [], dist: 0, top: 0, run: 0, x: 0,
    }));
    let raf = 0, current = -1;

    function measure() {
      const vw = window.innerWidth, vh = window.innerHeight;
      rooms.forEach((r) => {
        r.dist = Math.max(0, r.track.scrollWidth - vw);
        r.run = r.dist / SPEED;
        r.sala.style.height = Math.round(r.run + vh) + "px";
        r.centers = r.arts.map((a) => a.offsetLeft + a.offsetWidth / 2);
      });
      rooms.forEach((r) => { r.top = r.sala.getBoundingClientRect().top + window.scrollY; });
      request();
    }

    function frame() {
      raf = 0;
      const y = window.scrollY, vw = window.innerWidth, vh = window.innerHeight;
      let moving = false, active = -1, activeP = 0;
      rooms.forEach((r) => {
        const p = r.run ? clamp((y - r.top) / r.run, 0, 1) : 0;
        const target = p * r.dist;
        if (!r.loaded && y + vh * 2 > r.top && y < r.top + r.run + vh * 2) {
          r.loaded = true;   // las obras viajan en horizontal: se cargan antes de entrar a la sala
          $$("img", r.track).forEach((img) => { img.loading = "eager"; });
        }
        if (y + vh > r.top && y < r.top + r.run + vh) {
          r.x += (target - r.x) * 0.18;
          if (Math.abs(target - r.x) < 0.4) r.x = target; else moving = true;
          r.track.style.transform = "translate3d(" + (-r.x).toFixed(1) + "px,0,0)";
          if (r.mark) r.mark.style.transform = "translate3d(" + (-r.x * 0.22).toFixed(1) + "px,-50%,0)";
          r.arts.forEach((a, k) => {
            const d = (r.centers[k] - r.x - vw / 2) / (vw * 0.6);
            a.style.setProperty("--f", smooth(Math.max(0, 1 - Math.abs(d))).toFixed(3));
            a.style.setProperty("--s", clamp(d, -1, 1).toFixed(3));
          });
          if (y >= r.top - vh * 0.5 && y < r.top + r.run + vh * 0.4) { active = r.i; activeP = p; }
        } else {
          r.x = target;
        }
      });
      if (hud) {
        hud.classList.toggle("is-on", active > -1);
        if (active > -1) {
          if (active !== current) {
            current = active;
            hudNum.textContent = salas[active].dataset.num;
            hudName.textContent = salas[active].dataset.name;
            hudCount.textContent = pad(active + 1);
          }
          hudBar.style.transform = "scaleX(" + activeP.toFixed(3) + ")";
        }
      }
      if (moving) raf = requestAnimationFrame(frame);
    }
    function request() { if (!raf) raf = requestAnimationFrame(frame); }

    measure();
    window.addEventListener("scroll", request, { passive: true });
    let rt = 0;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(measure, 120); });
    window.addEventListener("load", () => {
      measure();
      // con las salas ya medidas, un enlace #sala-x debe caer en su lugar
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: "auto" });
    });

    // Obras: inclinación suave y una linterna que sigue el cursor
    if (!fineHover) return;
    $$(".art-frame").forEach((frameEl) => {
      const win = $(".art-window", frameEl);
      frameEl.addEventListener("mousemove", (e) => {
        const b = frameEl.getBoundingClientRect();
        const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
        frameEl.style.setProperty("--ry", ((px - 0.5) * 6).toFixed(2) + "deg");
        frameEl.style.setProperty("--rx", ((0.5 - py) * 5).toFixed(2) + "deg");
        win.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        win.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        win.style.setProperty("--hl", "1");
      });
      frameEl.addEventListener("mouseout", (e) => {
        if (frameEl.contains(e.relatedTarget)) return;
        frameEl.style.setProperty("--ry", "0deg");
        frameEl.style.setProperty("--rx", "0deg");
        win.style.setProperty("--hl", "0");
      });
    });
  }

  /* ---------- Formulario: arma el mensaje y lo abre en WhatsApp o correo ---------- */
  function initContactForm() {
    const form = $("[data-contact-form]");
    if (!form) return;
    const c = data.contact || {};
    const phone = String(c.whatsapp || "+57 310 525 2177").replace(/\D/g, "");
    const email = c.email || "arquitectajhoana@gmail.com";
    const err = $("[data-form-error]", form);

    const compose = () => {
      const f = new FormData(form);
      const get = (k) => String(f.get(k) || "").trim();
      let ok = true;
      ["nombre", "tipo", "mensaje"].forEach((k) => {
        const field = form.elements[k].closest(".field");
        const bad = !get(k);
        field.classList.toggle("is-invalid", bad);
        if (bad) ok = false;
      });
      err.hidden = ok;
      if (!ok) return null;
      return "Hola Jhoana, soy " + get("nombre") + ".\n" +
        "Tipo de espacio: " + get("tipo") + (get("ciudad") ? " en " + get("ciudad") : "") + ".\n\n" + get("mensaje");
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = compose();
      if (text) window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    });
    $("[data-send-email]", form).addEventListener("click", () => {
      const text = compose();
      if (text) location.href = "mailto:" + email + "?subject=" + encodeURIComponent("Proyecto de diseño interior") + "&body=" + encodeURIComponent(text);
    });
  }

  function boot() {
    safe(initSplash, "initSplash");
    safe(initNav, "initNav");
    safe(initHero, "initHero");
    safe(initGallery, "initGallery");
    safe(initReveals, "initReveals");
    safe(initCursor, "initCursor");
    safe(initLightbox, "initLightbox");
    safe(initContact, "initContact");
    safe(initContactForm, "initContactForm");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
