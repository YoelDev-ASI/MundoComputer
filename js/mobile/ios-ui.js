/**
 * =============================================================================
 * MUNDO COMPUTER WEB - CONFIGURACIÓN DE UI PARA IOS (APPLE)
 * Ubicación: js/mobile/ios-ui.js
 * =============================================================================
 */

(function () {
    let initialized = false;

    function initIOSFeatures() {
        if (initialized || !document.documentElement.classList.contains('platform-ios')) return;
        initialized = true;

        if (document.body) {
            document.body.classList.add('ios-touch-optimization');
        }

        // Delegación de eventos para soportar tarjetas dinámicas de Alpine sin duplicar listeners
        document.addEventListener('touchstart', (e) => {
            if (!document.documentElement.classList.contains('platform-ios')) return;
            const target = e.target.closest('button, .ios-interactive');
            if (!target || target.closest('.header-menu-btn')) return;
            target.classList.add('ios-touch-active');
        }, { passive: true });

        const clearTouch = () => {
            document.querySelectorAll('.ios-touch-active').forEach(el => el.classList.remove('ios-touch-active'));
        };

        document.addEventListener('touchend', clearTouch, { passive: true });
        document.addEventListener('touchcancel', clearTouch, { passive: true });
    }

    window.addEventListener('platformChanged', (e) => {
        if (e.detail && e.detail.platform === 'ios') {
            initIOSFeatures();
        }
    });

    document.addEventListener('DOMContentLoaded', initIOSFeatures);
})();
