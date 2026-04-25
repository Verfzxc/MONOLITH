/* ══════════════════════════════════════════════════
   MONOLITH — Customization Module
   Color switching for backpack
   ══════════════════════════════════════════════════ */

const Customization = (() => {
    'use strict';

    // Configuration
    const colorData = {
        black: {
            image: 'assets/images/backpack-black.png',
            name: 'Obsidian',
        },
        navy: {
            image: 'assets/images/backpack-navy.png',
            name: 'Deep Navy',
        },
        olive: {
            image: 'assets/images/backpack-olive.png',
            name: 'Military',
        },
        burgundy: {
            image: 'assets/images/backpack-burgundy.png',
            name: 'Burgundy',
        },
    };

    // State
    let activeColor = 'black';

    // DOM refs
    let swatches = [];
    let previewImg = null;

    /**
     * Initialize customization
     */
    function init() {
        swatches = document.querySelectorAll('.color-swatch');
        previewImg = document.getElementById('customize-img');

        if (!swatches.length || !previewImg) return;

        swatches.forEach((swatch) => {
            swatch.addEventListener('click', handleSwatchClick);
        });

        // Preload images
        preloadImages();

        // Scroll reveal
        initScrollReveal();
    }

    /**
     * Handle color swatch click
     */
    function handleSwatchClick(e) {
        const color = e.currentTarget.dataset.color;
        if (color === activeColor) return;

        switchColor(color);
    }

    /**
     * Switch backpack color
     */
    function switchColor(newColor) {
        const data = colorData[newColor];
        if (!data) return;

        // Update swatch states
        swatches.forEach((swatch) => {
            swatch.classList.toggle('color-swatch--active', swatch.dataset.color === newColor);
        });

        // Always update source immediately if gsap is not available or hasn't loaded
        if (!window.gsap) {
            previewImg.src = data.image;
            previewImg.alt = `Рюкзак MONOLITH — ${data.name}`;
            activeColor = newColor;
            return;
        }

        // Animate image change
        gsap.to(previewImg, {
            opacity: 0,
            scale: 0.95,
            duration: 0.25,
            ease: 'power2.in',
            onComplete: () => {
                previewImg.src = data.image;
                previewImg.alt = `Рюкзак MONOLITH — ${data.name}`;

                gsap.to(previewImg, {
                    opacity: 1,
                    scale: 1,
                    duration: 0.4,
                    ease: 'power3.out',
                });
            },
        });

        activeColor = newColor;
    }

    /**
     * Preload all color images
     */
    function preloadImages() {
        Object.values(colorData).forEach(({ image }) => {
            const img = new Image();
            img.src = image;
        });
    }

    /**
     * Scroll reveal
     */
    function initScrollReveal() {
        if (!window.gsap || !window.ScrollTrigger) return;

        const preview = document.getElementById('customize-preview');
        const options = document.querySelector('.customize__options');

        if (preview) {
            gsap.from(preview, {
                scrollTrigger: {
                    trigger: preview,
                    start: 'top 80%',
                    toggleActions: 'play none none none',
                },
                x: -40,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
            });
        }

        if (options) {
            gsap.from(options, {
                scrollTrigger: {
                    trigger: options,
                    start: 'top 80%',
                    toggleActions: 'play none none none',
                },
                x: 40,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
                delay: 0.15,
            });
        }
    }

    return { init };
})();
