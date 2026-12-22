#!/usr/bin/env python3
"""Genera todas las páginas HTML del sitio de Jhoana.

    python3 tools/build.py

Los textos se editan aquí y las fotos en lib/manifest.js. Para cambiar el
video del inicio basta con reemplazar assets/video/hero.mp4 y hero-movil.mp4.
"""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
V = "20261223"
SITE = "https://tinto-y-codigo.github.io/jhoana-osorio-arquitecta/"
WA = "https://wa.me/573105252177?text=Hola%20Jhoana%2C%20vi%20tu%20portafolio%20y%20quiero%20hablar%20de%20un%20proyecto."
MAIL = "arquitectajhoana@gmail.com"
TEL = "+57 310 525 2177"

mf = (ROOT / "lib/manifest.js").read_text()
start = mf.index("projects: ") + len("projects: ")
P = json.loads(mf[start:mf.rindex("}\n  };") + 1])

CATS = [("restaurantes", "Restaurantes y cafés"), ("comercio", "Comercio"), ("bienestar", "Salud y bienestar")]

# slug: categoría, lugar, foto de portada, foto vertical del listado (n.º, encuadre), frase, texto
INFO = {
    "kaneli": dict(cat="restaurantes", place="", cover=1, tall=(4, "26% 50%"),
        lead="Una panadería de bóvedas suaves y luz de vela.",
        text=["Los cielos curvos abrazan el salón, los ventanales en arco se abren a la calle y el piso ajedrezado ordena el recorrido entre vitrinas, barra y mesas de terrazo.",
              "El neón «Tan dulce como tú» convierte la marca en bienvenida."]),
    "inity": dict(cat="comercio", place="", cover=1, tall=(2, "46% 50%"),
        lead="Retail tecnológico en negro y naranja.",
        text=["Retículas metálicas y arcos de acero enmarcan cada categoría: audio, cómputo y electrodomésticos.",
              "Las líneas de luz continua guían la mirada por el local sin restarle protagonismo al producto."]),
    "gabo-pr": dict(cat="restaurantes", place="Puerto Rico", cover=6, tall=(1, "50% 50%"),
        lead="Una terraza en altura frente al mar.",
        text=["Arcos de ladrillo, azulejo en rombo y lámparas de cobre reciben a la mesa con el horizonte de fondo.",
              "Adentro, una nube de páginas suspendidas acompaña un fragmento de García Márquez: la memoria convertida en material de diseño."]),
    "estetica": dict(cat="bienestar", place="", cover=1, tall=(7, "50% 50%"),
        lead="Serenidad en tonos marfil.",
        text=["Arcos iluminados, celosías orgánicas y superficies continuas construyen un recorrido silencioso.",
              "De la recepción a las cabinas de tratamiento, la luz indirecta baja el ritmo de quien entra."]),
    "natro": dict(cat="bienestar", place="", cover=1, tall=(3, "30% 50%"),
        lead="Madera clara, muros curvos y frases que invitan a respirar.",
        text=["Un estudio de pilates pensado para el movimiento: salas despejadas para reformers y barras.",
              "El almacenamiento queda integrado y la recepción recibe con la misma calma que la sala."]),
    "beret": dict(cat="comercio", place="", cover=1, tall=(2, "36% 50%"),
        lead="Una boutique de líneas orgánicas.",
        text=["La fachada envuelve un pequeño jardín y convierte la entrada en un umbral.",
              "Adentro, exhibidores curvos con luz integrada y nichos en arco presentan cada prenda como en una galería."]),
    "hogar": dict(cat="comercio", place="", cover=1, tall=(2, "30% 50%"),
        lead="Una farmacia abierta 24 horas, cálida y fácil de leer.",
        text=["Fachada en listones de madera, estanterías metálicas negras y mostradores de mármol.",
              "El proyecto incluye documentación técnica: fachada acotada, cortes y especificación de acabados."]),
    "gabo-envigado": dict(cat="restaurantes", place="Envigado, Colombia", cover=1, tall=(4, "50% 50%"),
        lead="Un comedor que se siente jardín.",
        text=["Arcos con rejas de forja, enredaderas y discos de madera en el cielo.",
              "Una luz ámbar dibuja montañas sobre el muro y acompaña la cena."]),
}
ORDER = list(P)


# ------------------------------------------------------------------ piezas
def img(slug, n, sizes, cls="", pos="", lazy=True, alt=None):
    i = P[slug]["images"][n - 1]
    a = escape(alt if alt is not None else f"{P[slug]['name']}: {i['title']}", quote=True)
    extra = (f' class="{cls}"' if cls else "") + (f' style="object-position:{pos}"' if pos else "")
    load = 'loading="lazy" decoding="async"' if lazy else 'fetchpriority="high"'
    return (f'<img{extra} src="{i["src"]}-1600.webp" srcset="{i["src"]}-800.webp 800w, {i["src"]}-1600.webp {i["w"]}w" '
            f'sizes="{sizes}" width="{i["w"]}" height="{i["h"]}" {load} alt="{a}">')


def lines(*ls):
    """Título por líneas que suben desde abajo. Una línea que empieza por ~ va en cursiva."""
    out = []
    for l in ls:
        inner = l.replace("[", "<em>").replace("]", "</em>")
        if l.startswith("~"):
            inner = "<em>" + l[1:] + "</em>"
        out.append(f'<span class="ln"><span>{inner}</span></span>')
    return "\n            ".join(out)


LOGO = '<span class="logo-a">Jhoana Rodriguez</span><span class="logo-b">Arquitecta</span>'
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 20 4M7 4h13v13" fill="none" stroke="currentColor" stroke-width="1"/></svg>'
NAV = [("estudio.html", "Estudio"), ("portafolio.html", "Proyectos"), ("servicios.html", "Servicios"), ("contacto.html", "Contacto")]


def page(name, title, desc, body, cls="", over=False, head="", intro=""):
    """over=True: el encabezado va en blanco sobre una portada a pantalla completa."""
    cur = "portafolio.html" if name.startswith("proyecto-") else name
    nav = "\n".join(f'      <a href="{h}"{" aria-current=page" if h == cur else ""}>{t}</a>' for h, t in NAV)
    html = f'''<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{title}</title>
  <meta name="description" content="{escape(desc, quote=True)}">
  <meta name="theme-color" content="#181716">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_CO">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{escape(desc, quote=True)}">
  <meta property="og:image" content="{SITE}assets/img/og-jhoana-osorio.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Italiana&family=Jost:wght@300;400;500&display=swap">
{head}  <link rel="stylesheet" href="styles.css?v={V}">
  <script>document.documentElement.classList.add("js");try{{if(sessionStorage.getItem("jr-intro"))document.documentElement.classList.add("seen")}}catch(e){{}}</script>
  <script defer src="lib/lenis.min.js?v={V}"></script>
  <script defer src="lib/manifest.js?v={V}"></script>
  <script defer src="main.js?v={V}"></script>
</head>
<body class="{(cls + ' ' if cls else '') + ('is-over' if over else '')}">
  <a class="skip" href="#contenido">Saltar al contenido</a>
{intro}
  <header class="hd at-top" data-hd>
    <a class="logo" href="index.html" aria-label="Arquitecta Jhoana Rodriguez, inicio">{LOGO}</a>
    <a class="hd-pill" href="contacto.html">Hablemos <i aria-hidden="true">→</i></a>
    <nav class="hd-nav" aria-label="Principal">
{nav}
    </nav>
    <button class="hd-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn>Menú</button>
  </header>
  <div class="menu" id="menu" data-menu hidden>
    <nav aria-label="Menú móvil">
      <a href="index.html">Inicio</a>
{nav}
    </nav>
    <p><a href="{WA}" target="_blank" rel="noopener">{TEL}</a><br><a href="mailto:{MAIL}">{MAIL}</a></p>
  </div>

  <main id="contenido">
{body}
  </main>

{CONTACT if name != "contacto.html" else ""}
  <footer class="ft" data-dark>
    <a class="logo" href="index.html" aria-label="Inicio">{LOGO}</a>
    <nav aria-label="Pie de página">
      <a href="index.html">Inicio</a>
{nav}
    </nav>
    <p>© 2026 Jhoana Marcela Osorio Rodríguez</p>
  </footer>

{LIGHTBOX}
</body>
</html>
'''
    (ROOT / name).write_text(html)


CONTACT = f'''  <section class="talk" data-dark aria-labelledby="talk-t">
    <div class="talk-bg" aria-hidden="true">{img("gabo-envigado", 3, "100vw", alt="")}</div>
    <div class="wrap">
      <p class="label" data-r>Contacto</p>
      <div class="talk-top">
        <h2 class="talk-title" id="talk-t" data-r><a href="contacto.html">Hablemos <em>de tu espacio</em> {ARROW}</a></h2>
        <p class="talk-text" data-r>Restaurantes, cafés, boutiques, consultorios y comercios: cuéntale a Jhoana qué local tienes y en qué etapa está.</p>
      </div>
      <div class="talk-cols" data-r>
        <div><p class="label">Proyectos nuevos</p><p><a href="mailto:{MAIL}">{MAIL}</a><br><a href="{WA}" target="_blank" rel="noopener">{TEL}</a></p></div>
        <div><p class="label">Proyectos en</p><p>Colombia<br>Puerto Rico</p></div>
        <div><p class="label">Disciplinas</p><p>Arquitectura · Diseño interior<br>Modelado 3D · Renderizado</p></div>
        <a class="pill" href="{WA}" target="_blank" rel="noopener">Escribir por WhatsApp</a>
      </div>
    </div>
  </section>
'''

LIGHTBOX = '''  <dialog class="lb" data-lb aria-labelledby="lb-name" data-lenis-prevent>
    <div class="lb-bar">
      <p id="lb-name" data-lb-name></p>
      <p aria-live="polite"><span data-lb-i>01</span> / <span data-lb-n>01</span></p>
      <button type="button" data-lb-close>Cerrar</button>
    </div>
    <div class="lb-track" data-lb-track tabindex="0" aria-label="Imágenes del proyecto"></div>
    <button class="lb-arrow lb-prev" type="button" data-lb-prev aria-label="Imagen anterior">←</button>
    <button class="lb-arrow lb-next" type="button" data-lb-next aria-label="Imagen siguiente">→</button>
  </dialog>'''


# ------------------------------------------------------------------ INICIO
def panel(slug, i, n):
    p, f = P[slug], INFO[slug]
    where = f"{p['type']}{', ' + f['place'] if f['place'] else ''} · {p['year']}"
    return f'''      <article class="panel" data-panel>
        <div class="panel-in">
          <div class="panel-img" data-par>{img(slug, f["cover"], "100vw")}</div>
          <p class="panel-n"><span>{i:02d} / {n:02d}</span><i><b style="transform:scaleX({i / n:.2f})"></b></i></p>
          <div class="panel-txt">
            <div><p class="label">{where}</p><h3 class="caps">{p["name"]}</h3></div>
            <a class="pill" href="proyecto-{slug}.html">Ver proyecto<span class="sr">: {p["name"]}</span></a>
          </div>
        </div>
      </article>'''


def swap(slug, a, b):
    p = P[slug]
    return f'''        <a class="card" href="proyecto-{slug}.html" data-r>
          <span class="card-img">{img(slug, a, "(min-width: 720px) 47vw, 92vw")}{img(slug, b, "(min-width: 720px) 47vw, 92vw", alt="")}<i class="dots" aria-hidden="true"><b></b><b></b></i></span>
          <span class="card-t"><strong>{p["name"]}</strong><span>{p["type"]} · {p["year"]}</span></span>
        </a>'''


def fig(num, label, text, unit=""):
    return f'''        <div class="fig"><p class="fig-n" data-count="{num}">{num}</p><p class="label">{label}</p><p>{text}</p></div>'''


FEATURED = ["gabo-pr", "kaneli", "inity", "gabo-envigado"]
SKILLS = [("restaurantes", "Restaurantes y cafés", "kaneli", 3), ("comercio", "Comercio", "beret", 1), ("bienestar", "Salud y bienestar", "estetica", 1)]
FLOAT = [("kaneli", 4, "f1", .10), ("estetica", 7, "f2", -.16), ("gabo-pr", 4, "f3", .05), ("natro", 3, "f4", -.10), ("inity", 4, "f5", .18), ("gabo-envigado", 5, "f6", -.05)]

INTRO = f'''  <div class="intro" data-intro>
    <p class="logo">{LOGO}</p><i aria-hidden="true"></i>
    <button type="button" data-intro-skip>Saltar</button>
  </div>'''

home = f'''    <section class="hero" data-dark aria-label="Presentación">
      <!-- VIDEO PROVISIONAL (Pexels, licencia libre, autor Alef Morais). Reemplazar por el video de Jhoana:
           assets/video/hero.mp4 (horizontal) y assets/video/hero-movil.mp4 (vertical) -->
      <video class="hero-video" data-hero-video autoplay muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1">
        <source media="(max-width: 719px)" src="assets/video/hero-movil.mp4" type="video/mp4">
        <source src="assets/video/hero.mp4" type="video/mp4">
      </video>
      <div class="hero-txt">
        <p class="label" data-r>Arquitectura &amp; diseño interior</p>
        <h1 class="caps hero-t" data-r>
            {lines("Del trazo", "[a la] luz")}
        </h1>
      </div>
      <div class="hero-side">
        <button type="button" data-hero-pause aria-pressed="false">Pausar video</button>
        <a class="cue" href="#estudio">Explorar<i aria-hidden="true"></i></a>
      </div>
    </section>

    <section class="mani" id="estudio">
      <div class="wrap">
        <div class="row-l"><p class="label" data-r>El estudio</p><p class="label" data-r>Colombia · Puerto Rico</p></div>
        <h2 class="caps mani-t" data-r>
            <span class="shift" data-x="-3">{lines("Primero la luz,")}</span>
            <span class="shift shift-r" data-x="3">{lines("~luego la materia.")}</span>
        </h2>
        <div class="mani-g">
          <figure class="mani-f"><div class="rv" data-r><div data-par>{img("kaneli", 4, "(min-width: 720px) 32vw, 92vw", pos="24% 50%")}</div></div><figcaption class="label">Panadería Kaneli, 2026</figcaption></figure>
          <div class="mani-c">
            <p class="fill" data-fill>Jhoana Rodríguez es arquitecta y diseña interiores para marcas que quieren ser recordadas: restaurantes, panaderías, boutiques, consultorios y tiendas. Cada local parte de una atmósfera propia, reconocible desde la puerta.</p>
            <p class="small" data-r>Ella misma diseña, modela y renderiza cada proyecto. Así el cliente recorre su espacio terminado antes de construirlo, y nada se pierde entre una etapa y la siguiente.</p>
            <a class="pill" href="estudio.html" data-r>Conocer el estudio</a>
          </div>
        </div>
      </div>
    </section>

    <section class="feat" data-dark>
      <div class="wrap feat-h">
        <div><p class="label" data-r>Proyectos seleccionados</p>
        <h2 class="caps h2" data-r>
            {lines("Hospitalidad", "y comercio")}
        </h2></div>
        <p class="small" data-r>De una terraza frente al mar a una panadería a la luz de las velas: espacios que cuentan la marca sin tener que explicarla.</p>
      </div>
{chr(10).join(panel(s, i, len(FEATURED)) for i, s in enumerate(FEATURED, 1))}
    </section>

    <section class="figs" data-dark>
      <div class="wrap">
        <div class="figs-h"><p class="label" data-r>En cifras</p><p class="serif" data-r>Del plano al render en un mismo encargo, con la misma arquitecta de principio a fin.</p></div>
        <div class="figs-g" data-counts>
{fig("2023", "Primer proyecto del portafolio", "Restaurante Gabo, en Envigado: arcos, forja y luz ámbar.")}
{fig("08", "Interiores diseñados", "Restaurantes, comercio, salud y bienestar.")}
{fig("60", "Imágenes y planos", "Todos se pueden abrir y recorrer en la galería.")}
        </div>
      </div>
    </section>

    <section class="skills" data-dark data-skills>
      <div class="skills-s">
        <div class="skills-bg" aria-hidden="true">{"".join(f'<span data-bg="{c}">{img(s, n, "100vw", alt="")}</span>' for c, _, s, n in SKILLS)}</div>
        <h2 class="caps skills-w"><span>Lo que</span> <span>diseño</span></h2>
        <ul class="skills-l">
{chr(10).join(f'          <li><a class="caps" href="portafolio.html#{c}" data-skill="{c}">{t}</a></li>' for c, t, _, _ in SKILLS)}
        </ul>
        <a class="pill" href="portafolio.html">Ver todos los proyectos</a>
      </div>
    </section>

    <section class="quote" data-quote aria-label="Manifiesto">
      <div class="quote-s">
        <div class="quote-m">{img("kaneli", 7, "100vw", alt="")}</div>
        <p class="caps quote-t">Tu local, terminado,<br>antes del primer ladrillo.<br><em>Míralo. Recórrelo. Decide.</em></p>
      </div>
    </section>

    <section class="float" aria-labelledby="float-t">
      <h2 class="float-t" id="float-t" data-r>Cada marca tiene<br><em>su propia atmósfera</em></h2>
      <div class="float-g">
{chr(10).join(f'        <a class="{c}" href="proyecto-{s}.html" data-speed="{v}" data-open="{s}" data-i="{n - 1}" aria-label="Ampliar: {escape(P[s]["images"][n - 1]["title"], quote=True)}, {P[s]["name"]}"><span class="rv" data-r>{img(s, n, "(min-width: 720px) 34vw, 60vw", alt="")}</span></a>' for s, n, c, v in FLOAT)}
      </div>
    </section>

    <section class="more">
      <div class="wrap">
        <div class="row-l"><h2 class="caps h2" data-r>
            {lines("Más proyectos")}
        </h2><a class="pill" href="portafolio.html" data-r>Ver todos</a></div>
        <div class="cards">
{swap("estetica", 1, 8)}
{swap("natro", 1, 3)}
{swap("beret", 2, 1)}
{swap("hogar", 1, 2)}
        </div>
      </div>
    </section>'''
DESC = "Jhoana Rodríguez, arquitecta. Diseño interior para restaurantes, panaderías, boutiques, consultorios y comercio, con modelado 3D y renderizado fotorrealista."
page("index.html", "Jhoana Rodríguez · Arquitecta — Diseño interior", DESC, home, "home", True, intro=INTRO,
     head='  <link rel="preload" as="image" href="assets/img/hero-poster-movil.webp" media="(max-width: 719px)">\n'
          '  <link rel="preload" as="image" href="assets/img/hero-poster.webp" media="(min-width: 720px)">\n')


# ------------------------------------------------------------------ PROYECTOS
def tile(slug, sizes="(min-width: 1100px) 23vw, (min-width: 720px) 47vw, 92vw"):
    p, f = P[slug], INFO[slug]
    n, pos = f["tall"]
    return f'''        <a class="tile" href="proyecto-{slug}.html" data-cat="{f["cat"]}">
          <span class="rv" data-r>{img(slug, n, sizes, pos=pos)}</span>
          <span class="tile-t"><span class="label">{p["type"]}</span><strong class="caps">{p["name"]}</strong><span>{f["place"] + ", " if f["place"] else ""}{p["year"]}</span></span>
        </a>'''


count = {c: sum(1 for i in INFO.values() if i["cat"] == c) for c, _ in CATS}
filters = f'<button type="button" data-filter="todos" aria-pressed="true">Todos<sup>{len(P):02d}</sup></button>\n' + "\n".join(
    f'        <button type="button" data-filter="{c}" aria-pressed="false">{t}<sup>{count[c]:02d}</sup></button>' for c, t in CATS)
page("portafolio.html", "Proyectos · Jhoana Rodríguez, Arquitecta",
     "Proyectos de diseño interior de Jhoana Rodríguez: restaurantes, comercio, salud y bienestar, 2023 — 2026.", f'''    <section class="ph">
      <div class="wrap ph-in">
        <div><p class="label" data-r>Portafolio</p>
        <h1 class="caps ph-t" data-r>
            {lines("Proyectos")}
        </h1></div>
        <p class="small" data-r>De los muros a la última lámpara, cada proyecto construye una identidad que solo le pertenece a esa marca.</p>
      </div>
    </section>
    <div class="filters" data-filters>
      <div class="wrap" role="group" aria-label="Filtrar proyectos">
        {filters}
      </div>
    </div>
    <section class="grid-s" aria-label="Listado de proyectos">
      <div class="wrap tiles" data-tiles>
{chr(10).join(tile(s) for s in ORDER)}
      </div>
    </section>''')

CYCLE = [("full", 1), ("pair-a", 2), ("off", 1), ("pair-b", 2)]


def story(slug, ns):
    out, k, ns = [], 0, list(ns)

    def cell(n, sizes, cls=""):
        i = P[slug]["images"][n - 1]
        plan = " is-plan" if i["title"] in ("Plano de fachada", "Corte y materiales") else ""
        par = "" if plan else " data-par"
        return (f'<a class="shot{cls}{plan}" href="{i["src"]}-1600.webp" data-open="{slug}" data-i="{n - 1}" aria-label="Ampliar: {escape(i["title"], quote=True)}">'
                f'<span class="rv" data-r><span class="shot-in"{par}>{img(slug, n, sizes)}</span></span><span class="shot-c">{i["title"]}</span></a>')

    while ns:
        kind, need = CYCLE[k % 4]
        k += 1
        if need == 2 and len(ns) == 1:
            kind, need = "off", 1
        take, ns = ns[:need], ns[need:]
        if need == 1:
            sz = "100vw" if kind == "full" else "(min-width: 720px) 72vw, 92vw"
            out.append(f'      <div class="st st-{kind}">{cell(take[0], sz)}</div>')
        else:
            out.append(f'      <div class="st st-{kind}">{cell(take[0], "(min-width: 720px) 56vw, 92vw")}{cell(take[1], "(min-width: 720px) 56vw, 92vw")}</div>')
    return "\n".join(out)


for slug, p in P.items():
    f = INFO[slug]
    n = len(p["images"])
    rest = [i for i in range(1, n + 1) if i != f["cover"]]
    side, rest = rest[0], rest[1:]
    scope = "Diseño interior, modelado 3D y renderizado" + (", planos técnicos" if slug == "hogar" else "")
    rows = [("Tipo", p["type"])] + ([("Lugar", f["place"])] if f["place"] else []) + [
        ("Año", p["year"]), ("Alcance", scope), ("Arquitecta", "Jhoana Marcela Osorio Rodríguez")]
    same = [s for s in ORDER if s != slug and INFO[s]["cat"] == f["cat"]]
    rel = (same + [s for s in ORDER if s != slug and s not in same])[:3]
    page(f"proyecto-{slug}.html", f"{p['name']} · Jhoana Rodríguez, Arquitecta",
         f"{p['name']}, {p['type'].lower()}, {p['year']}. {f['lead']} Diseño interior de Jhoana Rodríguez.", f'''    <section class="phero" data-dark>
      <div class="phero-img" data-par>{img(slug, f["cover"], "100vw", lazy=False)}</div>
      <div class="hero-txt">
        <p class="label" data-r>{p["type"]}</p>
        <h1 class="caps ph-t" data-r>
            {lines(p["name"])}
        </h1>
        <p class="label" data-r>{(f["place"] + " · ") if f["place"] else ""}{p["year"]} · {n:02d} imágenes</p>
      </div>
      <div class="hero-side"><a class="cue" href="#proyecto">Explorar<i aria-hidden="true"></i></a></div>
    </section>
    <section class="facts" id="proyecto">
      <div class="wrap facts-g">
        <div><p class="label" data-r>El proyecto</p><p class="serif" data-r>{f["lead"]}</p></div>
        <dl data-r>{"".join(f"<div><dt class=label>{a}</dt><dd>{b}</dd></div>" for a, b in rows)}</dl>
      </div>
    </section>
    <section class="concept">
      <div class="wrap concept-g">
        <div class="concept-i"><a class="shot" href="{p["images"][side - 1]["src"]}-1600.webp" data-open="{slug}" data-i="{side - 1}" aria-label="Ampliar: {escape(p["images"][side - 1]["title"], quote=True)}"><span class="rv" data-r><span class="shot-in" data-par>{img(slug, side, "(min-width: 720px) 40vw, 92vw")}</span></span></a></div>
        <div class="concept-t"><p class="label" data-r>Concepto</p>{"".join(f'<p class="fill" data-fill>{t}</p>' for t in f["text"])}</div>
      </div>
    </section>
    <section class="story" aria-label="Galería">
{story(slug, rest)}
    </section>
    <section class="rel">
      <div class="wrap">
        <div class="row-l"><div><p class="label" data-r>{dict(CATS)[f["cat"]] if len(same) > 1 else "Portafolio"}</p><h2 class="caps h2" data-r>
            {lines("Otros proyectos")}
        </h2></div><a class="pill" href="portafolio.html" data-r>Todos los proyectos</a></div>
        <div class="tiles tiles-3">
{chr(10).join(tile(s, "(min-width: 720px) 31vw, 92vw") for s in rel)}
        </div>
      </div>
    </section>''', "project", True)

# ------------------------------------------------------------------ ESTUDIO
STEPS = [("Escuchar", "La marca, su cliente, el local y el presupuesto. Todo empieza por entender cómo se va a usar el espacio.", "kaneli", 5),
         ("Concebir", "Referentes, materiales y luz: una idea clara que orienta cada decisión que viene después.", "natro", 5),
         ("Modelar", "Distribución, mobiliario e iluminación resueltos en 3D, a escala real.", "inity", 4),
         ("Mostrar", "Renders fotorrealistas para recorrer el local y aprobarlo antes de la obra.", "gabo-pr", 5),
         ("Documentar", "Planos de fachada, cortes y especificación de acabados para construir lo aprobado.", "hogar", 15)]
page("estudio.html", "Estudio · Jhoana Rodríguez, Arquitecta",
     "Jhoana Marcela Osorio Rodríguez, arquitecta: su manera de diseñar interiores comerciales y de hospitalidad, y su proceso.", f'''    <section class="phero" data-dark>
      <div class="phero-img" data-par>{img("gabo-pr", 4, "100vw", lazy=False)}</div>
      <div class="hero-txt">
        <p class="label" data-r>Arquitectura &amp; diseño interior</p>
        <h1 class="caps ph-t" data-r>
            {lines("El estudio")}
        </h1>
      </div>
      <div class="hero-side"><a class="cue" href="#quien">Explorar<i aria-hidden="true"></i></a></div>
    </section>
    <section class="who" id="quien">
      <div class="wrap">
        <p class="big fill" data-fill>Jhoana Marcela Osorio Rodríguez es arquitecta y diseña interiores comerciales y de hospitalidad con una idea fija: que cada local tenga una atmósfera propia.</p>
        <div class="who-g">
          <p class="serif" data-r>Arcos, cielos curvos, maderas cálidas y luz indirecta forman un lenguaje que se adapta a cada marca sin repetirse.</p>
          <div class="small" data-r><p>Panaderías, restaurantes, boutiques, consultorios y tiendas: cada encargo empieza por entender a la marca y a quien la visita.</p><p>Su trabajo cubre concepto, distribución, materiales, modelado 3D, renderizado y planos para obra.</p></div>
        </div>
      </div>
    </section>
    <section class="split">
      <div class="wrap split-g">
        <div class="rv" data-r><div data-par>{img("beret", 2, "(min-width: 720px) 45vw, 92vw", pos="38% 50%")}</div></div>
        <div><h2 class="caps h2" data-r>
            {lines("La luz entra", "~primero.")}
        </h2><p class="small" data-r>Antes de elegir un mueble se decide cómo llega la luz. Después aparecen la curva, el material y el recorrido. Al final, la marca encuentra su lugar.</p></div>
      </div>
    </section>
    <section class="why">
      <div class="wrap">
        <p class="label" data-r>Lo que distingue su trabajo</p>
        <ol>
          <li data-r><span class="label">01</span><h3 class="caps">Atmósfera</h3><p>Cada local parte de la marca que lo habita. Ninguno repite la fórmula del anterior.</p></li>
          <li data-r><span class="label">02</span><h3 class="caps">Una sola mano</h3><p>Quien diseña el espacio es quien lo modela y lo renderiza.</p></li>
          <li data-r><span class="label">03</span><h3 class="caps">Del render al plano</h3><p>Lo que se aprueba en imagen se entrega en planos para construirlo igual.</p></li>
        </ol>
      </div>
    </section>
    <section class="way" data-dark data-way aria-label="Proceso">
      <div class="way-s">
        <div class="way-h wrap"><h2 class="caps h2">Cómo toma forma <em>un espacio</em></h2></div>
        <ol class="way-t" data-way-t>
{chr(10).join(f'          <li><span class="way-i{" is-plan" if n == 15 else ""}">{img(s, n, "(min-width: 720px) 34vw, 74vw", alt="")}</span><p class="label">{k:02d}</p><h3 class="caps">{t}</h3><p>{d}</p></li>' for k, (t, d, s, n) in enumerate(STEPS, 1))}
        </ol>
      </div>
    </section>''', "", True)

# ------------------------------------------------------------------ SERVICIOS
SERV = [("Arquitectura", "Adecuación de locales comerciales y de servicios, desde la distribución hasta la fachada.", ["Distribución y circulaciones", "Diseño de fachada y aviso", "Planos técnicos para obra"], "hogar", 2),
        ("Diseño interior", "Una atmósfera propia para cada marca, resuelta en forma, material y luz.", ["Concepto y referentes", "Materiales y acabados", "Mobiliario e iluminación"], "kaneli", 6),
        ("Modelado 3D", "El proyecto completo en tres dimensiones para validar proporciones y recorridos antes de construir.", ["Modelo del espacio completo", "Mobiliario a escala", "Revisión de recorridos"], "natro", 7),
        ("Renderizado", "Imágenes fotorrealistas para aprobar el diseño, presentar a socios o anunciar una apertura.", ["Vistas fotorrealistas", "Imágenes para presentar y aprobar", "Material para el lanzamiento"], "gabo-pr", 1)]
page("servicios.html", "Servicios · Jhoana Rodríguez, Arquitecta",
     "Arquitectura, diseño interior, modelado 3D y renderizado fotorrealista para restaurantes, comercio, salud y bienestar.", f'''    <section class="phero" data-dark>
      <div class="phero-img" data-par>{img("inity", 1, "100vw", lazy=False)}</div>
      <div class="hero-txt">
        <p class="label" data-r>Del primer trazo a la imagen final</p>
        <h1 class="caps ph-t" data-r>
            {lines("Servicios")}
        </h1>
      </div>
      <div class="hero-side"><a class="cue" href="#servicios">Explorar<i aria-hidden="true"></i></a></div>
    </section>
    <section class="serv" id="servicios">
      <div class="wrap">
{chr(10).join(f"""        <article class="serv-i">
          <div class="serv-t"><p class="label" data-r>{k:02d}</p><h2 class="caps h2" data-r>
            {lines(t)}
          </h2><p class="small" data-r>{d}</p><ul data-r>{"".join(f"<li>{x}</li>" for x in it)}</ul></div>
          <div class="rv" data-r><div data-par>{img(s, n, "(min-width: 720px) 50vw, 92vw")}</div></div>
        </article>""" for k, (t, d, it, s, n) in enumerate(SERV, 1))}
      </div>
    </section>
    <section class="plans">
      <div class="wrap plans-g">
        <div><p class="label" data-r>Documentación técnica</p><h2 class="caps h2" data-r>
            {lines("El render convence.", "~El plano construye.")}
        </h2><p class="small" data-r>En Farmacia Hogar, el diseño se acompañó de fachada acotada, cortes y especificación de materiales, para que la obra ejecutara lo aprobado.</p><button class="pill" type="button" data-open="hogar" data-i="14" data-r>Ver los planos</button></div>
        <div class="plans-i">
          <a href="proyecto-hogar.html" data-open="hogar" data-i="14" aria-label="Ampliar plano de fachada" data-r>{img("hogar", 15, "(min-width: 720px) 45vw, 92vw")}</a>
          <a href="proyecto-hogar.html" data-open="hogar" data-i="15" aria-label="Ampliar corte y materiales" data-r>{img("hogar", 16, "(min-width: 720px) 34vw, 70vw")}</a>
        </div>
      </div>
    </section>''', "", True)

# ------------------------------------------------------------------ CONTACTO
page("contacto.html", "Contacto · Jhoana Rodríguez, Arquitecta",
     f"Escríbele a Jhoana Rodríguez, arquitecta, por WhatsApp ({TEL}) o al correo {MAIL}.", f'''    <section class="ph">
      <div class="wrap ph-in">
        <div><p class="label" data-r>Contacto</p>
        <h1 class="caps ph-t" data-r>
            {lines("Hablemos", "[de tu] espacio")}
        </h1></div>
        <p class="small" data-r>Cuéntale a Jhoana qué local tienes, en qué ciudad está y cuándo quieres abrir. Con eso puede decirte cómo empezar.</p>
      </div>
    </section>
    <section class="cp">
      <div class="wrap cp-g">
        <div class="cp-l">
          <p data-r><span class="label">WhatsApp</span><a class="serif" href="{WA}" target="_blank" rel="noopener">{TEL}</a></p>
          <p data-r><span class="label">Correo</span><a class="serif" href="mailto:{MAIL}">{MAIL}</a></p>
          <div data-r><p class="label">Para cotizar ayuda saber</p>
          <ul><li>Qué tipo de espacio es y en qué ciudad está.</li><li>Metros aproximados del local.</li><li>Fecha estimada de apertura o renovación.</li><li>Fotos del lugar o referencias que te gusten.</li></ul></div>
        </div>
        <form data-form novalidate data-r>
          <label><span class="label">Nombre</span><input name="nombre" autocomplete="name" required></label>
          <label><span class="label">Tipo de espacio</span><select name="tipo" required><option value="">Elige una opción</option><option>Restaurante o café</option><option>Panadería</option><option>Tienda o boutique</option><option>Consultorio o centro de salud</option><option>Estudio de bienestar</option><option>Otro</option></select></label>
          <label><span class="label">Ciudad</span><input name="ciudad" autocomplete="address-level2"></label>
          <label><span class="label">Mensaje</span><textarea name="mensaje" rows="4" required></textarea></label>
          <p class="form-e" data-form-error role="alert" hidden>Completa tu nombre, el tipo de espacio y un mensaje.</p>
          <div class="form-b"><button class="pill pill-f" type="submit">Enviar por WhatsApp</button><button class="pill" type="button" data-send-email>Enviar por correo</button></div>
          <p class="small">El mensaje se abre listo para enviar.</p>
        </form>
      </div>
    </section>''')
print("páginas:", 5 + len(P))
