/* =====================================================================
   event.js  -  Galerie défilante de la section Événement
   (flèches, points, glisser au doigt, plein écran photo, pause vidéo)
   ===================================================================== */
(function () {
    'use strict';

    function init() {
        var gallery = document.querySelector('.event-gallery');
        if (!gallery) return;

        var track  = gallery.querySelector('.event-track');
        var slides = Array.prototype.slice.call(track.querySelectorAll('.event-slide'));
        var prev   = gallery.querySelector('.event-nav.prev');
        var next   = gallery.querySelector('.event-nav.next');
        var dotsEl = gallery.querySelector('.event-dots');
        var current = 0;

        var dots = slides.map(function (_, i) {
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', 'Slide ' + (i + 1));
            b.addEventListener('click', function () { go(i); });
            dotsEl.appendChild(b);
            return b;
        });

        function setActive(i) {
            current = i;
            dots.forEach(function (d, k) { d.classList.toggle('active', k === i); });
            // met en pause la vidéo quand on la quitte
            slides.forEach(function (s, k) {
                var v = s.querySelector('video');
                if (v && k !== i) v.pause();
            });
        }

        function go(i) {
            i = (i + slides.length) % slides.length;
            track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: 'smooth' });
            setActive(i);
        }

        prev.addEventListener('click', function () { go(current - 1); });
        next.addEventListener('click', function () { go(current + 1); });

        // synchronise les points quand on glisse
        var timer = null;
        track.addEventListener('scroll', function () {
            clearTimeout(timer);
            timer = setTimeout(function () {
                var w = slides[0].getBoundingClientRect().width;
                var i = Math.round(track.scrollLeft / (w + 16));
                if (i !== current && i >= 0 && i < slides.length) setActive(i);
            }, 80);
        }, { passive: true });

        // plein écran photo
        var box = document.createElement('div');
        box.className = 'event-lightbox';
        box.innerHTML = '<img alt="">';
        document.body.appendChild(box);
        var boxImg = box.querySelector('img');
        box.addEventListener('click', function () { box.classList.remove('open'); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') box.classList.remove('open');
        });
        slides.forEach(function (s) {
            var img = s.querySelector('img');
            if (!img) return;
            img.addEventListener('click', function () {
                boxImg.src = img.currentSrc || img.src;
                boxImg.alt = img.alt;
                box.classList.add('open');
            });
        });

        setActive(0);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();

/* =====================================================================
   Dégradé de fond (bleu -> gris) de la zone .light-wrap
   Les paliers du dégradé d'origine sont en % de la hauteur totale ; en ajoutant
   la section Événement, la page est plus haute et le dégradé était décalé.
   Ici on recalcule les paliers en pixels : le dégradé est identique à l'original
   jusqu'à la section Événement, reste constant pendant celle-ci, puis reprend
   exactement comme avant à partir de Projects.
   ===================================================================== */
(function () {
    'use strict';

    // Dégradé d'origine (upgrades.css) : [couleur RGB, position en % de l'ancienne hauteur]
    var STOPS = [
        [[0x00, 0x0f, 0x16],   0],
        [[0x0a, 0x14, 0x18],   5],
        [[0x14, 0x1c, 0x24],  10],
        [[0x2a, 0x32, 0x3c],  12],
        [[0x4a, 0x52, 0x5c],  15],
        [[0x7a, 0x82, 0x8c],  20],
        [[0xa8, 0xb0, 0xb8],  25],
        [[0xd0, 0xd6, 0xdc],  90],
        [[0xee, 0xf1, 0xf4],  95],
        [[0xff, 0xff, 0xff], 100]
    ];

    function top(el, root) {                 // position verticale de el dans root
        var y = 0;
        while (el && el !== root) { y += el.offsetTop || 0; el = el.offsetParent; }
        return y;
    }
    function css(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
    function mix(a, b, t) {
        return [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); });
    }

    function update() {
        var wrap   = document.querySelector('.light-wrap');
        var evSec  = document.getElementById('events');
        var prSec  = document.getElementById('projects');
        if (!wrap || !evSec || !prSec) return;

        var evDiv = evSec.previousElementSibling;           // trait + titre EVENT
        var prDiv = prSec.previousElementSibling;           // trait + titre PROJECTS
        if (!evDiv || !prDiv) return;
        if (getComputedStyle(wrap).position === 'static') return;

        var H  = wrap.offsetHeight;
        var Ye = top(evDiv, wrap);                            // début de la section Événement
        var E  = top(prDiv, wrap) - Ye;                       // hauteur ajoutée par Événement
        if (E <= 0 || H - E <= 0) return;
        var H0 = H - E;                                       // hauteur d'origine

        var out = [];
        var inserted = false;
        for (var i = 0; i < STOPS.length; i++) {
            var y = STOPS[i][1] / 100 * H0;
            if (y <= Ye) {
                out.push([STOPS[i][0], y]);
            } else {
                if (!inserted) {                              // palier constant pendant Événement
                    var p = STOPS[i - 1], n = STOPS[i];
                    var y0 = p[1] / 100 * H0;
                    var col = mix(p[0], n[0], (Ye - y0) / (y - y0));
                    out.push([col, Ye]);
                    out.push([col, Ye + E]);
                    inserted = true;
                }
                out.push([STOPS[i][0], y + E]);
            }
        }
        var g = out.map(function (s) { return css(s[0]) + ' ' + s[1].toFixed(1) + 'px'; }).join(', ');
        wrap.style.setProperty('--lw-gradient', 'linear-gradient(to bottom, ' + g + ')');
    }

    var pending = false;
    function schedule() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(function () { pending = false; update(); });
    }
    document.addEventListener('DOMContentLoaded', schedule);
    window.addEventListener('load', schedule);
    window.addEventListener('resize', schedule);
    if (window.ResizeObserver) {
        var w = document.querySelector('.light-wrap');
        if (w) new ResizeObserver(schedule).observe(w);
    }
    schedule();
})();
