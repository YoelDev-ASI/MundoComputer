# Mundo Computer Web (Tema Claro Oficial)

Tienda virtual y catálogo de periféricos gamer y hardware de alto rendimiento para **Mundo Computer Bolivia**, construida como frontend estático multipágina en **HTML5, CSS3, Tailwind CSS, Alpine.js y Vanilla JavaScript**.

## Tecnologías Utilizadas

- **HTML5 Semántico** con soporte SEO (Open Graph, Schema.org JSON-LD, `robots.txt`, `sitemap.xml`, `manifest.json`) y accesibilidad WCAG 2.1 AA.
- **CSS3 Modular + Tailwind CSS** con tema claro oficial (`#E3E7EA` fondo, `#FFFFFF` superficies, `#161616` texto, `#36434A` acento, `#FFC812` CTA).
- **Alpine.js 3.14.8 + Vanilla JavaScript**:
  - Layout compartido sin duplicación (`js/layout.js` y `js/tailwind-config.js`).
  - Catálogo reactivo de 44 productos en 5 categorías principales + vistas de Novedades y Ofertas.
  - Buscador predictivo seguro en tiempo real (DOM API libre de XSS).
  - Filtros de marca, ofertas y ordenamiento disponibles en escritorio, tablet y móvil.
  - Carrito de compras persistente en `localStorage` con reconciliación automática de precios, validación de stock y notificaciones toast accesibles.
  - Ticket digital imprimible (`pedido.html`) con reconstrucción autoritativa de precios desde el catálogo y enlace directo a WhatsApp.
  - Ficha de producto (`producto.html?slug=...`) con lupa interactiva de acercamiento en escritorio, especificaciones técnicas, stock y recomendados.

## Estructura del Proyecto

```text
MundoComputerWebClaro/
├── index.html                     # Página principal (Hero, Marcas, Novedades, Teclados y Accesorios)
├── categoria.html                 # Catálogo filtrable (PC y móvil) y búsqueda en vivo
├── producto.html                  # Ficha individual con lupa interactiva, stock y especificaciones
├── carrito.html                   # Carrito multi-producto con validación de stock y checkout WhatsApp
├── pedido.html                    # Ticket digital imprimible / PDF con verificación contra catálogo
├── terminos-y-condiciones.html    # Políticas comerciales, envíos y garantía de 7 días
├── politicas-de-seguridad.html    # Privacidad, pagos seguros QR Simple y canal verificado
├── css/
│   ├── app.css                    # Tokens semánticos, accesibilidad, x-cloak y toast
│   ├── product-zoom.css           # Estilos de la lupa interactiva (cargado solo en producto.html)
│   ├── pc/                        # Encabezado, layout y tarjetas de escritorio
│   └── mobile/                    # Base móvil, tema Android y tema iOS
├── js/
│   ├── tailwind-config.js         # Configuración centralizada de Tailwind
│   ├── layout.js                  # Renderizado compartido de Drawer, Header y Footer
│   ├── products.js                # Catálogo oficial y utilidades (formato, descuento, fallback)
│   ├── cart.js                    # Gestor del carrito, stock, notificaciones y URLs de pedido
│   ├── search.js                  # Buscador global predictivo (seguro contra XSS)
│   ├── product-zoom.js            # Componente singleton de lupa interactiva
│   ├── pc/pc-interactions.js      # Navegación activa exacta y atajos de escritorio
│   └── mobile/                    # Detector de plataforma, drawer accesible, UI Android/iOS
├── images/
│   ├── logo.svg                   # Logotipo para cabecera oscura
│   ├── logo-dark.svg              # Logotipo de alto contraste para fondos claros y favicon
│   ├── SetupFondo.jpg             # Imagen Hero optimizada
│   ├── banners/                   # Banners optimizados
│   └── products/                  # Fotos de productos locales optimizadas
├── vite.config.js                 # Configuración multipágina para Vite build
├── manifest.json / robots.txt / sitemap.xml
└── package.json
```

## Cómo Ejecutar el Proyecto

### Opción 1: Abrir directamente en el navegador
Abre `index.html` directamente en tu navegador. El layout compartido y todos los flujos funcionan sin servidor ni CORS.

### Opción 2: Servidor local (Vite / Serve / Live Server)
```bash
npm install
npm run dev      # Servidor de desarrollo con Vite
npm run build    # Compilación multipágina en dist/
```
O mediante `npx serve .` o la extensión **Live Server** en VS Code.
