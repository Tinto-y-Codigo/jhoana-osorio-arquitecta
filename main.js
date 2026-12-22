(function () {
  "use strict";
  /* Jhoana Rodríguez · Arquitecta. El contenido vive en el HTML; aquí solo está el movimiento. */

  const data = window.__BRAND__ || {};
  const root = document.documentElement;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const safe = (fn) => { try { fn(); } catch (e) { console.warn(fn.name, e); } };

  let lenis = null;
  const lock = (on) => {
    root.style.overflow = on ? "hidden" : "";
    if (lenis) lenis[on ? "stop" : "start"]();
  };

  /* ---------- Un solo motor de scroll: cada efecto registra su función ---------- */
  const effects = [];
  let queued = false;
  function run() {
    queued = false;
    const vh = window.innerHeight;
    effects.forEach((fn) => fn(vh));
  }
  function request() { if (!queued) { queued = true; requestAnimationFrame(run); } }
  const near = (r, vh) => r.bottom > -vh * 0.3 && r.top < vh * 1.3;

  function initScroll() {
    if (window.Lenis && hover && !reduced) {
      lenis = new window.Lenis({ lerp: 0.1 });
      const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    window.addEventListener("load", request);
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      const t = a && a.hash.length > 1 && $(a.hash);
      if (!t) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { duration: 1.6 });
      else t.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---------- Entrada con el logo, una vez por visita ---------- */
  function initIntro() {
    const intro = $("[data-intro]");
    const seen = !intro || root.classList.contains("seen");
    const reveal = () => { root.classList.add("go"); initReveal(); };
    if (seen) { if (intro) intro.remove(); reveal(); return; }
    lock(true);
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      try { sessionStorage.setItem("jr-intro", "1"); } catch (_) {}
      intro.classList.add("is-out");
      lock(false);
      setTimeout(reveal, 450);
      setTimeout(() => intro.remove(), 1300);
    };
    $("[data-intro-skip]", intro).addEventListener("click", end);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") end(); }, { once: true });
    setTimeout(end, 2600);
  }

  /* ---------- Títulos por líneas e imágenes que se descubren ---------- */
  function initReveal() {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        waiting.get(e.target).forEach((el) => el.classList.add("on"));
        io.unobserve(e.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -8% 0px" });
    // una foto tapada por su propio recorte no cuenta como visible: se vigila la caja que la contiene
    const waiting = new Map();
    $$("[data-r]").forEach((el) => {
      const box = el.classList.contains("rv") ? el.parentElement : el;
      if (!waiting.has(box)) waiting.set(box, []);
      waiting.get(box).push(el);
    });
    waiting.forEach((_, box) => io.observe(box));
  }

  /* ---------- Encabezado y menú ---------- */
  function initHeader() {
    const hd = $("[data-hd]"), btn = $("[data-menu-btn]"), menu = $("[data-menu]");
    let last = 0;
    const show = (on) => { hd.classList.toggle("is-hidden", !on); document.body.classList.toggle("hd-shown", on); };
    show(true);
    effects.push(() => {
      const y = window.scrollY;
      hd.classList.toggle("at-top", y < 40);
      if (Math.abs(y - last) < 6) return;
      if (menu.hidden) show(y < last || y < 120);
      last = y;
    });
    hd.addEventListener("focusin", () => show(true));
    const set = (open) => {
      menu.hidden = !open;
      btn.textContent = open ? "Cerrar" : "Menú";
      btn.setAttribute("aria-expanded", String(open));
      hd.classList.toggle("is-open", open);
      lock(open);
    };
    btn.addEventListener("click", () => set(menu.hidden));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { set(false); btn.focus(); } });
    matchMedia("(min-width: 960px)").addEventListener("change", (m) => { if (m.matches && !menu.hidden) set(false); });
  }

  /* ---------- El fondo pasa de hueso a carbón según la sección ---------- */
  function initTone() {
    const secs = $$("main > *, .talk, .ft");
    effects.push((vh) => {
      const mid = vh * 0.55;
      const cur = secs.find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
      if (cur) document.body.classList.toggle("is-dark", cur.hasAttribute("data-dark"));
    });
  }

  /* ---------- Paralaje, desplazamientos y texto que se enciende ---------- */
  function initMotion() {
    const fills = $$("[data-fill]").map((el) => {
      el.setAttribute("aria-label", el.textContent);
      el.setAttribute("role", "text");
      el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => '<span class="w" aria-hidden="true">' + esc(w) + "</span>").join(" ");
      return { el, words: $$(".w", el) };
    });
    effects.push((vh) => fills.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      if (!near(r, vh)) return;
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.38), 0, 1);
      words.forEach((w, i) => w.classList.toggle("on", i < p * words.length));
    }));
    if (reduced) return;
    const pars = $$("[data-par]");
    const shifts = $$("[data-x]");
    const floats = $$("[data-speed]");
    effects.push((vh) => {
      pars.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (near(r, vh)) el.style.setProperty("--py", clamp((vh - r.top) / (vh + r.height), 0, 1).toFixed(3));
      });
      shifts.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (near(r, vh)) el.style.setProperty("--sx", (((r.top + r.height / 2) / vh - 0.5) * -el.dataset.x).toFixed(2) + "vw");
      });
      floats.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (near(r, vh)) el.style.setProperty("--fy", ((r.top + r.height / 2 - vh / 2) * el.dataset.speed).toFixed(1) + "px");
      });
    });
  }

  /* ---------- Proyectos que se apilan: el de abajo se aleja y se oscurece ---------- */
  function initPanels() {
    const panels = $$("[data-panel]");
    effects.push((vh) => panels.forEach((p, i) => {
      const next = panels[i + 1];
      if (next) p.style.setProperty("--o", clamp(1 - next.getBoundingClientRect().top / vh, 0, 1).toFixed(3));
    }));
  }

  /* ---------- Cifras que ruedan ---------- */
  function initCounts() {
    const box = $("[data-counts]");
    if (!box || reduced) return;
    $$("[data-count]", box).forEach((el) => {
      el.setAttribute("aria-label", el.dataset.count);
      el.setAttribute("role", "text");
      el.innerHTML = el.dataset.count.split("").map((d, k) => {
        const n = 10 * (k + 1) + Number(d);
        const col = Array.from({ length: n + 1 }, (_, i) => "<i>" + (i % 10) + "</i>").join("");
        return '<span class="roll" aria-hidden="true"><span data-n="' + n + '" style="transition-delay:' + k * 0.1 + 's">' + col + "</span></span>";
      }).join("");
    });
    const fit = () => $$(".roll", box).forEach((r) => {   // cada cifra ocupa su propio ancho
      const last = r.firstChild.lastChild;
      last.style.display = "inline-block";
      r.style.width = last.getBoundingClientRect().width + "px";
      last.style.display = "";
    });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
    window.addEventListener("resize", fit);
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      $$("[data-n]", box).forEach((c) => { c.style.transform = "translateY(-" + c.dataset.n + "em)"; });
    }, { threshold: 0.3 });
    io.observe(box);
  }

  /* ---------- «Lo que diseño» se abre y deja entrar la lista ---------- */
  function initSkills() {
    const sec = $("[data-skills]");
    if (!sec) return;
    const links = $$("[data-skill]", sec), bgs = $$("[data-bg]", sec);
    const pick = (c) => {
      links.forEach((a) => a.classList.toggle("on", a.dataset.skill === c));
      bgs.forEach((b) => b.classList.toggle("on", b.dataset.bg === c));
    };
    links.forEach((a) => {
      if (hover) { a.addEventListener("mouseenter", () => pick(a.dataset.skill)); a.addEventListener("mouseleave", () => pick(null)); }
      a.addEventListener("focus", () => pick(a.dataset.skill));
    });
    let auto = -2;
    effects.push((vh) => {
      const r = sec.getBoundingClientRect();
      if (!near(r, vh)) return;
      const p = clamp(-r.top / (r.height - vh), 0, 1);
      sec.style.setProperty("--a", reduced ? 1 : clamp(p / 0.3, 0, 1).toFixed(3));           // se abren las palabras
      sec.style.setProperty("--k", reduced ? 1 : clamp((p - 0.18) / 0.36, 0, 1).toFixed(3));   // sube la lista
      if (hover) return;
      const i = p < 0.5 ? -1 : Math.min(2, Math.floor((p - 0.5) / 0.17));   // en el celular la foto cambia con el scroll
      if (i !== auto) { auto = i; pick(i < 0 ? null : links[i].dataset.skill); }
    });
  }

  /* ---------- La foto crece desde un círculo ---------- */
  function initQuote() {
    const sec = $("[data-quote]");
    if (!sec || reduced) return;
    effects.push((vh) => {
      const r = sec.getBoundingClientRect();
      if (!near(r, vh)) return;
      const p = clamp(-r.top / (r.height - vh), 0, 1);
      const m = clamp(p / 0.6, 0, 1);
      sec.style.setProperty("--m", (m * m).toFixed(4));
      sec.style.setProperty("--t", clamp((p - 0.5) / 0.2, 0, 1).toFixed(3));
    });
  }

  /* ---------- Proceso: recorrido horizontal ---------- */
  function initWay() {
    const sec = $("[data-way]");
    if (!sec || reduced || !matchMedia("(min-width: 960px)").matches) return;
    const track = $("[data-way-t]", sec);
    sec.classList.add("is-pinned");
    let dist = 0;
    const measure = () => {
      dist = Math.max(0, track.scrollWidth - root.clientWidth);
      sec.style.height = dist + window.innerHeight + "px";
      request();
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    effects.push(() => { track.style.transform = "translate3d(" + -clamp(-sec.getBoundingClientRect().top, 0, dist) + "px,0,0)"; });
  }

  /* ---------- Video del inicio ---------- */
  function initVideo() {
    const v = $("[data-hero-video]"), b = $("[data-hero-pause]");
    if (!v) return;
    const set = (on) => {
      if (on) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
      b.textContent = on ? "Pausar video" : "Reproducir video";
      b.setAttribute("aria-pressed", String(!on));
    };
    let wanted = !reduced;
    set(wanted);
    b.addEventListener("click", () => { wanted = v.paused; set(wanted); });
    new IntersectionObserver(([e]) => { if (wanted) { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); } }).observe(v);
  }

  /* ---------- Tarjetas con dos fotos ---------- */
  function initCards() {
    $$(".card").forEach((c) => {
      if (hover) {
        c.addEventListener("mouseenter", () => c.classList.add("alt"));
        c.addEventListener("mouseleave", () => c.classList.remove("alt"));
      }
    });
    if (hover) return;
    effects.push((vh) => $$(".card").forEach((c) => {
      const r = c.getBoundingClientRect();
      c.classList.toggle("alt", r.top + r.height / 2 < vh * 0.42);
    }));
  }

  /* ---------- Filtros del portafolio ---------- */
  function initFilters() {
    const box = $("[data-filters]");
    if (!box) return;
    const btns = $$("[data-filter]", box), tiles = $$("[data-tiles] .tile");
    const apply = (c, now) => {
      if (!btns.some((b) => b.dataset.filter === c)) c = "todos";
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === c)));
      const swap = () => tiles.forEach((t) => { t.hidden = c !== "todos" && t.dataset.cat !== c; });
      if (document.startViewTransition && !reduced && !now && !document.hidden) document.startViewTransition(swap).ready.catch(() => {});
      else swap();
      request();
    };
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-filter]");
      if (!b) return;
      apply(b.dataset.filter);
      history.replaceState(null, "", b.dataset.filter === "todos" ? location.pathname : "#" + b.dataset.filter);
    });
    if (location.hash) apply(location.hash.slice(1), true);
    window.addEventListener("hashchange", () => apply(location.hash.slice(1) || "todos"));
  }

  /* ---------- Visor de fotos ---------- */
  function initLightbox() {
    const d = $("[data-lb]"), projects = data.projects || {};
    if (!d || !d.showModal) return;
    const track = $("[data-lb-track]", d), prev = $("[data-lb-prev]", d), next = $("[data-lb-next]", d);
    let slug = null, i = 0, n = 0;
    const sync = (k) => {
      i = clamp(k, 0, n - 1);
      $("[data-lb-i]", d).textContent = pad(i + 1);
      prev.disabled = i === 0;
      next.disabled = i === n - 1;
      $$("img", track).forEach((im, x) => { if (Math.abs(x - i) < 2) im.loading = "eager"; });
    };
    const go = (k, now) => {
      const t = clamp(k, 0, n - 1);
      track.scrollTo({ left: t * track.clientWidth, behavior: now || reduced ? "auto" : "smooth" });
      sync(t);
    };
    const open = (s, k) => {
      const p = projects[s];
      if (slug !== s) {
        slug = s; n = p.images.length;
        $("[data-lb-name]", d).textContent = p.name;
        $("[data-lb-n]", d).textContent = pad(n);
        track.innerHTML = p.images.map((im) => '<figure><img src="' + im.src + '-1600.webp" srcset="' + im.src + "-800.webp 800w, " + im.src + "-1600.webp " + im.w + 'w" sizes="92vw" width="' + im.w + '" height="' + im.h + '" loading="lazy" decoding="async" alt="' + esc(p.name + ": " + im.title) + '"><figcaption>' + esc(im.title) + "</figcaption></figure>").join("");
      }
      d.showModal();
      lock(true);
      go(k, true);
      track.focus({ preventScroll: true });
    };
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-open]");
      if (!t || !projects[t.dataset.open] || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      open(t.dataset.open, Number(t.dataset.i || 0));
    });
    d.addEventListener("close", () => lock(false));
    $("[data-lb-close]", d).addEventListener("click", () => d.close());
    prev.addEventListener("click", () => go(i - 1));
    next.addEventListener("click", () => go(i + 1));
    d.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
    });
    let t = 0;
    track.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => sync(Math.round(track.scrollLeft / track.clientWidth)), 80); }, { passive: true });
    window.addEventListener("resize", () => { if (d.open) go(i, true); });
  }

  /* ---------- Formulario: arma el mensaje y lo abre en WhatsApp o correo ---------- */
  function initForm() {
    const form = $("[data-form]");
    if (!form) return;
    const c = data.contact || {};
    const compose = () => {
      const get = (k) => form.elements[k].value.trim();
      let bad = null;
      ["nombre", "tipo", "mensaje"].forEach((k) => {
        const el = form.elements[k], miss = !get(k);
        el.closest("label").classList.toggle("bad", miss);
        el.setAttribute("aria-invalid", String(miss));
        if (miss && !bad) bad = el;
      });
      $("[data-form-error]", form).hidden = !bad;
      if (bad) { bad.focus(); return null; }
      return "Hola Jhoana, soy " + get("nombre") + ".\nTipo de espacio: " + get("tipo") + (get("ciudad") ? " en " + get("ciudad") : "") + ".\n\n" + get("mensaje");
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = compose();
      if (t) window.open("https://wa.me/" + c.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(t), "_blank", "noopener");
    });
    $("[data-send-email]", form).addEventListener("click", () => {
      const t = compose();
      if (t) location.href = "mailto:" + c.email + "?subject=" + encodeURIComponent("Proyecto de diseño interior") + "&body=" + encodeURIComponent(t);
    });
  }

  [initScroll, initHeader, initTone, initMotion, initPanels, initCounts, initSkills, initQuote, initWay,
    initVideo, initCards, initFilters, initLightbox, initForm, initIntro].forEach(safe);
  request();
})();
