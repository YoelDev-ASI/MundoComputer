/**
 * =============================================================================
 * MUNDO COMPUTER WEB - CONFIGURACIÓN DE UI PARA ANDROID
 * Ubicación: js/mobile/android-ui.js
 * =============================================================================
 */

(function () {
    let initialized = false;

    function initAndroidFeatures() {
        if (initialized || !document.documentElement.classList.contains('platform-android')) return;
        initialized = true;

        document.addEventListener('pointerdown', (e) => {
            if (!document.documentElement.classList.contains('platform-android')) return;

            // Excluir tarjetas de producto, menú y carrito (con badge posicionado en esquina)
            if (e.target.closest('.pc-product-card, .product-card, .pc-catalog-grid, .header-menu-btn, #mobile-menu-btn, .header-cart-btn, #header-cart-btn')) return;

            const target = e.target.closest('.android-ripple, button, a');
            if (!target) return;

            const computed = window.getComputedStyle(target);
            // No sobrescribir posicionamiento fixed/absolute/sticky ni recortar badges
            if (computed.position === 'static') {
                target.style.position = 'relative';
            }
            if (computed.overflow === 'visible') {
                target.style.overflow = 'hidden';
            }

            const rect = target.getBoundingClientRect();
            const ripple = document.createElement('span');
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = `${size}px`;
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            ripple.className = 'android-ripple-effect';

            target.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        }, { passive: true });
    }

    window.addEventListener('platformChanged', (e) => {
        if (e.detail && e.detail.platform === 'android') {
            initAndroidFeatures();
        }
    });

    document.addEventListener('DOMContentLoaded', initAndroidFeatures);
})();
