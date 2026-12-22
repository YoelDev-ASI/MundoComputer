/**
 * =============================================================================
 * MUNDO COMPUTER WEB - DETECTOR DE PLATAFORMA (PC / ANDROID / IOS)
 * Ubicación: js/mobile/platform-detector.js
 * Se carga en <head> para evitar saltos visuales (CLS / FOUC).
 * =============================================================================
 */

(function () {
    function detectNativePlatform() {
        const ua = navigator.userAgent || navigator.vendor || window.opera || '';
        const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
        const isSmallViewport = typeof window !== 'undefined' && window.innerWidth <= 768;

        // Tablets (iPadOS / Android > 768px) usan layout de escritorio para aprovechar el ancho
        if ((/iPad|iPhone|iPod/.test(ua) && !window.MSStream) || isIPadOS) {
            return isSmallViewport ? 'ios' : 'pc';
        }
        if (/android/i.test(ua)) {
            return isSmallViewport ? 'android' : 'pc';
        }
        return 'pc';
    }

    function applyPlatform(platform) {
        const root = document.documentElement;
        root.classList.remove('platform-pc', 'platform-android', 'platform-ios');
        root.classList.add(`platform-${platform}`);

        let themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (!themeColorMeta) {
            themeColorMeta = document.createElement('meta');
            themeColorMeta.name = 'theme-color';
            document.head.appendChild(themeColorMeta);
        }
        themeColorMeta.content = '#373A3E';

        window.dispatchEvent(new CustomEvent('platformChanged', { detail: { platform } }));
    }

    const activePlatform = detectNativePlatform();
    applyPlatform(activePlatform);

    window.PlatformManager = {
        getPlatform: () => detectNativePlatform(),
        applyPlatform: applyPlatform
    };
})();
