/**
 * =============================================================================
 * MUNDO COMPUTER WEB - CONFIGURACIÓN CENTRALIZADA DE TAILWIND CSS
 * Fuente única de verdad para tokens de color y tipografía en todas las páginas
 * =============================================================================
 */
if (typeof tailwind !== 'undefined') {
    tailwind.config = {
        theme: {
            extend: {
                colors: {
                    gamer: {
                        negro: '#f4f8fbff',       // Fondo general claro (Cloud Gray)
                        carbon: '#FFFFFF',      // Superficies y tarjetas blancas
                        gris: '#E5E7EB',        // Bordes y divisores sutiles
                        plata: '#596273',       // Texto secundario de alta legibilidad
                        blanco: '#161616',      // Texto principal oscuro (#161616)
                        cyan: '#36434A',        // Color de acento oficial
                        blue: '#36434A',
                        darkblue: '#F0F4F8',
                        navy: '#E5E9F0'
                    }
                },
                fontFamily: {
                    sans: ['Outfit', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif']
                }
            }
        }
    };
}
