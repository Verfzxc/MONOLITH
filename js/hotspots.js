/* ══════════════════════════════════════════════════
   MONOLITH — Hotspots Module
   Connects interactive points to 3D backpack rotation
   ══════════════════════════════════════════════════ */

const Hotspots = (() => {
    'use strict';

    let activeHotspot = null;
    let hotspots      = [];
    let cards         = [];

    /* ─────────────────────────────────────────────
       PUBLIC: init
    ───────────────────────────────────────────── */
    function init() {
        hotspots = document.querySelectorAll('.hotspot');
        cards    = document.querySelectorAll('.feature-card');

        if (!hotspots.length || !cards.length) return;

        hotspots.forEach((hs) => hs.addEventListener('click', onHotspotClick));
        cards.forEach((c)  => c.addEventListener('click', onCardClick));

        initScrollReveal();

        // Activate first hotspot after reveals complete
        setTimeout(() => setActive('usb'), 120);
    }

    /* ─────────────────────────────────────────────
       EVENT HANDLERS
    ───────────────────────────────────────────── */
    function onHotspotClick(e) {
        setActive(e.currentTarget.dataset.hotspot);
    }

    function onCardClick(e) {
        setActive(e.currentTarget.dataset.card);
    }

    const POSITIONS = {
        'usb': { // Left view
            'usb': {top: '45%', left: '40%'}, 
            'antitheft': {top: '25%', left: '75%'},
            'pocket': {top: '65%', left: '70%'},
            'waterproof': {top: '75%', left: '30%'}
        },
        'antitheft': { // Back view
            'usb': {top: '40%', left: '25%'}, 
            'antitheft': {top: '65%', left: '50%'},
            'pocket': {top: '35%', left: '75%'},
            'waterproof': {top: '15%', left: '45%'}
        },
        'pocket': { // Right view
            'usb': {top: '65%', left: '25%'}, 
            'antitheft': {top: '25%', left: '35%'},
            'pocket': {top: '45%', left: '55%'},
            'waterproof': {top: '75%', left: '80%'}
        },
        'waterproof': { // Front view
            'usb': {top: '38%', left: '72%'}, 
            'antitheft': {top: '15%', left: '45%'},
            'pocket': {top: '60%', left: '28%'},
            'waterproof': {top: '75%', left: '58%'}
        }
    };

    function updateHotspotPositions(viewId) {
        const viewPositions = POSITIONS[viewId];
        if (!viewPositions) return;
        
        hotspots.forEach(h => {
            const hId = h.dataset.hotspot;
            if (viewPositions[hId]) {
                h.style.top = viewPositions[hId].top;
                h.style.left = viewPositions[hId].left;
            }
        });
    }

    /* ─────────────────────────────────────────────
       SET ACTIVE — main logic
    ───────────────────────────────────────────── */
    function setActive(id) {
        // Deactivate all
        hotspots.forEach((h) => h.classList.remove('hotspot--active'));
        cards.forEach((c)    => c.classList.remove('feature-card--active'));

        const targetHotspot = document.querySelector(`[data-hotspot="${id}"]`);
        const targetCard    = document.querySelector(`[data-card="${id}"]`);

        if (targetHotspot) {
            targetHotspot.classList.add('hotspot--active');

            // ── Update Image & Points ──
            updateHotspotPositions(id);
            const newSrc = targetHotspot.dataset.image;
            const backpackImg = document.getElementById('features-backpack-img');
            
            if (backpackImg && newSrc && backpackImg.dataset.activeSrc !== newSrc) {
                backpackImg.dataset.activeSrc = newSrc;
                if (window.gsap) {
                    gsap.to(backpackImg, {
                        opacity: 0,
                        duration: 0.2,
                        onComplete: () => {
                            backpackImg.setAttribute('src', newSrc);
                            gsap.to(backpackImg, { opacity: 1, duration: 0.2 });
                        }
                    });
                } else {
                    backpackImg.setAttribute('src', newSrc);
                }
            }
        }

        if (targetCard) {
            targetCard.classList.add('feature-card--active');
            animateCardIn(targetCard);

            // Smooth scroll on mobile
            if (window.innerWidth <= 1024) {
                setTimeout(() => {
                    targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 150);
            }
        }

        activeHotspot = id;
    }

    /* ─────────────────────────────────────────────
       CARD CONTENT ANIMATION
    ───────────────────────────────────────────── */
    function animateCardIn(card) {
        if (!window.gsap) return;

        const text  = card.querySelector('.feature-card__text');
        const specs = card.querySelector('.feature-card__specs');

        if (text) {
            gsap.fromTo(text,
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', delay: 0.05 }
            );
        }
        if (specs) {
            gsap.fromTo(specs,
                { opacity: 0, y: 6 },
                { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', delay: 0.15 }
            );
        }
    }

    /* ─────────────────────────────────────────────
       SCROLL REVEAL
    ───────────────────────────────────────────── */
    function initScrollReveal() {
        if (!window.gsap || !window.ScrollTrigger) {
            // Fallback — make cards visible immediately
            cards.forEach((c) => { c.style.opacity = '0.45'; });
            return;
        }

        // 3D container entrance
        const wrapper = document.getElementById('features-backpack');
        if (wrapper) {
            gsap.from(wrapper, {
                scrollTrigger: {
                    trigger: wrapper,
                    start: 'top 85%',
                    toggleActions: 'play none none none',
                    once: true,
                },
                scale: 0.92,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
            });
        }

        // Cards stagger — fromTo guarantees final visible state
        const cardsContainer = document.querySelector('.features__cards');
        if (cardsContainer) {
            gsap.fromTo('.feature-card',
                { opacity: 0, x: 30 },
                {
                    scrollTrigger: {
                        trigger: cardsContainer,
                        start: 'top 85%',
                        toggleActions: 'play none none none',
                        once: true,
                    },
                    opacity: 0.45,
                    x: 0,
                    duration: 0.5,
                    stagger: 0.08,
                    ease: 'power3.out',
                }
            );
        }
    }

    return { init };
})();
