/* ══════════════════════════════════════════════════
   MONOLITH — Main Entry Point
   Initializes all modules, handles global UI
   ══════════════════════════════════════════════════ */

const App = (() => {
    'use strict';

    /**
     * Initialize the application
     */
    async function init() {
        // Set footer year
        setFooterYear();

        // Initialize global UI
        initMobileMenu();
        initSmoothScroll();
        initBuyButton();

        // Initialize modules (order matters)
        await Animations.init();

        // 3D backpack — only if Three.js loaded
        if (window.THREE && typeof Backpack3D !== 'undefined') {
            Backpack3D.init();
        }

        Hero.init();
        Hotspots.init();
        Scenarios.init();
        Customization.init();

        // CTA section scroll reveal
        initCTAReveal();

        // Dismiss drag hint after 4 s
        setTimeout(() => {
            const hint = document.getElementById('backpack-3d-hint');
            if (hint) hint.classList.add('backpack-3d-hint--hidden');
        }, 4000);
    }

    /**
     * Set current year in footer
     */
    function setFooterYear() {
        const yearEl = document.getElementById('footer-year');
        if (yearEl) {
            yearEl.textContent = new Date().getFullYear();
        }
    }

    /**
     * Mobile hamburger menu toggle
     */
    function initMobileMenu() {
        const burger = document.getElementById('nav-burger');
        const mobileMenu = document.getElementById('mobile-menu');
        const mobileLinks = document.querySelectorAll('.mobile-menu__link');

        if (!burger || !mobileMenu) return;

        burger.addEventListener('click', () => {
            const isOpen = mobileMenu.classList.contains('mobile-menu--open');

            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        // Close menu when clicking a link
        mobileLinks.forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        function openMenu() {
            mobileMenu.classList.add('mobile-menu--open');
            burger.classList.add('nav__burger--open');
            document.body.style.overflow = 'hidden';
        }

        function closeMenu() {
            mobileMenu.classList.remove('mobile-menu--open');
            burger.classList.remove('nav__burger--open');
            document.body.style.overflow = '';
        }
    }

    /**
     * Smooth scroll for anchor links
     */
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', (e) => {
                const targetId = anchor.getAttribute('href');
                if (targetId === '#') return;

                const targetEl = document.querySelector(targetId);
                if (!targetEl) return;

                e.preventDefault();

                const navHeight = document.getElementById('main-nav')?.offsetHeight || 0;
                const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth',
                });
            });
        });
    }

    /**
     * Buy button mock action
     */
    function initBuyButton() {
        const buyBtn = document.getElementById('cta-buy-btn');
        const toast = document.getElementById('toast');

        if (!buyBtn || !toast) return;

        buyBtn.addEventListener('click', () => {
            // Show toast
            toast.classList.add('toast--show');

            // Button feedback
            buyBtn.textContent = '✓ Добавлено';
            buyBtn.style.pointerEvents = 'none';

            // Hide toast after 3 seconds
            setTimeout(() => {
                toast.classList.remove('toast--show');
            }, 3000);

            // Reset button
            setTimeout(() => {
                buyBtn.innerHTML = `
                    <span>Добавить в корзину</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                `;
                buyBtn.style.pointerEvents = '';
            }, 3500);
        });
    }

    /**
     * CTA section reveal
     */
    function initCTAReveal() {
        if (!window.gsap || !window.ScrollTrigger) return;

        const pricing = document.querySelector('.cta__pricing');
        const guarantees = document.querySelector('.cta__guarantees');

        if (pricing) {
            gsap.from(pricing, {
                scrollTrigger: {
                    trigger: pricing,
                    start: 'top 85%',
                    toggleActions: 'play none none none',
                },
                y: 30,
                opacity: 0,
                duration: 0.6,
                ease: 'power3.out',
            });
        }

        if (guarantees) {
            gsap.from(guarantees, {
                scrollTrigger: {
                    trigger: guarantees,
                    start: 'top 90%',
                    toggleActions: 'play none none none',
                },
                y: 20,
                opacity: 0,
                duration: 0.5,
                ease: 'power3.out',
                delay: 0.2,
            });
        }
    }

    return { init };
})();

// ─── Boot ───
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
