/* ══════════════════════════════════════════════════
   MONOLITH — Hero Module
   Pseudo-3D rotation, parallax, entrance animations
   ══════════════════════════════════════════════════ */

const Hero = (() => {
    'use strict';

    // DOM refs
    let productWrapper = null;
    let heroBg = null;
    let heroSection = null;

    // State
    let isDesktop = true;
    let rafId = null;
    let targetRotateX = 0;
    let targetRotateY = 0;
    let currentRotateX = 0;
    let currentRotateY = 0;

    /**
     * Initialize hero module
     */
    async function init() {
        productWrapper = document.getElementById('hero-product-wrapper');
        heroBg = document.getElementById('hero-bg');
        heroSection = document.getElementById('hero');

        if (!productWrapper || !heroSection) return;

        isDesktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        if (isDesktop) {
            initMouseTracking();
        }

        await Animations.waitForGSAP();
        playEntranceAnimation();

        window.addEventListener('resize', handleResize);
    }

    /**
     * Mouse tracking for pseudo-3D
     */
    function initMouseTracking() {
        heroSection.addEventListener('mousemove', handleMouseMove);
        heroSection.addEventListener('mouseleave', handleMouseLeave);
        startLerp();
    }

    /**
     * Handle mouse movement — compute rotation
     */
    function handleMouseMove(e) {
        const rect = heroSection.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Normalized -1 to 1
        const normalizedX = (e.clientX - centerX) / (rect.width / 2);
        const normalizedY = (e.clientY - centerY) / (rect.height / 2);

        // Max rotation degrees
        const maxRotation = 12;
        targetRotateY = normalizedX * maxRotation;
        targetRotateX = -normalizedY * (maxRotation * 0.6);

        // Parallax on background
        if (heroBg) {
            const bgX = normalizedX * 15;
            const bgY = normalizedY * 10;
            heroBg.style.transform = `translate(${bgX}px, ${bgY}px)`;
        }
    }

    /**
     * Reset on mouse leave
     */
    function handleMouseLeave() {
        targetRotateX = 0;
        targetRotateY = 0;

        if (heroBg) {
            heroBg.style.transform = 'translate(0, 0)';
        }
    }

    /**
     * Smooth interpolation loop for 3D rotation
     */
    function startLerp() {
        const lerpFactor = 0.08;

        function update() {
            currentRotateX += (targetRotateX - currentRotateX) * lerpFactor;
            currentRotateY += (targetRotateY - currentRotateY) * lerpFactor;

            if (productWrapper) {
                productWrapper.style.transform = 
                    `rotateX(${currentRotateX.toFixed(2)}deg) rotateY(${currentRotateY.toFixed(2)}deg)`;
            }

            rafId = requestAnimationFrame(update);
        }

        update();
    }

    /**
     * GSAP entrance animation
     */
    function playEntranceAnimation() {
        // Set initial states BEFORE timeline starts (critical order)
        gsap.set('.hero__title-line', { y: 30, opacity: 0 });
        gsap.set('#hero-description', { y: 20, opacity: 0 });

        const tl = gsap.timeline({ delay: 0.3 });

        // Product image
        tl.to('#hero-product-wrapper', {
            opacity: 1,
            duration: 1.2,
            ease: 'power3.out',
        });

        // Label
        tl.to('#hero-label', {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
        }, '-=0.8');

        // Title lines stagger
        tl.to('.hero__title-line', {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
        }, '-=0.5');

        // Description
        tl.to('#hero-description', {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
        }, '-=0.3');

        // Scroll hint
        tl.to('#hero-scroll-hint', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.2');

        // After entrance, add floating effect (desktop only)
        if (isDesktop) {
            tl.add(() => {
                productWrapper.classList.add('hero__product-wrapper--float');
            });
        }
    }

    /**
     * Handle resize
     */
    function handleResize() {
        const wasDesktop = isDesktop;
        isDesktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        if (wasDesktop && !isDesktop) {
            // Switched to mobile — remove tracking
            heroSection.removeEventListener('mousemove', handleMouseMove);
            heroSection.removeEventListener('mouseleave', handleMouseLeave);
            if (rafId) cancelAnimationFrame(rafId);
            productWrapper.style.transform = 'none';
            productWrapper.classList.remove('hero__product-wrapper--float');
        } else if (!wasDesktop && isDesktop) {
            initMouseTracking();
            productWrapper.classList.add('hero__product-wrapper--float');
        }
    }

    return { init };
})();
