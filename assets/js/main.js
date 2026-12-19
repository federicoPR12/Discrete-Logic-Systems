/* ============================================================
   1. THREE.JS NETWORK GRAPH (Hero Background)
   ============================================================ */
/* Only load the 3D library on larger screens where motion is allowed.
   Phones get the plain dark background, which keeps the page fast. */
(function loadHero() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || window.innerWidth < 800) return;
    const s = document.createElement('script');
    s.src = 'assets/vendor/three.min.js';
    s.async = true;
    s.onload = startHero;
    document.body.appendChild(s);
})();

function startHero() {
    const canvas  = document.getElementById('hero-canvas');
    const W       = window.innerWidth;
    const H       = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 1000);
    camera.position.z = 20;

    const group = new THREE.Group();
    scene.add(group);

    /* Nodes */
    const NODE_COUNT  = 60;
    const nodeGeo     = new THREE.SphereGeometry(0.11, 8, 8);
    const nodeData    = [];

    for (let i = 0; i < NODE_COUNT; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi   = Math.acos(2 * Math.random() - 1);
        const r     = 4.5 + Math.random() * 7;

        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);

        const bright = 0.35 + Math.random() * 0.45;
        const col    = new THREE.Color().setHSL(0.54, 1.0, bright);
        const mat    = new THREE.MeshBasicMaterial({ color: col });
        const mesh   = new THREE.Mesh(nodeGeo, mat);
        mesh.position.set(x, y, z);
        group.add(mesh);
        nodeData.push({ mesh, phase: Math.random() * Math.PI * 2 });
    }

    /* Edges */
    const EDGE_DIST = 5.8;
    const edgeMat   = new THREE.LineBasicMaterial({
        color: 0x00c8ff, transparent: true, opacity: 0.1
    });

    for (let i = 0; i < nodeData.length; i++) {
        for (let j = i + 1; j < nodeData.length; j++) {
            const a    = nodeData[i].mesh.position;
            const b    = nodeData[j].mesh.position;
            const dist = a.distanceTo(b);
            if (dist < EDGE_DIST) {
                const geo  = new THREE.BufferGeometry().setFromPoints([a.clone(), b.clone()]);
                const line = new THREE.Line(geo, edgeMat.clone());
                line.material.opacity = (1 - dist / EDGE_DIST) * 0.15;
                group.add(line);
            }
        }
    }

    /* Mouse parallax */
    let mx = 0, my = 0;
    document.addEventListener('mousemove', e => {
        mx = (e.clientX / window.innerWidth  - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    /* Resize */
    window.addEventListener('resize', () => {
        const nw = window.innerWidth, nh = window.innerHeight;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
    });

    /* Animate only while the hero is on screen, to save battery and CPU */
    let heroVisible = true;
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; })
        .observe(document.getElementById('hero'));

    const clock = new THREE.Clock();
    (function tick() {
        requestAnimationFrame(tick);
        if (!heroVisible || document.hidden) return;
        const t = clock.getElapsedTime();

        group.rotation.y = t * 0.035 + mx * 0.12;
        group.rotation.x = my * 0.07;

        nodeData.forEach(n => {
            const s = 1 + 0.28 * Math.sin(t * 1.6 + n.phase);
            n.mesh.scale.setScalar(s);
        });

        renderer.render(scene, camera);
    })();
}

/* ============================================================
   2. 3D CARD TILT (How It Works Steps)
   ============================================================ */
document.querySelectorAll('.step-card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const r  = card.getBoundingClientRect();
        const x  = (e.clientX - r.left)  / r.width  - 0.5;
        const y  = (e.clientY - r.top)   / r.height - 0.5;
        card.style.transition = 'border-color 0.3s, box-shadow 0.3s';
        card.style.transform  =
            `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.55s ease, border-color 0.3s, box-shadow 0.3s';
        card.style.transform  = 'perspective(900px) rotateY(0deg) rotateX(0deg) translateZ(0)';
    });
});

/* ============================================================
   3. STEP DETAIL TOGGLE
   ============================================================ */
function toggleStep(card) {
    const detail = card.querySelector('.step-detail');
    const isOpen = detail.classList.contains('open');
    document.querySelectorAll('.step-card').forEach(c => {
        c.querySelector('.step-detail').classList.remove('open');
        c.setAttribute('aria-expanded', 'false');
        c.querySelector('.step-hint').textContent = '+ show details';
    });
    if (!isOpen) {
        detail.classList.add('open');
        card.setAttribute('aria-expanded', 'true');
        card.querySelector('.step-hint').textContent = '- hide details';
    }
}

/* ============================================================
   COOKIE CONSENT
   ============================================================ */
function setCookieConsent(choice) {
    try { localStorage.setItem('dls_cookie_consent', choice); } catch (e) {}
    gtag('consent', 'update', { 'analytics_storage': choice === 'accepted' ? 'granted' : 'denied' });
    if (choice === 'declined') {
        // remove any Google Analytics cookies already set on this domain
        document.cookie.split(';').forEach(function (c) {
            var name = c.split('=')[0].trim();
            if (name.indexOf('_ga') === 0) {
                document.cookie = name + '=; Max-Age=0; path=/';
                document.cookie = name + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
            }
        });
    }
    document.getElementById('cookie-banner').classList.remove('show');
}
function openCookieSettings() {
    document.getElementById('cookie-banner').classList.add('show');
}
(function () {
    var saved = null;
    try { saved = localStorage.getItem('dls_cookie_consent'); } catch (e) {}
    if (!saved && navigator.globalPrivacyControl !== true) {
        document.getElementById('cookie-banner').classList.add('show');
    }
})();

/* ============================================================
   4. SCROLL FADE-UP
   ============================================================ */
const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });

document.querySelectorAll('.fade-up').forEach(el => io.observe(el));

/* ============================================================
   EVENT LISTENERS (replace inline onclick handlers so the
   Content Security Policy can forbid inline JavaScript)
   ============================================================ */
document.querySelectorAll('.step-card').forEach(card => {
    card.addEventListener('click', () => toggleStep(card));
    card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleStep(card); }
    });
});
document.getElementById('cookie-settings-btn').addEventListener('click', openCookieSettings);
document.getElementById('cookie-decline').addEventListener('click', () => setCookieConsent('declined'));
document.getElementById('cookie-accept').addEventListener('click', () => setCookieConsent('accepted'));

/* Clickjacking guard: refuse to run inside another site's frame */
if (window.top !== window.self) {
    document.body.innerHTML = '';
    window.top.location = window.self.location.href;
}
