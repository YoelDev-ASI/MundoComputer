/**
 * =============================================================================
 * MUNDO COMPUTER WEB - GESTOR DE CARRITO DE COMPRAS INTERACTIVO (Multi-Producto)
 * Persistencia en LocalStorage, Reconciliación con Catálogo, Validación de Stock,
 * Notificaciones Accesibles, Ticket Digital (pedido.html) y Checkout WhatsApp
 * =============================================================================
 */

class ShoppingCart {
    constructor() {
        this.storageKey = 'mundo_computer_cart_v1';
        this.items = this.loadCart();
        this.listeners = [];
        this.toastTimer = null;
        this._cachedOrderId = null;
    }

    /**
     * Busca el registro oficial en el catálogo global por ID (normalizado a string)
     */
    findCatalogProduct(id) {
        const products = window.PRODUCTS || [];
        return products.find(p => String(p.id) === String(id)) || null;
    }

    /**
     * Carga el carrito desde localStorage y reconcilia precios/stock con el catálogo oficial
     */
    loadCart() {
        try {
            const raw = localStorage.getItem(this.storageKey);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];

            const hasCatalog = Array.isArray(window.PRODUCTS) && window.PRODUCTS.length > 0;
            const sanitized = [];

            parsed.forEach(entry => {
                if (!entry || entry.id === undefined || entry.id === null) return;
                const rawQty = parseInt(entry.quantity, 10);
                if (!Number.isFinite(rawQty) || rawQty < 1) return;

                if (hasCatalog) {
                    const catalogProd = this.findCatalogProduct(entry.id);
                    if (!catalogProd) return; // Descartar productos eliminados o manipulados
                    const maxStock = Math.max(0, parseInt(catalogProd.stock, 10) || 0);
                    if (maxStock <= 0) return;

                    const clampedQty = Math.min(rawQty, maxStock);
                    sanitized.push({
                        id: catalogProd.id,
                        name: catalogProd.name,
                        brand: catalogProd.brand || '',
                        slug: catalogProd.slug,
                        price: Number(catalogProd.price),
                        image_url: catalogProd.image_url,
                        stock: maxStock,
                        quantity: clampedQty
                    });
                } else {
                    const price = Number(entry.price);
                    if (!Number.isFinite(price) || price <= 0) return;
                    sanitized.push({
                        id: entry.id,
                        name: String(entry.name || ''),
                        brand: String(entry.brand || ''),
                        slug: String(entry.slug || ''),
                        price: price,
                        image_url: String(entry.image_url || ''),
                        stock: Math.max(1, parseInt(entry.stock, 10) || 99),
                        quantity: Math.min(rawQty, 99)
                    });
                }
            });

            return sanitized;
        } catch (e) {
            console.error('Error al cargar carrito:', e);
            return [];
        }
    }

    saveCart() {
        this._cachedOrderId = null; // Regenerar ID solo cuando cambia el contenido del carrito
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.items));
            this.notify();
        } catch (e) {
            console.error('Error al guardar carrito:', e);
        }
    }

    addItem(product, quantity = 1) {
        if (!product) return { ok: false, reason: 'invalid' };

        const catalogProd = this.findCatalogProduct(product.id) || product;
        const maxStock = Math.max(0, parseInt(catalogProd.stock, 10) || 0);

        if (maxStock <= 0) {
            this.showNotification('Este producto se encuentra temporalmente agotado.', 'warning');
            return { ok: false, reason: 'out_of_stock', maxStock: 0 };
        }

        const requestedQty = Math.max(1, parseInt(quantity, 10) || 1);
        const existingIndex = this.items.findIndex(item => String(item.id) === String(catalogProd.id));

        if (existingIndex > -1) {
            const currentQty = this.items[existingIndex].quantity;
            const nextQty = Math.min(currentQty + requestedQty, maxStock);
            const actuallyAdded = nextQty - currentQty;

            this.items[existingIndex].stock = maxStock;
            this.items[existingIndex].price = Number(catalogProd.price);

            if (actuallyAdded <= 0) {
                this.showNotification(`Stock máximo alcanzado (${maxStock} uds.) para este producto.`, 'warning');
                return { ok: false, reason: 'max_stock', maxStock };
            }

            this.items[existingIndex].quantity = nextQty;
            this.saveCart();

            if (nextQty === maxStock && currentQty + requestedQty > maxStock) {
                this.showNotification(`Añadido hasta el stock disponible (${maxStock} uds.).`, 'info');
            } else {
                this.showNotification(`Añadido al carrito (${nextQty} uds.)`, 'success');
            }
            return { ok: true, added: actuallyAdded, quantity: nextQty, maxStock };
        } else {
            const finalQty = Math.min(requestedQty, maxStock);
            this.items.push({
                id: catalogProd.id,
                name: catalogProd.name,
                brand: catalogProd.brand || '',
                slug: catalogProd.slug,
                price: Number(catalogProd.price),
                image_url: catalogProd.image_url,
                stock: maxStock,
                quantity: finalQty
            });

            this.saveCart();
            this.showNotification(`"${catalogProd.name}" añadido al carrito`, 'success');
            return { ok: true, added: finalQty, quantity: finalQty, maxStock };
        }
    }

    removeItem(id) {
        const removed = this.items.find(item => String(item.id) === String(id));
        this.items = this.items.filter(item => String(item.id) !== String(id));
        this.saveCart();
        if (removed) {
            this.showNotification('Producto eliminado del carrito', 'info');
        }
    }

    updateQuantity(id, delta) {
        const item = this.items.find(i => String(i.id) === String(id));
        if (!item) return { ok: false };

        const catalogProd = this.findCatalogProduct(id);
        const maxStock = catalogProd ? Math.max(1, parseInt(catalogProd.stock, 10) || 1) : (item.stock || 99);
        item.stock = maxStock;

        const change = parseInt(delta, 10) || 0;
        const proposed = item.quantity + change;

        if (proposed < 1) {
            item.quantity = 1;
            this.saveCart();
            return { ok: false, reason: 'min_qty', quantity: 1 };
        }

        if (proposed > maxStock) {
            item.quantity = maxStock;
            this.saveCart();
            this.showNotification(`Stock disponible máximo: ${maxStock} unidades`, 'warning');
            return { ok: false, reason: 'max_stock', quantity: maxStock, maxStock };
        }

        item.quantity = proposed;
        this.saveCart();
        return { ok: true, quantity: proposed, maxStock };
    }

    clearCart() {
        this.items = [];
        this.saveCart();
        this.showNotification('El carrito fue vaciado', 'info');
    }

    getTotalCount() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalPrice() {
        return this.items.reduce((total, item) => total + (Number(item.price) * item.quantity), 0);
    }

    subscribe(callback) {
        if (typeof callback === 'function') {
            this.listeners.push(callback);
        }
    }

    notify() {
        const count = this.getTotalCount();
        const total = this.getTotalPrice();
        this.listeners.forEach(cb => cb(this.items, count, total));
        this.updateBadges();
    }

    updateBadges() {
        const count = this.getTotalCount();
        const badges = document.querySelectorAll('.cart-count-badge');
        badges.forEach(badge => {
            badge.textContent = count > 99 ? '99+' : String(count);
            badge.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    /**
     * Muestra notificación toast limpia y accesible (aria-live="polite")
     */
    showNotification(message, type = 'success') {
        if (typeof document === 'undefined' || !document.body) return;

        let toast = document.getElementById('mc-cart-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'mc-cart-toast';
            toast.className = 'mc-cart-toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.appendChild(toast);
        }

        toast.innerHTML = '';
        toast.dataset.type = type;

        const iconWrap = document.createElement('span');
        iconWrap.className = 'mc-toast-icon';
        iconWrap.setAttribute('aria-hidden', 'true');
        iconWrap.textContent = type === 'warning' ? '!' : (type === 'info' ? 'i' : '✓');

        const textEl = document.createElement('span');
        textEl.className = 'mc-toast-text';
        textEl.textContent = message;

        toast.appendChild(iconWrap);
        toast.appendChild(textEl);

        if (type === 'success' && !window.location.pathname.endsWith('carrito.html')) {
            const link = document.createElement('a');
            link.href = 'carrito.html';
            link.className = 'mc-toast-link';
            link.textContent = 'Ver carrito';
            toast.appendChild(link);
        }

        toast.classList.add('is-visible');

        if (this.toastTimer) clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => {
            toast.classList.remove('is-visible');
        }, 3200);
    }

    /**
     * Genera un código de pedido único con entropía criptográfica (ej. MC-4F9A2C)
     */
    generateOrderId() {
        const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
        let code = '';
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
            const bytes = new Uint8Array(6);
            crypto.getRandomValues(bytes);
            for (let i = 0; i < bytes.length; i++) {
                code += chars[bytes[i] % chars.length];
            }
        } else {
            for (let i = 0; i < 6; i++) {
                code += chars[Math.floor(Math.random() * chars.length)];
            }
        }
        return `MC-${code}`;
    }

    /**
     * Retorna un orderId estable para el estado actual del carrito
     */
    getStableOrderId() {
        if (!this._cachedOrderId) {
            this._cachedOrderId = this.generateOrderId();
        }
        return this._cachedOrderId;
    }

    /**
     * Guarda respaldo local del último pedido generado
     */
    saveLastOrderBackup(orderId) {
        const payload = {
            id: orderId,
            date: new Date().toISOString(),
            total: this.getTotalPrice(),
            items: this.items.map(item => ({
                id: item.id,
                name: item.name,
                brand: item.brand,
                price: item.price,
                qty: item.quantity,
                img: item.image_url
            }))
        };
        try {
            localStorage.setItem('mundo_computer_last_order', JSON.stringify(payload));
        } catch (e) {}
        return payload;
    }

    /**
     * Algoritmo de Compresión de Catálogo:
     * Genera una cadena ultra-corta de IDs y cantidades (ej. "1.2_7.1")
     */
    getCompactOrderParam() {
        if (!this.items || this.items.length === 0) return '';
        return this.items.map(item => `${encodeURIComponent(item.id)}.${item.quantity}`).join('_');
    }

    /**
     * Obtiene la URL completa del ticket digital (pedido.html) en formato ultra-corto
     */
    getDigitalOrderUrl(orderId, persistBackup = false) {
        if (persistBackup) {
            this.saveLastOrderBackup(orderId);
        }

        const compactParam = this.getCompactOrderParam();
        let baseUrl = 'https://mundocomputer.com/pedido.html';
        if (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol.startsWith('http')) {
            const origin = window.location.origin;
            const basePath = window.location.pathname.replace(/\/[^\/]*$/, '');
            baseUrl = `${origin}${basePath}/pedido.html`;
        }
        return `${baseUrl}?id=${encodeURIComponent(orderId)}&p=${compactParam}`;
    }

    /**
     * Genera el enlace de WhatsApp con el mensaje limpio de pedido
     */
    getWhatsAppSimpleCheckoutUrl(customOrderId = null, persistBackup = false) {
        if (this.items.length === 0) return '#';

        const phone = (window.SHOP_CONFIG && window.SHOP_CONFIG.whatsappPhone) || '59167735846';
        const orderId = customOrderId || this.getStableOrderId();
        const orderUrl = this.getDigitalOrderUrl(orderId, persistBackup);
        const totalFormatted = this.getTotalPrice().toLocaleString('es-BO');

        const message = `Hola Mundo Computer 👋\nQuisiera coordinar el pago de mi pedido (${orderId}):\n👉 *Ver Detalle de mi Pedido:* ${orderUrl}\n💰 *Total: Bs. ${totalFormatted}*`;

        return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    }
}

// Inicializar globalmente
window.MundoCart = new ShoppingCart();

document.addEventListener('DOMContentLoaded', () => {
    window.MundoCart.updateBadges();
});
