/* ══════════════════════════════════════════════════
   MONOLITH — Animations Module
   GSAP-powered scroll & entrance animations
   ══════════════════════════════════════════════════ */

const Animations = (() => {
    'use strict';

    let scrollTriggerInstances = [];

    /**
     * Wait for GSAP to be available
     */
    function waitForGSAP() {
        return new Promise((resolve) => {
            if (window.gsap && window.ScrollTrigger) {
                resolve();
                return;
            }
            
            let timeoutPassed = false;
            const timeout = setTimeout(() => {
                timeoutPassed = true;
                resolve(); // Resolve anyway to avoid blocking the site
            }, 2000);

            const check = setInterval(() => {
                if (window.gsap && window.ScrollTrigger) {
                    clearInterval(check);
                    clearTimeout(timeout);
                    resolve();
                } else if (timeoutPassed) {
                    clearInterval(check);
                }
            }, 50);
        });
    }

    /**
     * Register GSAP plugins
     */
    async function init() {
        await waitForGSAP();
        gsap.registerPlugin(ScrollTrigger);
        initSectionReveals();
        initAdvantageCards();
        initParallaxEffects();
        initNavScroll();
    }

    /**
     * Section header reveals on scroll
     */
    function initSectionReveals() {
        const sections = document.querySelectorAll('.features__header, .scenarios__header, .advantages__header, .customize__header, .cta__content');

        sections.forEach((section) => {
            const label = section.querySelector('.section-label');
            const title = section.querySelector('.section-title, .cta__title');
            const subtitle = section.querySelector('.section-subtitle, .cta__text');

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none none',
                }
            });

            if (label) {
                tl.from(label, {
                    y: 20,
                    opacity: 0,
                    duration: 0.6,
                    ease: 'power3.out',
                });
            }

            if (title) {
                tl.from(title, {
                    y: 30,
                    opacity: 0,
                    duration: 0.7,
                    ease: 'power3.out',
                }, '-=0.3');
            }

            if (subtitle) {
                tl.from(subtitle, {
                    y: 20,
                    opacity: 0,
                    duration: 0.5,
                    ease: 'power3.out',
                }, '-=0.3');
            }

            scrollTriggerInstances.push(tl.scrollTrigger);
        });
    }

    /**
     * Advantage cards stagger reveal
     * Uses fromTo to GUARANTEE cards are visible after animation,
     * regardless of whether ScrollTrigger fires on load or on scroll.
     */
    function initAdvantageCards() {
        const cards = document.querySelectorAll('.advantage-card');
        if (!cards.length) return;

        // Set initial invisible state explicitly
        gsap.set(cards, { opacity: 0, y: 50 });

        gsap.fromTo(cards,
            { opacity: 0, y: 50 },
            {
                scrollTrigger: {
                    trigger: '#advantages-grid',
                    start: 'top 88%',
                    toggleActions: 'play none none none',
                    once: true,
                    onEnter: () => {
                        // Fallback: force visible after 1s even if GSAP fails
                        setTimeout(() => {
                            cards.forEach((c) => {
                                if (parseFloat(getComputedStyle(c).opacity) < 0.5) {
                                    c.style.opacity = '1';
                                    c.style.transform = 'none';
                                }
                            });
                        }, 1200);
                    }
                },
                opacity: 1,
                y: 0,
                duration: 0.55,
                stagger: 0.09,
                ease: 'power3.out',
            }
        );
    }

    /**
     * Parallax background effects
     */
    function initParallaxEffects() {
        const heroBg = document.getElementById('hero-bg');
        if (heroBg) {
            gsap.to(heroBg, {
                scrollTrigger: {
                    trigger: '#hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 1,
                },
                y: 150,
                ease: 'none',
            });
        }

        const heroGlow = document.getElementById('hero-glow');
        if (heroGlow) {
            gsap.to(heroGlow, {
                scrollTrigger: {
                    trigger: '#hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 1,
                },
                y: 80,
                ease: 'none',
            });
        }
    }

    /**
     * Navbar scroll state
     */
    function initNavScroll() {
        const nav = document.getElementById('main-nav');
        if (!nav) return;

        ScrollTrigger.create({
            start: 'top -80',
            end: 99999,
            onUpdate: (self) => {
                if (self.direction === 1 && self.scroll() > 80) {
                    nav.classList.add('nav--scrolled');
                } else if (self.scroll() <= 80) {
                    nav.classList.remove('nav--scrolled');
                }
            }
        });
    }

    /**
     * Animate element in
     */
    function animateIn(element, options = {}) {
        if (!element || !window.gsap) return;

        const defaults = {
            y: 30,
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out',
            delay: 0,
        };

        const config = { ...defaults, ...options };
        return gsap.from(element, config);
    }

    /**
     * Animate element out
     */
    function animateOut(element, options = {}) {
        if (!element || !window.gsap) return;

        const defaults = {
            y: -20,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.in',
        };

        const config = { ...defaults, ...options };
        return gsap.to(element, config);
    }

    /**
     * Crossfade between two elements
     */
    function crossfade(outEl, inEl, duration = 0.4) {
        if (!window.gsap) return Promise.resolve();

        return new Promise((resolve) => {
            const tl = gsap.timeline({ onComplete: resolve });

            if (outEl) {
                tl.to(outEl, {
                    opacity: 0,
                    y: -15,
                    duration: duration * 0.5,
                    ease: 'power2.in',
                });
            }

            if (inEl) {
                tl.fromTo(inEl,
                    { opacity: 0, y: 20 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: duration,
                        ease: 'power3.out',
                    },
                    outEl ? '-=0.1' : 0
                );
            }
        });
    }

    /**
     * Refresh ScrollTrigger (e.g., after DOM changes)
     */
    function refresh() {
        if (window.ScrollTrigger) {
            ScrollTrigger.refresh();
        }
    }

    return {
        init,
        animateIn,
        animateOut,
        crossfade,
        refresh,
        waitForGSAP,
    };
})();
