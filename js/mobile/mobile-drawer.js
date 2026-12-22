/**
 * =============================================================================
 * MUNDO COMPUTER WEB - CONTROLADOR DE MENÚ LATERAL Y HEADER MULTIPLATAFORMA
 * Archivo: js/mobile/mobile-drawer.js
 * Incluye gestión accesible de foco (focus trap y retorno de foco)
 * =============================================================================
 */

(function () {
    'use strict';

    function initHeaderAndDrawer() {
        const menuBtn = document.getElementById('mobile-menu-btn');
        const closeBtn = document.getElementById('close-drawer-btn');
        const drawer = document.getElementById('mobile-drawer');
        const backdrop = document.getElementById('drawer-backdrop');
        const drawerPanel = document.getElementById('drawer-panel');
        const catalogToggle = document.getElementById('catalog-accordion-toggle');
        const catalogSubmenu = document.getElementById('catalog-submenu');
        const catalogArrow = document.getElementById('catalog-accordion-arrow');
        const searchToggle = document.getElementById('mobile-search-toggle');
        const mobileSearchBar = document.getElementById('mobile-search-bar');

        function getFocusableElements() {
            if (!drawerPanel) return [];
            return Array.from(drawerPanel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
                .filter(el => el.offsetParent !== null);
        }

        function openDrawer() {
            if (!drawer) return;

            if (mobileSearchBar && !mobileSearchBar.classList.contains('hidden')) {
                mobileSearchBar.classList.add('hidden');
            }

            drawer.classList.remove('pointer-events-none', 'invisible');
            drawer.setAttribute('aria-hidden', 'false');

            if (backdrop) {
                backdrop.classList.remove('opacity-0');
                backdrop.classList.add('opacity-100');
            }

            if (drawerPanel) {
                drawerPanel.classList.remove('-translate-x-full');
                drawerPanel.classList.add('translate-x-0');
            }

            if (menuBtn) {
                menuBtn.setAttribute('aria-expanded', 'true');
                menuBtn.setAttribute('aria-label', 'Cerrar menú de navegación');
            }

            document.body.style.overflow = 'hidden';

            // Enfocar el contenedor del panel sin activar bordes de foco sobre el primer enlace
            if (drawerPanel) {
                drawerPanel.focus({ preventScroll: true });
            }
        }

        function closeDrawer(restoreFocus = true) {
            if (!drawer) return;
            drawer.setAttribute('aria-hidden', 'true');

            if (backdrop) {
                backdrop.classList.remove('opacity-100');
                backdrop.classList.add('opacity-0');
            }

            if (drawerPanel) {
                drawerPanel.classList.remove('translate-x-0');
                drawerPanel.classList.add('-translate-x-full');
            }

            if (menuBtn) {
                menuBtn.setAttribute('aria-expanded', 'false');
                menuBtn.setAttribute('aria-label', 'Abrir menú de navegación');
                if (restoreFocus) menuBtn.focus();
            }

            setTimeout(() => {
                if (drawer && drawer.getAttribute('aria-hidden') === 'true') {
                    drawer.classList.add('pointer-events-none', 'invisible');
                }
            }, 300);

            document.body.style.overflow = '';
        }

        function toggleDrawer(e) {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            if (!drawer) return;
            const isOpen = drawer.getAttribute('aria-hidden') === 'false';
            if (isOpen) {
                closeDrawer(true);
            } else {
                openDrawer();
            }
        }

        if (menuBtn) menuBtn.addEventListener('click', toggleDrawer);
        if (closeBtn) closeBtn.addEventListener('click', () => closeDrawer(true));
        if (backdrop) backdrop.addEventListener('click', () => closeDrawer(true));

        // Escape y focus trap dentro del drawer abierto
        document.addEventListener('keydown', (e) => {
            if (!drawer || drawer.getAttribute('aria-hidden') !== 'false') return;

            if (e.key === 'Escape') {
                closeDrawer(true);
                return;
            }

            if (e.key === 'Tab') {
                const focusables = getFocusableElements();
                if (focusables.length === 0) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];

                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });

        if (drawer) {
            drawer.querySelectorAll('nav a').forEach(link => {
                link.addEventListener('click', () => closeDrawer(false));
            });
        }

        if (catalogToggle && catalogSubmenu) {
            catalogToggle.addEventListener('click', (e) => {
                e.preventDefault();
                const isExpanded = catalogSubmenu.classList.contains('open');

                if (isExpanded) {
                    catalogSubmenu.classList.remove('open');
                    catalogSubmenu.style.maxHeight = '0px';
                    if (catalogArrow) catalogArrow.classList.remove('rotate-90');
                    catalogToggle.setAttribute('aria-expanded', 'false');
                } else {
                    catalogSubmenu.classList.add('open');
                    catalogSubmenu.style.maxHeight = catalogSubmenu.scrollHeight + 'px';
                    if (catalogArrow) catalogArrow.classList.add('rotate-90');
                    catalogToggle.setAttribute('aria-expanded', 'true');
                }
            });
        }

        if (searchToggle && mobileSearchBar) {
            searchToggle.addEventListener('click', () => {
                if (drawer && drawer.getAttribute('aria-hidden') === 'false') {
                    closeDrawer(false);
                }
                const isHidden = mobileSearchBar.classList.contains('hidden');
                if (isHidden) {
                    mobileSearchBar.classList.remove('hidden');
                    searchToggle.setAttribute('aria-expanded', 'true');
                    const input = mobileSearchBar.querySelector('input');
                    if (input) input.focus();
                } else {
                    mobileSearchBar.classList.add('hidden');
                    searchToggle.setAttribute('aria-expanded', 'false');
                }
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeaderAndDrawer);
    } else {
        initHeaderAndDrawer();
    }
})();
