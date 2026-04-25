/* ══════════════════════════════════════════════════
   MONOLITH — Scenarios Module
   Study / Work / Travel switching
   ══════════════════════════════════════════════════ */

const Scenarios = (() => {
    'use strict';

    // Configuration
    const scenarioData = {
        study: {
            image: 'assets/images/backpack-study.png',
            alt: 'Рюкзак для учёбы — ноутбук, тетради, канцелярия'
        },
        work: {
            image: 'assets/images/backpack-work.png',
            alt: 'Рюкзак для работы — ноутбук, планшет, документы'
        },
        travel: {
            image: 'assets/images/backpack-travel.png',
            alt: 'Рюкзак для путешествий — камера, паспорт, адаптер'
        }
    };

    // State
    let activeScenario = 'study';
    let isTransitioning = false;

    // DOM refs
    let tabs = [];
    let scenarioImg = null;
    let details = [];

    /**
     * Initialize scenarios
     */
    function init() {
        tabs = document.querySelectorAll('.scenarios__tab');
        scenarioImg = document.getElementById('scenarios-img');
        details = document.querySelectorAll('.scenario-detail');

        if (!tabs.length || !scenarioImg) return;

        tabs.forEach((tab) => {
            tab.addEventListener('click', handleTabClick);
        });

        // Preload scenario images
        preloadImages();

        // Scroll reveal
        initScrollReveal();
    }

    /**
     * Handle tab click
     */
    function handleTabClick(e) {
        const scenario = e.currentTarget.dataset.scenario;
        if (scenario === activeScenario || isTransitioning) return;

        switchScenario(scenario);
    }

    /**
     * Switch active scenario with GSAP animation
     */
    async function switchScenario(newScenario) {
        isTransitioning = true;

        const data = scenarioData[newScenario];
        if (!data) {
            isTransitioning = false;
            return;
        }

        // Update tab states
        tabs.forEach((tab) => {
            tab.classList.toggle('scenarios__tab--active', tab.dataset.scenario === newScenario);
        });

        // Get current active detail
        const currentDetail = document.querySelector('.scenario-detail--active');
        const newDetail = document.querySelector(`[data-detail="${newScenario}"]`);

        if (!window.gsap) {
            // Fallback without GSAP
            scenarioImg.src = data.image;
            scenarioImg.alt = data.alt;
            details.forEach((d) => d.classList.remove('scenario-detail--active'));
            if (newDetail) newDetail.classList.add('scenario-detail--active');
            isTransitioning = false;
            activeScenario = newScenario;
            return;
        }

        const tl = gsap.timeline();

        // Fade out image
        tl.to(scenarioImg, {
            opacity: 0,
            scale: 0.95,
            duration: 0.3,
            ease: 'power2.in',
        });

        // Fade out current detail
        if (currentDetail) {
            tl.to(currentDetail, {
                opacity: 0,
                y: -10,
                duration: 0.25,
                ease: 'power2.in',
            }, '<');
        }

        // Switch content
        tl.add(() => {
            scenarioImg.src = data.image;
            scenarioImg.alt = data.alt;

            details.forEach((d) => d.classList.remove('scenario-detail--active'));
            if (newDetail) newDetail.classList.add('scenario-detail--active');
        });

        // Fade in image
        tl.to(scenarioImg, {
            opacity: 1,
            scale: 1,
            duration: 0.5,
            ease: 'power3.out',
        });

        // Fade in new detail
        if (newDetail) {
            tl.fromTo(newDetail,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
                '<'
            );
        }

        tl.add(() => {
            isTransitioning = false;
            activeScenario = newScenario;
        });
    }

    /**
     * Preload scenario images
     */
    function preloadImages() {
        Object.values(scenarioData).forEach(({ image }) => {
            const img = new Image();
            img.src = image;
        });
    }

    /**
     * Scroll reveal
     */
    function initScrollReveal() {
        if (!window.gsap || !window.ScrollTrigger) return;

        const visual = document.getElementById('scenarios-visual');
        const info = document.getElementById('scenarios-info');

        if (visual) {
            gsap.from(visual, {
                scrollTrigger: {
                    trigger: visual,
                    start: 'top 80%',
                    toggleActions: 'play none none none',
                },
                x: -40,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
            });
        }

        if (info) {
            gsap.from(info, {
                scrollTrigger: {
                    trigger: info,
                    start: 'top 80%',
                    toggleActions: 'play none none none',
                },
                x: 40,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
                delay: 0.2,
            });
        }
    }

    return { init };
})();
