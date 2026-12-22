/**
 * =============================================================================
 * MUNDO COMPUTER WEB - LAYOUT COMPARTIDO (DRAWER, HEADER, SUBNAV Y FOOTER)
 * Fuente única de verdad para evitar duplicación de HTML entre páginas.
 * Se ejecuta de forma síncrona antes de Alpine.js (defer) para evitar CLS/FOUC
 * y garantizar compatibilidad total tanto en servidor local como en file://.
 * =============================================================================
 */

(function () {
    'use strict';

    function renderHeader(options = {}) {
        const container = document.getElementById('site-header');
        if (!container) return;

        const isCategoryPage = Boolean(options.liveSearch);
        const isProductPage = Boolean(options.productPage);
        const currentPage = options.page || '';

        const searchAttrs = isCategoryPage
            ? 'data-live-filter="true" x-model="searchQuery" @input="filterProducts()"'
            : 'name="q"';

        const searchFormAttrs = isCategoryPage
            ? 'class="w-full pc-search-box" role="search" aria-label="Buscar en el catálogo"'
            : 'action="categoria.html" method="GET" class="w-full pc-search-box" role="search" aria-label="Buscar productos"';

        const subnavLinkClass = (catKey) => {
            if (isCategoryPage) {
                if (catKey === 'all') return `:class="activeCat === 'all' ? 'pc-nav-active' : ''"`;
                return `:class="activeCat === '${catKey}' ? 'pc-nav-active' : ''"`;
            }
            if (isProductPage && ['keyboards', 'accessories', 'mice', 'headsets', 'monitors'].includes(catKey)) {
                return `:class="product && product.category === '${catKey}' ? 'pc-nav-active' : ''"`;
            }
            return '';
        };

        const homeActive = currentPage === 'home' ? ' active' : '';

        container.innerHTML = `
    <a href="#main-content" class="skip-link">Saltar al contenido principal</a>

    <!-- MENÚ LATERAL DESPLEGABLE (OFF-CANVAS DRAWER) -->
    <div id="mobile-drawer" class="fixed inset-0 z-50 pointer-events-none invisible" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Menú de navegación">
        <div id="drawer-backdrop" class="fixed inset-0 bg-black/45 opacity-0 transition-opacity duration-300"></div>

        <div id="drawer-panel" tabindex="-1" class="fixed top-0 bottom-0 left-0 w-[245px] max-w-[75vw] bg-gamer-carbon border-r border-gamer-gris flex flex-col transform -translate-x-full transition-transform duration-300 ease-out z-10 shadow-xl">
            <div id="drawer-header" class="drawer-header p-4 border-b border-gamer-gris flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 flex items-center justify-center">
                        <img src="images/logo-dark.svg" alt="Mundo Computer" class="w-full h-full object-contain">
                    </div>
                </div>
                <button id="close-drawer-btn" type="button" class="p-1.5 text-gamer-plata hover:text-gamer-blanco rounded-lg hover:bg-gray-100 transition-colors" aria-label="Cerrar menú">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <nav class="flex-1 overflow-y-auto py-2" aria-label="Navegación móvil">
                <a href="index.html" class="drawer-nav-link"><span>Inicio</span></a>

                <div>
                    <button id="catalog-accordion-toggle" type="button" class="drawer-nav-link" aria-expanded="false" aria-controls="catalog-submenu">
                        <span>Ver Catálogo</span>
                        <svg id="catalog-accordion-arrow" class="w-4 h-4 text-gray-500 transform transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                    <div id="catalog-submenu" class="drawer-submenu">
                        <a href="categoria.html" class="drawer-sublink">Ver todo</a>
                        <a href="categoria.html?cat=keyboards" class="drawer-sublink">Teclados</a>
                        <a href="categoria.html?cat=mice" class="drawer-sublink">Mouses</a>
                        <a href="categoria.html?cat=headsets" class="drawer-sublink">Auriculares</a>
                        <a href="categoria.html?cat=accessories" class="drawer-sublink">Accesorios</a>
                        <a href="categoria.html?cat=monitors" class="drawer-sublink">Monitores</a>
                    </div>
                </div>

                <a href="categoria.html?cat=ofertas" class="drawer-nav-link"><span>Ofertas</span></a>
                <a href="categoria.html?cat=novedades" class="drawer-nav-link"><span>Novedades</span></a>

                <div class="my-3 mx-4 border-t border-gamer-gris"></div>

                <div class="px-4 py-1">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-gamer-plata block mb-2">Contacto</span>
                    <div class="space-y-1">
                        <a href="https://wa.me/59167735846" target="_blank" rel="noopener noreferrer" class="drawer-contact-link flex items-center gap-2.5 py-2 px-2 rounded-lg text-xs font-semibold text-gamer-blanco hover:text-gamer-cyan hover:bg-gray-100 transition-colors">
                            <svg class="w-5 h-5 flex-shrink-0" viewBox="0 0 32 32" aria-hidden="true">
                                <circle cx="16" cy="16" r="16" fill="#25D366"/>
                                <path fill="#FFFFFF" d="M23.5 8.5A10.45 10.45 0 0 0 16.05 5.4c-5.8 0-10.52 4.72-10.52 10.52 0 1.85.48 3.66 1.4 5.26L5.4 26.6l5.55-1.45a10.48 10.48 0 0 0 5.1 1.3h.01c5.8 0 10.52-4.72 10.52-10.52a10.45 10.45 0 0 0-3.08-7.43zm-7.45 16.17h-.01a8.7 8.7 0 0 1-4.44-1.22l-.32-.19-3.3.86.88-3.22-.21-.33a8.7 8.7 0 0 1-1.34-4.65c0-4.82 3.92-8.74 8.75-8.74a8.7 8.7 0 0 1 6.18 2.56 8.68 8.68 0 0 1 2.56 6.19c0 4.82-3.93 8.74-8.75 8.74zm4.8-6.55c-.26-.13-1.56-.77-1.8-.86-.24-.09-.42-.13-.59.13-.18.26-.68.86-.83 1.03-.15.18-.31.2-.57.07-.26-.13-1.11-.41-2.12-1.31-.78-.7-1.31-1.56-1.46-1.82-.15-.26-.02-.4.11-.53.12-.12.26-.31.4-.46.13-.15.18-.26.26-.44.09-.18.04-.33-.02-.46-.07-.13-.59-1.43-.81-1.95-.21-.51-.43-.44-.59-.45h-.51c-.18 0-.46.07-.7.33-.24.26-.92.9-.92 2.19s.94 2.54 1.07 2.72c.13.18 1.85 2.83 4.49 3.97.63.27 1.12.43 1.5.55.63.2 1.2.17 1.65.1.5-.07 1.56-.64 1.78-1.25.22-.62.22-1.14.15-1.25-.06-.11-.24-.18-.5-.31z"/>
                            </svg>
                            <span>WhatsApp</span>
                        </a>
                        <a href="mailto:contacto@mundocomputer.com" class="drawer-contact-link flex items-center gap-2.5 py-2 px-2 rounded-lg text-xs font-semibold text-gamer-blanco hover:text-gamer-cyan hover:bg-gray-100 transition-colors">
                            <svg class="w-4 h-4 text-gamer-cyan flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                            </svg>
                            <span class="truncate">contacto@mundocomputer.com</span>
                        </a>
                    </div>
                </div>
            </nav>
        </div>
    </div>

    <!-- ENCABEZADO PRINCIPAL -->
    <header class="pc-main-header sticky top-0 z-40">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-2 sm:gap-4">

            <div class="flex items-center gap-3 flex-shrink-0">
                <button id="mobile-menu-btn" type="button" class="header-menu-btn md:hidden" aria-label="Abrir menú de navegación" aria-expanded="false" aria-controls="mobile-drawer" title="Menú">
                    <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>

                <a href="index.html" class="hidden md:flex items-center justify-center flex-shrink-0 group pc-desktop-logo" title="Mundo Computer - Inicio">
                    <div class="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center relative transition-transform duration-300 group-hover:scale-105">
                        <img src="images/logo.svg" alt="Mundo Computer" class="w-full h-full object-contain" width="44" height="44">
                    </div>
                </a>
            </div>

            <div class="flex md:hidden items-center justify-center flex-1">
                <a href="index.html" class="flex items-center justify-center group" title="Mundo Computer - Inicio">
                    <div class="w-10 h-10 flex items-center justify-center relative transition-transform duration-300 group-hover:scale-105">
                        <img src="images/logo.svg" alt="Mundo Computer" class="w-full h-full object-contain" width="40" height="40">
                    </div>
                </a>
            </div>

            <!-- BUSCADOR CENTRAL (PC) -->
            <div class="hidden md:flex flex-grow justify-center pc-search-container header-search-wrapper relative">
                <form ${searchFormAttrs}>
                    <input type="text" ${searchAttrs} placeholder="Buscar teclados mecánicos, mouses, accesorios, marcas..."
                        aria-label="Buscar productos"
                        class="pc-search-input header-search-input" autocomplete="off" maxlength="100">
                </form>
            </div>

            <!-- ACCIONES DERECHA -->
            <div class="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                <button id="mobile-search-toggle" type="button" class="header-search-toggle-btn md:hidden" aria-label="Buscar productos" aria-expanded="false" aria-controls="mobile-search-bar" title="Buscar">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </button>

                <a href="carrito.html" id="header-cart-btn" class="header-cart-btn" aria-label="Carrito de compras" title="Carrito de compras">
                    <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round"
                            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span class="cart-count-badge" style="display:none;" aria-live="polite">0</span>
                </a>
            </div>
        </div>

        <!-- Barra de búsqueda expandible en móvil -->
        <div id="mobile-search-bar" class="hidden md:hidden px-4 pb-3 pt-1 border-t border-gamer-gris header-search-wrapper relative">
            <form ${searchFormAttrs}>
                <input type="text" ${searchAttrs} placeholder="Buscar periféricos, marcas..."
                    aria-label="Buscar productos"
                    class="pc-search-input header-search-input" autocomplete="off" maxlength="100">
            </form>
        </div>

        <!-- SUBNAVEGACIÓN DE ESCRITORIO -->
        <nav class="pc-subnav hidden md:block" aria-label="Categorías principales">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <ul class="pc-subnav-list">
                    <li><a href="index.html" class="pc-subnav-link${homeActive}">Inicio</a></li>
                    <li><a href="categoria.html?cat=novedades" class="pc-subnav-link" ${subnavLinkClass('novedades')}>Novedades</a></li>
                    <li><a href="categoria.html?cat=ofertas" class="pc-subnav-link" ${subnavLinkClass('ofertas')}>Ofertas</a></li>
                    <li><a href="categoria.html" class="pc-subnav-link" ${subnavLinkClass('all')}>Ver Todo</a></li>
                    <li><a href="categoria.html?cat=keyboards" class="pc-subnav-link" ${subnavLinkClass('keyboards')}>Teclados</a></li>
                    <li><a href="categoria.html?cat=accessories" class="pc-subnav-link" ${subnavLinkClass('accessories')}>Accesorios Setup</a></li>
                    <li><a href="categoria.html?cat=mice" class="pc-subnav-link" ${subnavLinkClass('mice')}>Mouses</a></li>
                    <li><a href="categoria.html?cat=headsets" class="pc-subnav-link" ${subnavLinkClass('headsets')}>Auriculares</a></li>
                    <li><a href="categoria.html?cat=monitors" class="pc-subnav-link" ${subnavLinkClass('monitors')}>Monitores</a></li>
                </ul>
            </div>
        </nav>
    </header>`;
    }

    function renderFooter(options = {}) {
        const container = document.getElementById('site-footer');
        if (!container) return;

        const activeLegal = options.activeLegal || '';
        const terminosClass = activeLegal === 'terminos'
            ? 'text-gamer-cyan font-bold underline'
            : 'hover:text-gamer-cyan transition-colors';
        const seguridadClass = activeLegal === 'seguridad'
            ? 'text-gamer-cyan font-bold underline'
            : 'hover:text-gamer-cyan transition-colors';

        container.innerHTML = `
    <footer class="site-footer relative overflow-hidden bg-gamer-carbon border-t border-gamer-gris pt-10 pb-6 md:py-12 mt-6 md:mt-12">
        <div class="site-footer-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="site-footer-grid mb-6 md:mb-8">

                <div class="site-footer-col site-footer-col--wide-mobile">
                    <span class="site-footer-heading text-base font-black tracking-wider text-gamer-blanco">MUNDO COMPUTER</span>
                    <p class="text-xs text-gamer-plata leading-relaxed">
                        Tienda líder en Bolivia en hardware de alto rendimiento, teclados mecánicos, mouses de esports y accesorios para setups gaming.
                    </p>
                </div>

                <div class="site-footer-col">
                    <h4 class="site-footer-heading text-xs font-bold uppercase tracking-widest text-gamer-blanco">Categorías</h4>
                    <ul class="space-y-2 text-xs text-gamer-plata">
                        <li><a href="categoria.html?cat=keyboards" class="hover:text-gamer-cyan transition-colors">Teclados Mecánicos</a></li>
                        <li><a href="categoria.html?cat=accessories" class="hover:text-gamer-cyan transition-colors">Accesorios de Setup</a></li>
                        <li><a href="categoria.html?cat=mice" class="hover:text-gamer-cyan transition-colors">Mouses Gaming</a></li>
                        <li><a href="categoria.html?cat=headsets" class="hover:text-gamer-cyan transition-colors">Auriculares Gamer</a></li>
                        <li><a href="categoria.html?cat=monitors" class="hover:text-gamer-cyan transition-colors">Monitores Gamer</a></li>
                        <li><a href="categoria.html?cat=novedades" class="hover:text-gamer-cyan transition-colors">Novedades</a></li>
                    </ul>
                </div>

                <div class="site-footer-col">
                    <h4 class="site-footer-heading text-xs font-bold uppercase tracking-widest text-gamer-blanco">Seguridad &amp; Legal</h4>
                    <ul class="space-y-2 text-xs text-gamer-plata">
                        <li><a href="terminos-y-condiciones.html" class="${terminosClass}">Términos y Condiciones</a></li>
                        <li><a href="politicas-de-seguridad.html" class="${seguridadClass}">Políticas de Seguridad</a></li>
                        <li><span>Pagos por QR Simple</span></li>
                    </ul>
                </div>

                <div class="site-footer-col site-footer-col--wide-mobile">
                    <h4 class="site-footer-heading text-xs font-bold uppercase tracking-widest text-gamer-blanco">Contacto Directo</h4>
                    <p class="text-xs text-gamer-plata mb-2">
                        <a href="https://wa.me/59167735846" target="_blank" rel="noopener noreferrer" class="hover:text-gamer-cyan transition-colors">WhatsApp: +591 67735846</a>
                    </p>
                    <p class="text-xs text-gamer-plata mb-4">Atención de Lunes a Sábado de 09:00 a 19:30</p>

                    <div class="w-full text-center md:text-left pt-6 mt-2 border-t border-gamer-gris/30 md:border-t-0 md:mt-0 md:pt-2">
                        <h4 class="text-xs font-bold uppercase tracking-widest text-gamer-blanco mb-3">Síguenos</h4>
                        <div class="flex items-center justify-center md:justify-start gap-3">
                            <a href="https://facebook.com/mundocomputer" target="_blank" rel="noopener noreferrer"
                                class="w-9 h-9 rounded-xl bg-gamer-negro border border-gamer-gris hover:border-gamer-cyan text-gamer-plata hover:text-gamer-cyan flex items-center justify-center transition-all duration-300 group"
                                title="Síguenos en Facebook" aria-label="Facebook">
                                <svg class="w-4 h-4 fill-current transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                            </a>
                            <a href="https://instagram.com/mundocomputer" target="_blank" rel="noopener noreferrer"
                                class="w-9 h-9 rounded-xl bg-gamer-negro border border-gamer-gris hover:border-gamer-cyan text-gamer-plata hover:text-gamer-cyan flex items-center justify-center transition-all duration-300 group"
                                title="Síguenos en Instagram" aria-label="Instagram">
                                <svg class="w-4 h-4 fill-current transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                </svg>
                            </a>
                            <a href="https://tiktok.com/@mundocomputer" target="_blank" rel="noopener noreferrer"
                                class="w-9 h-9 rounded-xl bg-gamer-negro border border-gamer-gris hover:border-gamer-cyan text-gamer-plata hover:text-gamer-cyan flex items-center justify-center transition-all duration-300 group"
                                title="Síguenos en TikTok" aria-label="TikTok">
                                <svg class="w-4 h-4 fill-current transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <div class="site-footer-bottom border-t border-gamer-gris/40 pt-5 text-xs text-gamer-plata text-center md:text-left">
                <p>&copy; 2026 Mundo Computer Web. Todos los derechos reservados. Hardware &amp; Gaming Store Bolivia.</p>
            </div>
        </div>
    </footer>`;
    }

    window.MundoLayout = {
        renderHeader: renderHeader,
        renderFooter: renderFooter
    };
})();
