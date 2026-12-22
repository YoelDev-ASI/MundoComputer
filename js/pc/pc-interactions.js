/**
 * =============================================================================
 * MUNDO COMPUTER WEB - INTERACCIONES DE NAVEGACIÓN PARA ESCRITORIO
 * Ubicación: js/pc/pc-interactions.js
 * =============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.pc-subnav-link');
    const currentFile = window.location.pathname.split('/').pop() || 'index.html';
    const currentParams = new URLSearchParams(window.location.search);
    const currentCat = currentParams.get('cat');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (!href) return;

        const [targetFile, targetQuery] = href.split('?');
        const targetParams = new URLSearchParams(targetQuery || '');
        const targetCat = targetParams.get('cat');

        let isCurrent = false;
        if (currentFile === 'index.html' || currentFile === '') {
            isCurrent = targetFile === 'index.html';
        } else if (currentFile === 'categoria.html' && targetFile === 'categoria.html') {
            if (!currentCat && !targetCat) {
                isCurrent = true;
            } else if (currentCat && targetCat) {
                isCurrent = currentCat === targetCat;
            }
        }

        if (isCurrent) {
            link.classList.add('pc-nav-active');
            link.setAttribute('aria-current', 'page');
        }
    });

    // Tecla Escape para cerrar dropdowns de búsqueda
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.header-search-dropdown').forEach(d => d.classList.add('hidden'));
        }
    });
});
