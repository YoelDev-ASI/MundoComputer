import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                categoria: resolve(__dirname, 'categoria.html'),
                producto: resolve(__dirname, 'producto.html'),
                carrito: resolve(__dirname, 'carrito.html'),
                pedido: resolve(__dirname, 'pedido.html'),
                terminos: resolve(__dirname, 'terminos-y-condiciones.html'),
                seguridad: resolve(__dirname, 'politicas-de-seguridad.html')
            }
        }
    }
});
