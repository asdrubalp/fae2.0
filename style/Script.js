/* =========================================================
   Team Fórmula SAE UCV · comportamiento y movimiento
   Capa 1 (sin dependencias): menú, barra de progreso, scrollspy,
   carrusel, foco de luz en tarjetas.
   Capa 2 (GSAP + ScrollTrigger desde CDN): entrada del hero, títulos,
   revelados, contador de donaciones, cinta que reacciona al scroll.
   Si el CDN falla, la página sigue funcionando con la capa 1.
   ========================================================= */
(function () {
    "use strict";
    var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
    var reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var puntero = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    /* ---------- Carrusel (global: lo usan los botones del HTML) ---------- */
    window.moverCarrusel = function (dir) {
        var pista = document.getElementById("pista-galeria");
        if (!pista) return;
        var foto = pista.querySelector(".galeria-item");
        var gap = parseFloat(getComputedStyle(pista).columnGap) || 24;
        pista.scrollBy({ left: (foto ? foto.offsetWidth + gap : 344) * dir, behavior: reducir ? "auto" : "smooth" });
    };

    document.addEventListener("DOMContentLoaded", function () {
        var barra = document.querySelector(".titulo-pagina-inicio, .nav-equipo");
        var toggle = document.getElementById("menu-toggle");
        var menu = document.getElementById("botones-titulo");

        /* ---------- Barra de progreso de scroll (orientación) ---------- */
        var prog = document.createElement("div");
        prog.className = "progreso"; prog.setAttribute("aria-hidden", "true");
        document.body.appendChild(prog);
        var amb = document.createElement("div");
        amb.className = "ambiente"; amb.setAttribute("aria-hidden", "true");
        document.body.appendChild(amb);

        /* ---------- Scroll: barra compacta, se oculta al bajar, progreso ---------- */
        var ultimo = 0, pendiente = false;
        function alScroll() {
            var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
            var q = max > 0 ? Math.min(y / max, 1) : 0;
            prog.style.transform = "scaleX(" + q + ")";
            if (!reducir) amb.style.transform = "translate3d(" + (-14 * q) + "%," + (20 * q) + "%,0)";
            if (barra) {
                var abierto = menu && menu.classList.contains("desplegado");
                barra.classList.toggle("sticky", y > 40);
                barra.classList.toggle("oculta", y > ultimo && y > 480 && !abierto && !barra.matches(":focus-within"));
            }
            ultimo = y; pendiente = false;
        }
        window.addEventListener("scroll", function () {
            if (!pendiente) { pendiente = true; requestAnimationFrame(alScroll); }
        }, { passive: true });
        alScroll();

        /* ---------- Scrollspy: resalta la sección actual en el menú ---------- */
        var enlaces = $('.botones-de-inicio[href^="#"]');
        if (enlaces.length && "IntersectionObserver" in window) {
            var spy = new IntersectionObserver(function (es) {
                es.forEach(function (e) {
                    if (!e.isIntersecting) return;
                    enlaces.forEach(function (a) {
                        var on = a.getAttribute("href") === "#" + e.target.id;
                        a.classList.toggle("activo", on);
                        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
                    });
                });
            }, { rootMargin: "-45% 0px -50% 0px" });
            enlaces.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });
        }

        /* ---------- Menú móvil ---------- */
        if (toggle && menu) {
            var icono = toggle.querySelector("i");
            var estado = function (abierto) {
                menu.classList.toggle("desplegado", abierto);
                icono.classList.toggle("fa-xmark", abierto);
                icono.classList.toggle("fa-bars", !abierto);
                toggle.setAttribute("aria-expanded", abierto);
                toggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
            };
            toggle.addEventListener("click", function () { estado(!menu.classList.contains("desplegado")); });
            enlaces.concat($(".boton-destacado")).forEach(function (a) { a.addEventListener("click", function () { estado(false); }); });
            document.addEventListener("keydown", function (e) { if (e.key === "Escape") estado(false); });
        }

        /* ---------- Galería: botones con estado, teclado y arrastre con mouse ---------- */
        var pista = document.getElementById("pista-galeria");
        if (pista) {
            var izq = document.querySelector(".btn-izq"), der = document.querySelector(".btn-der");
            pista.tabIndex = 0; pista.setAttribute("role", "region"); pista.setAttribute("aria-label", "Galería de fotos");
            var fin = function () {
                var max = pista.scrollWidth - pista.clientWidth - 2;
                if (izq) izq.disabled = pista.scrollLeft <= 2;
                if (der) der.disabled = pista.scrollLeft >= max;
            };
            pista.addEventListener("scroll", fin, { passive: true }); window.addEventListener("resize", fin); fin();
            pista.addEventListener("keydown", function (e) {
                if (e.key === "ArrowRight") { e.preventDefault(); window.moverCarrusel(1); }
                if (e.key === "ArrowLeft") { e.preventDefault(); window.moverCarrusel(-1); }
            });
            var x0 = 0, s0 = 0, arrastra = false;
            pista.addEventListener("pointerdown", function (e) {
                if (e.pointerType !== "mouse" || e.button !== 0) return;
                arrastra = true; x0 = e.clientX; s0 = pista.scrollLeft;
                pista.classList.add("arrastrando"); pista.setPointerCapture(e.pointerId);
            });
            pista.addEventListener("pointermove", function (e) { if (arrastra) pista.scrollLeft = s0 - (e.clientX - x0); });
            var suelta = function () { if (!arrastra) return; arrastra = false; pista.classList.remove("arrastrando"); };
            pista.addEventListener("pointerup", suelta); pista.addEventListener("pointercancel", suelta);
        }

        /* ---------- Foco de luz que sigue al cursor en las tarjetas ---------- */
        if (puntero && !reducir) {
            $(".team-card, .member-card, .tarjeta-donacion, .paso-card, .don-panel").forEach(function (c) {
                c.classList.add("spot");
                c.addEventListener("pointermove", function (e) {
                    var r = c.getBoundingClientRect();
                    c.style.setProperty("--mx", (e.clientX - r.left) + "px");
                    c.style.setProperty("--my", (e.clientY - r.top) + "px");
                });
            });
        }

        /* ---------- Capa 2: GSAP (solo si cargó y no hay reduce-motion) ---------- */
        if (!window.gsap || !window.ScrollTrigger) {
            if (!window.gsap && "IntersectionObserver" in window) {   /* respaldo del sistema anterior */
                var io = new IntersectionObserver(function (es, o) {
                    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("active"); o.unobserve(e.target); } });
                }, { threshold: 0.15, rootMargin: "0px 0px -50px 0px" });
                $(".reveal").forEach(function (r) { io.observe(r); });
            }
            return;
        }
        gsap.registerPlugin(ScrollTrigger);
        document.documentElement.classList.add("gsap");
        var LIMPIA = "transform,opacity,visibility";
        var calma = reducir;   /* con "reducir animaciones" solo hay fundidos y degradados, sin desplazamientos */

        /* Divide un título en palabras con máscara para revelarlas una a una */
        function palabras(el, soloTexto) {
            $("*", el).length; /* no-op: mantiene compatibilidad */
            Array.prototype.slice.call(el.childNodes).forEach(function (n) {
                if (n.nodeType === 3) {
                    var f = document.createDocumentFragment();
                    n.nodeValue.split(/(\s+)/).forEach(function (t) {
                        if (!t) return;
                        if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(" ")); return; }
                        var w = document.createElement("span"), i = document.createElement("span");
                        w.className = "w"; i.className = "wi"; i.textContent = t; w.appendChild(i); f.appendChild(w);
                    });
                    el.replaceChild(f, n);
                } else if (n.nodeType === 1 && !soloTexto && n.tagName !== "BR") {
                    var w2 = document.createElement("span"), i2 = document.createElement("span");
                    w2.className = "w"; i2.className = "wi";
                    el.replaceChild(w2, n); i2.appendChild(n); w2.appendChild(i2);
                }
            });
            return $(".wi", el);
        }

        /* Entrada del hero */
        if (!calma) {
        var h1 = document.querySelector("#principal h1, .equipo-hero h1, .ayuda-title");
        var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        if (barra && barra.classList.contains("titulo-pagina-inicio")) tl.from(barra, { yPercent: -100, duration: 0.7, clearProps: "transform" }, 0);
        if (h1) {
            var w = palabras(h1, true), sp = h1.querySelector("span");
            tl.from(w, { yPercent: 115, duration: 0.95, stagger: 0.07, ease: "power4.out" }, 0.1);
            if (sp) tl.from(sp, { yPercent: 40, autoAlpha: 0, duration: 0.9, clearProps: LIMPIA }, 0.55);
        }
        tl.from("#principal .hero-texto p, .equipo-hero p, .ayuda-subtitle", { y: 24, autoAlpha: 0, duration: 0.7, clearProps: LIMPIA }, 0.7)
          .from(".hero-cta a", { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.1, clearProps: LIMPIA }, 0.85)
          .from(".hero-iso", { xPercent: 14, autoAlpha: 0, duration: 1.5, ease: "power2.out" }, 0.2);
        } else {
            gsap.from(".hero-texto, .hero-iso, .equipo-hero > *, .ayuda-hero .hero-content", { autoAlpha: 0, duration: 0.9, clearProps: LIMPIA });
        }

        /* Parallax del hero al salir */
        if (!calma && document.querySelector("#principal")) {
            var st = { trigger: "#principal", start: "top top", end: "bottom top", scrub: true };
            gsap.to(".hero-texto", { y: -70, autoAlpha: 0.15, ease: "none", scrollTrigger: st });
            gsap.to(".hero-iso", { yPercent: -14, ease: "none", scrollTrigger: st });
        }

        /* Títulos de sección: palabras con máscara + barra tricolor que se dibuja */
        $(".sec-titulo, .team-header h2, .galeria-header h2, .ficha-texto h2, .don h2, .cap-cuerpo h3, .redes-header-min h2, .instrucciones-title").forEach(function (t) {
            if (calma) { gsap.from(t, { autoAlpha: 0, duration: 0.8, scrollTrigger: { trigger: t, start: "top 88%", once: true } }); return; }
            var ws = palabras(t, false);
            var cfg = { trigger: t, start: "top 88%", once: true };
            gsap.from(ws, { yPercent: 115, duration: 0.9, stagger: 0.06, ease: "power4.out", scrollTrigger: cfg });
            if (t.classList.contains("sec-titulo")) gsap.fromTo(t, { "--b": 0 }, { "--b": 1, duration: 0.9, delay: 0.3, ease: "power3.out", scrollTrigger: cfg });
        });

        /* Años grandes de la historia */
        $(".capitulo").forEach(function (c) {
            if (calma) return;
            var cfg = { trigger: c, start: "top 75%", once: true };
            gsap.from($("b", c), { xPercent: -25, autoAlpha: 0, duration: 1, ease: "power4.out", scrollTrigger: cfg });
            gsap.from($("i", c), { scale: 0.7, autoAlpha: 0, duration: 0.6, delay: 0.25, ease: "back.out(2)", transformOrigin: "left center", scrollTrigger: cfg });
        });

        /* Línea de cada capítulo: se dibuja con degradado mientras bajas */
        $(".capitulo").forEach(function (c) {
            gsap.fromTo(c, { "--l": 0 }, { "--l": 1, ease: "none", scrollTrigger: { trigger: c, start: "top 85%", end: "top 30%", scrub: true } });
        });

        /* Párrafos largos: se iluminan de arriba hacia abajo según tu scroll */
        $(".cap-cuerpo p, .ficha-texto p, .don-texto p, .card-content p").forEach(function (p) {
            p.classList.add("barrido");
            gsap.fromTo(p, { "--a": -30 }, { "--a": 100, ease: "none", scrollTrigger: { trigger: p, start: "top 92%", end: "top 50%", scrub: true } });
        });

        /* Fotos grandes: cortina de degradado (azul-naranja-rojo) + zoom + parallax suave */
        var hecho = [];
        $(".cap-cuerpo figure, .ficha-img").forEach(function (f) {
            if (calma) return;
            hecho.push(f);
            var cor = document.createElement("div");
            cor.className = "cortina"; cor.setAttribute("aria-hidden", "true"); f.appendChild(cor);
            var cfg = { trigger: f, start: "top 85%", once: true };
            gsap.to(cor, { scaleX: 0, duration: 1.2, delay: 0.1, ease: "power4.inOut", scrollTrigger: cfg });
            gsap.from($("img", f)[0], { scale: 1.2, duration: 1.7, ease: "power3.out", scrollTrigger: cfg });
            gsap.fromTo(f, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
        });

        /* Entradas con dirección propia: cada bloque llega desde un lado distinto */
        function especial(sel, fn) {
            $(sel).forEach(function (el, i) {
                if (hecho.indexOf(el) > -1) return;
                hecho.push(el);
                var v = calma ? {} : fn(el, i);
                v.autoAlpha = 0; v.duration = v.duration || 1.1; v.ease = "power3.out"; v.clearProps = LIMPIA;
                v.scrollTrigger = { trigger: el, start: "top 88%", once: true };
                gsap.from(el, v);
            });
        }
        especial(".cap-cuerpo", function () { return { x: 80 }; });
        especial(".ficha-texto", function () { return { x: 90 }; });
        especial(".don-texto", function () { return { x: -90 }; });
        especial(".don-panel", function () { return { x: 90, scale: 0.94 }; });
        especial(".team-card", function (el, i) { return { x: i % 2 ? 90 : -90, rotate: i % 2 ? 2 : -2 }; });
        especial(".banda-in > *", function (el, i) { return { x: i ? 80 : -80 }; });
        especial(".specs-list li", function (el, i) { return { x: -50, duration: 0.8, delay: i * 0.08 }; });

        /* Galería: las fotos entran en cadena desde la derecha */
        var carr = document.querySelector(".carrusel-wrapper");
        if (carr) {
            var fotos = $(".galeria-item", carr); fotos.forEach(function (f) { hecho.push(f); });
            gsap.from(fotos, { x: calma ? 0 : 160, autoAlpha: 0, scale: calma ? 1 : 0.92, duration: 1, stagger: 0.08, ease: "power3.out", clearProps: LIMPIA, scrollTrigger: { trigger: carr, start: "top 85%", once: true } });
            hecho.push(carr);
        }

        /* El resto: aparición en cascada con un poco de escala */
        var obj = $(".reveal, .member-card, .categoria-titulo, .paso-card, .tarjeta-donacion, .contacto-patrocinio, .contenedor-boton, .hero-datos > div, .item-rs, .team-header p, .galeria-header p")
            .filter(function (e) { return hecho.indexOf(e) < 0 && !e.matches("figure"); });
        gsap.set(obj, { autoAlpha: 0, y: calma ? 0 : 44, scale: calma ? 1 : 0.96 });
        ScrollTrigger.batch(obj, {
            start: "top 90%", once: true,
            onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out", stagger: 0.1, overwrite: true, clearProps: LIMPIA }); }
        });

        /* Donaciones: el porcentaje cuenta y la barra se llena */
        var panel = document.querySelector(".don-panel"), pct = document.querySelector(".monto-actual"), barraD = document.querySelector(".barra-relleno-min");
        if (panel && pct && pct.firstChild && pct.firstChild.nodeType === 3) {
            var m = pct.firstChild.nodeValue.match(/(\d+)\s*%/);
            if (m) {
                var num = document.createElement("span"), meta = parseInt(m[1], 10), cuenta = { v: 0 };
                num.textContent = "0"; pct.firstChild.nodeValue = pct.firstChild.nodeValue.replace(m[1], ""); pct.insertBefore(num, pct.firstChild);
                var cfgD = { trigger: panel, start: "top 80%", once: true };
                gsap.to(cuenta, { v: meta, duration: 1.8, ease: "power3.out", onUpdate: function () { num.textContent = Math.round(cuenta.v); }, scrollTrigger: cfgD });
                if (barraD) gsap.fromTo(barraD, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 1.8, ease: "power3.out", scrollTrigger: cfgD });
            }
        }

        /* Cinta: corre sola y se acelera / invierte según la velocidad del scroll */
        var cintas = calma ? [] : $(".marquee-track").map(function (t, i) {
            return gsap.fromTo(t, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 30, ease: "none", repeat: -1 });
        });
        if (cintas.length) {
            var dir = 1, extra = 0;
            ScrollTrigger.create({ start: 0, end: "max", onUpdate: function (s) { dir = s.direction || dir; extra = Math.min(Math.abs(s.getVelocity()) / 220, 7); } });
            gsap.ticker.add(function () {
                extra *= 0.93;
                cintas.forEach(function (c) { c.timeScale(dir * (1 + extra)); });
            });
        }

        /* Botones magnéticos (solo mouse) */
        if (puntero && !calma) {
            $(".btn-donar-min, .btn-team, .btn-donar-oficial, .btn-patrocinio, .btn-claro, .boton-destacado").forEach(function (b) {
                b.addEventListener("pointermove", function (e) {
                    var r = b.getBoundingClientRect();
                    gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.35, ease: "power3.out", overwrite: "auto" });
                });
                b.addEventListener("pointerleave", function () { gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.45)" }); });
            });
        }

        window.addEventListener("load", function () { ScrollTrigger.refresh(); });
    });
})();
