/* =====================================================================
   home.js  -  Scripts de index.html (chargé en "defer")
   Contient : event.js (galerie Événement + dégradé de la zone claire)
            + main.js  (projets, tactical map, nav, scroller, pied de page…)
   Le blocage du clic droit est dans protect.js ; le loader dans loader.js.
   ===================================================================== */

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

    // Dégradé d'origine (home.css) : [couleur RGB, position en % de l'ancienne hauteur]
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

/* =====================================================================
   FILETS DE SÉCURITÉ MOBILE (ex-mobile-safety.js)
   Garantit que la page ne reste jamais verrouillée ni recouverte, même si
   le modèle 3D est lent ou ne se charge pas (réseau mobile, CDN indisponible).
   ===================================================================== */
(function () {
    'use strict';

    function unlockScrollIfStuck() {
        if (document.body.style.overflow === 'hidden') {
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
        }
    }

    // L'intro dure ~6 s après 'loaderFinished' : au-delà, la page doit défiler.
    document.addEventListener('loaderFinished', function () {
        setTimeout(unlockScrollIfStuck, 9000);
    });

    // Dernier recours : si l'intro n'a jamais pu se terminer.
    window.addEventListener('load', function () {
        setTimeout(unlockScrollIfStuck, 30000);
    });

    // Si la scène 3D n'a pas pris la main (échec de chargement), c'est ici
    // que l'overlay du loader est retiré dès que l'on quitte le haut de page.
    window.addEventListener('scroll', function () {
        if (window.__sceneReady) return;
        var loader = document.querySelector('.loader');
        if (!loader) return;
        loader.style.display = window.scrollY > 40 ? 'none' : '';
    }, { passive: true });
})();

// main.js - désobfusqué

document.addEventListener('DOMContentLoaded', function() {

    // =========================================================
    // 1. VIDÉOS DES PROJETS
    //    Avant : chaque clic téléchargeait la vidéo entière via fetch()
    //    (blob), et un préchargement de TOUTES les vidéos démarrait après
    //    10 s. Sur téléphone, cela saturait réseau et mémoire (page qui ne
    //    répond plus, clics sans effet) et entrait en conflit avec le
    //    gestionnaire de clic plus bas. La vidéo est maintenant chargée
    //    une seule fois, au clic, par le gestionnaire du bloc "hudCards".
    // =========================================================

    // =========================================================
    // 2. CONSERVATION DE TES LIENS CLIQUABLES (Panels & Images)
    // =========================================================
    const _0x419608 = document.querySelectorAll('.panel-2d--clickable');
    const _0x282064 = document.querySelectorAll('.neon-circle-image--clickable');
    const _0x177404 = [..._0x419608, ..._0x282064];

    _0x177404.forEach(_0x5c78b9 => {
        _0x5c78b9.addEventListener('click', () => {
            const _0x273173 = _0x5c78b9.dataset.href;
            if (_0x273173) {
                console.log('Ouverture de : ' + _0x273173);
                window.open(_0x273173, '_blank');
            }
        });
    });

});

document.addEventListener('DOMContentLoaded', () => {
    const originalVideo = document.getElementById('bg-video-z1');
    const loopBuffer = document.getElementById('loop-buffer');

    if (originalVideo && loopBuffer) {
        // 1. On clone l'élément vidéo existant (et ses enfants <source>)
        const clonedVideo = originalVideo.cloneNode(true);

        // 2. On retire l'ID (un ID doit être unique) et on ajoute ta classe CSS
        clonedVideo.removeAttribute('id');
        clonedVideo.classList.add('clone-video');

        // 3. On force l'autoplay sur ce clone
        clonedVideo.autoplay = true;

        // 4. On l'insère au tout début de la section loop-buffer
        loopBuffer.insertBefore(clonedVideo, loopBuffer.firstChild);
    }
});

const hudCards=document.querySelectorAll('.hud-card'),screenWrapper=document.getElementById('tactical-wrapper'),contentLayer=document.getElementById('tactical-content-layer'),screenImg=document.getElementById('screen-img'),screenVideo=document.getElementById('screen-video'),screenTitle=document.getElementById('screen-title'),screenDesc=document.getElementById('screen-desc'),screenLink=document.getElementById('screen-link');
function triggerGlitch() {
 contentLayer&&(contentLayer.classList.remove('glitch-anim'),void contentLayer.offsetWidth,contentLayer.classList.add('glitch-anim'));

}
function closeTacticalScreen() {
 if(screenWrapper)screenWrapper.classList.remove('active-mode');
 if(contentLayer)contentLayer.style.display='none';
 if(screenVideo)screenVideo.pause();
 hudCards.forEach(_0x1fb1a5=>_0x1fb1a5.classList.remove('active'));

}
function openTacticalScreen() {
 if(screenWrapper)screenWrapper.classList.add('active-mode');
 if(contentLayer)contentLayer.style.display='block';

}
hudCards.length>0x0&&(closeTacticalScreen(),hudCards.forEach(_0x723192=> {
 _0x723192.addEventListener('click',()=> {
 if(_0x723192.classList.contains('active')) {
 closeTacticalScreen();
 return;

 }
 hudCards.forEach(_0x4798f4=>_0x4798f4.classList.remove('active')),_0x723192.classList.add('active'),openTacticalScreen();
 const _0x5b4f48=_0x723192.dataset.type,_0x54b67f=_0x723192.dataset.src,_0x5dc92b=_0x723192.dataset.title,_0x250422=_0x723192.dataset.desc,_0xf01b6f=_0x723192.dataset.link;
 triggerGlitch(),setTimeout(()=> {
 if(screenTitle)screenTitle.innerText=_0x5dc92b;
 if(screenDesc)screenDesc.innerHTML=_0x250422;
 screenLink&&(_0xf01b6f?(screenLink.style.display='inline-block',screenLink.href=_0xf01b6f):screenLink.style.display='none'),_0x5b4f48==='video'?(screenImg&&(screenImg.style.display='block',screenImg.src='ref/chargement.png'),screenVideo&&(screenVideo.style.display='none',screenVideo.pause(),screenVideo.src=_0x54b67f,screenVideo.load(),screenVideo.oncanplaythrough=()=> {
 console.log('Vidéo prête (buffer ok) -> Lecture');
 if(screenImg)screenImg.style.display='none';
 screenVideo.style.display='block',screenVideo.play().catch(_0x36a4e0=>console.error('Erreur lecture auto:',_0x36a4e0)),screenVideo.oncanplaythrough=null;

 })):(screenVideo&&(screenVideo.pause(),screenVideo.style.display='none'),screenImg&&(screenImg.style.display='block',screenImg.src=_0x54b67f));

 },0x64);

 });

}));
const expandButtons=document.querySelectorAll('.cyber-btn-expand');
expandButtons.forEach(_0x5386c2=> {
 _0x5386c2.addEventListener('click',()=> {
 _0x2bd820=_0x5386c2.dataset.target,_0x353674=document.getElementById(_0x2bd820);
 if(_0x353674) {
 _0x353674.classList.toggle('open');
 const _0x19a280=_0x5386c2.querySelector('.btn-text');
 if(_0x353674.classList.contains('open')) {
 if(_0x19a280)_0x19a280.innerText='CLOSE';
 _0x5386c2.style.borderColor='#fff';

 }
 else {
 if(_0x19a280)_0x19a280.innerText=_0x2bd820==='log-2'?'ACCESS_REPORT_DATA':'ACCESS_REPORT';
 _0x5386c2.style.borderColor='';

 }

 }

 });

});
/* =====================================================================
   BLOC REECRIT PROPREMENT (corrections de bugs)
   - Avant : tout ce bloc etait imbrique dans navLinks.forEach(...) et
     s'executait donc une fois PAR lien de navigation.
   - Avant : le bouton des certificats lisait .term-status (commente
     dans le HTML) -> erreur JS. Les certificats sont desormais sur
     skills.html (voir skills.js).
   - La modale des skills a quitte index.html (voir skills.html).
   ===================================================================== */

/* ---------- 1. Navigation : masque le loader au clic ---------- */
(function () {
    const navLinks = document.querySelectorAll('#main-nav a');
    const loaderElement = document.querySelector('.loader');
    const textContainer = document.querySelector('.text-container');

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (textContainer) {
                textContainer.style.display = 'none';
                textContainer.style.opacity = '0';
            }
            if (loaderElement) loaderElement.style.display = 'none';
            document.body.style.overflow = 'auto';
        });
    });
})();

/* ---------- 2. Apparition progressive des blocs ---------- */
/* Classes concernees (les anciennes .neural-node, .skill-card,
   .domain-card, .cert-node-container ne sont plus dans index.html). */
(function () {
    const targets = document.querySelectorAll(
        '.mission-file, .edu-item, .edu-cta, .see-all-cta, .ref-card, .contact-terminal'
    );
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry, i) => {
            if (!entry.isIntersecting) return;
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, i * 150);
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.3 });

    targets.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        observer.observe(el);
    });
})();

/* ---------- 3. Video de fond : pause hors ecran ---------- */
(function () {
    const bgVideo = document.getElementById('bg-video-z1');
    const zone1 = document.getElementById('zone-1');
    if (!bgVideo || !zone1) return;

    new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) bgVideo.pause();
            else bgVideo.play().catch(() => console.log('Lecture auto bloquee par le navigateur'));
        });
    }, { threshold: 0 }).observe(zone1);
})();

/* ---------- 4. Effet 3D sur le terminal de contact ---------- */
(function () {
    const terminal = document.querySelector('.contact-terminal');
    if (!terminal) return;
    const intensity = 5;

    terminal.addEventListener('mousemove', e => {
        const r = terminal.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        terminal.style.transform =
            'perspective(1000px) rotateX(' + (py * intensity * -2) + 'deg) rotateY(' + (px * intensity * 2) + 'deg) scale(1.02)';
    });
    terminal.addEventListener('mouseenter', () => { terminal.style.transition = 'none'; });
    terminal.addEventListener('mouseleave', () => {
        terminal.style.transition = 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)';
        terminal.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
})();

/* ---------- 5. Boucle : retour en haut depuis le buffer ---------- */
(function () {
    const buffer = document.getElementById('loop-buffer');
    if (!buffer) return;

    new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
                document.documentElement.style.scrollSnapType = 'none';
                window.scrollTo(0, 0);
                setTimeout(() => { document.documentElement.style.scrollSnapType = 'y mandatory'; }, 50);
            }
        });
    }, { threshold: 0.6 }).observe(buffer);
})();

/* ---------- 6. Scroll-spy : lien actif dans la nav ---------- */
(function () {
    const links = document.querySelectorAll('#main-nav ul li a');
    const sections = document.querySelectorAll('section[id]');
    if (!links.length || !sections.length) return;

    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            links.forEach(a => {
                a.classList.toggle('active-link', a.getAttribute('href') === '#' + id);
            });
        });
    }, { root: null, rootMargin: '0px', threshold: 0.3 });

    sections.forEach(sec => spy.observe(sec));
})();

/* ---------- 7. Projects : scroller (fleches, barre de progression, glisser) ---------- */
(function () {
    const scroller = document.getElementById('project-scroller');
    const prev = document.getElementById('scroller-prev');
    const next = document.getElementById('scroller-next');
    const bar = document.getElementById('scroller-progress-bar');
    if (!scroller) return;

    function stepSize() {
        const card = scroller.querySelector('.hud-card');
        return card ? card.getBoundingClientRect().width + 15 : 200;
    }

    function update() {
        const max = scroller.scrollWidth - scroller.clientWidth;
        const ratio = max > 0 ? scroller.scrollLeft / max : 0;
        if (prev) prev.disabled = scroller.scrollLeft <= 2;
        if (next) next.disabled = scroller.scrollLeft >= max - 2;
        if (bar && scroller.scrollWidth > 0) {
            const w = Math.min(100, (scroller.clientWidth / scroller.scrollWidth) * 100);
            bar.style.width = w + '%';
            bar.style.transform = 'translateX(' + (ratio * ((100 - w) / w) * 100) + '%)';
        }
    }

    function go(dir) {
        scroller.scrollBy({ left: dir * stepSize() * 2, behavior: 'smooth' });
        if (next) next.classList.add('used');
    }

    /* Largeur du bandeau (desktop) = 4 panels pleins + une zone de fondu.
       Le bouton de défilement se place donc juste après le 4e panel. */
    const stripMain = scroller.closest('.scroller-main');
    function sizeStrip() {
        if (!stripMain) return;
        const card = scroller.querySelector('.hud-card');
        if (!card || window.matchMedia('(max-width: 768px)').matches) {
            stripMain.style.removeProperty('--strip-w');
            stripMain.style.removeProperty('--fade-w');
            return;
        }
        const cardW = card.getBoundingClientRect().width + 15;   // largeur + espace entre panels
        const fadeW = Math.round(cardW * 0.9);
        stripMain.style.setProperty('--fade-w', fadeW + 'px');
        stripMain.style.setProperty('--strip-w', Math.round(18 + cardW * 4) + 'px');
        update();
    }
    window.addEventListener('resize', sizeStrip);
    window.addEventListener('load', sizeStrip);
    sizeStrip();

    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();

    /* Glisser a la souris (le clic sur une carte reste possible) */
    let down = false, startX = 0, startLeft = 0, dragged = false;
    scroller.addEventListener('mousedown', e => {
        down = true; dragged = false;
        startX = e.pageX; startLeft = scroller.scrollLeft;
    });
    window.addEventListener('mousemove', e => {
        if (!down) return;
        const dx = e.pageX - startX;
        if (Math.abs(dx) > 5) dragged = true;
        if (dragged) scroller.scrollLeft = startLeft - dx;
    });
    window.addEventListener('mouseup', () => { down = false; });
    scroller.addEventListener('click', e => {
        if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; }
    }, true);
})();

const footer = document.querySelector('.cinematic-footer .copyright');  // le blocage de scroll se fait au niveau du copyright
let footerLocked = false;

if (footer) {
    const footerObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio > 0.5 && !footerLocked) {
                footerLocked = true;
                document.documentElement.style.overflow = 'hidden';
                setTimeout(() => {
                    document.documentElement.style.overflow = '';
                }, 500);
            } else if (!entry.isIntersecting) {
                footerLocked = false; // on quitte le copyright -> rearme le piege
            }
        });
    }, { threshold: 0.5 });

    footerObserver.observe(footer);
}

/* Affiche les "+" fixes seulement après la fin du loader */
document.addEventListener('loaderFinished', () => {
    document.body.classList.add('loader-done');
});

/* =====================================================
   More Projects : contrôles manuels (scroll)
   - Cappe la hauteur du marquee à celle de la grille Main
     (afin d'afficher 2 cartes comme la grille en montre 2)
   - Plus de duplication : l'utilisateur scrolle lui-même
   ===================================================== */
(function () {
    function fitMoreMarquee() {
        const mainGrid    = document.querySelector('.projects-main-grid');
        const moreMarquee = document.querySelector('.projects-more-marquee');
        if (!mainGrid || !moreMarquee) return;

        const mainH = mainGrid.getBoundingClientRect().height;
        if (mainH < 10) return;                        // pas encore rendu

        const isMobile = window.matchMedia('(max-width: 900px)').matches;
        const h = isMobile ? Math.min(mainH, 180) : mainH;
        moreMarquee.style.maxHeight = h + 'px';
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fitMoreMarquee);
    } else {
        fitMoreMarquee();
    }
    window.addEventListener('load', fitMoreMarquee);
    window.addEventListener('resize', fitMoreMarquee);

    if (window.ResizeObserver) {
        const mainGrid = document.querySelector('.projects-main-grid');
        if (mainGrid) new ResizeObserver(fitMoreMarquee).observe(mainGrid);
    }
})();
