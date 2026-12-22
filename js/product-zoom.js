/**
 * ==========================================================================
 * PRODUCT IMAGE ZOOM (HOVER MAGNIFIER) + FULLSCREEN LIGHTBOX
 * Archivo: js/product-zoom.js
 * - Escritorio: zoom suave al pasar el cursor (hover) con alta resolución bajo demanda
 * - Clic / Toque limpio: visor Lightbox a pantalla completa con zoom, paneo,
 *   gestos táctiles (pinch-to-zoom, doble toque), navegación multi-imagen y ESC
 * ==========================================================================
 */

(function () {
    'use strict';

    /**
     * Genera una URL de mayor resolución bajo demanda sin alterar el catálogo original.
     * Solo escala parámetros seguros de Unsplash (w=800 -> w=1600); conserva intactas las rutas locales.
     */
    function getHighResUrl(url) {
        if (!url || typeof url !== 'string') return url;
        if (url.includes('images.unsplash.com')) {
            try {
                const parsed = new URL(url);
                const curW = parseInt(parsed.searchParams.get('w') || '0', 10);
                if (!curW || curW < 1600) {
                    parsed.searchParams.set('w', '1600');
                }
                parsed.searchParams.set('q', '90');
                return parsed.toString();
            } catch (e) {
                return url;
            }
        }
        return url;
    }

    class ProductZoom {
        constructor(options = {}) {
            this.frameSelector = options.frame || '#product-zoom-frame';
            this.imgSelector = options.img || '#product-zoom-img';
            this.zoomLevel = options.zoomLevel || 2.05;
            this.title = options.title || '';

            const rawImages = Array.isArray(options.images) ? options.images : [];
            this.images = rawImages.filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);

            this.frame = null;
            this.img = null;

            // Control de toque limpio en móvil (evitar conflicto con scroll vertical)
            this.touchStartX = 0;
            this.touchStartY = 0;
            this.touchMoved = false;
            this._suppressClickUntil = 0;

            // Estado del Lightbox
            this.lightbox = null;
            this.lbOpen = false;
            this.lbIndex = 0;
            this.lbScale = 1;
            this.lbMinScale = 1;
            this.lbMaxScale = 3;
            this.lbPanX = 0;
            this.lbPanY = 0;
            this.lbDragging = false;
            this.lbDidDrag = false;
            this.lbDragStartX = 0;
            this.lbDragStartY = 0;
            this.lbPanStartX = 0;
            this.lbPanStartY = 0;
            this.lbPinchStartDist = 0;
            this.lbPinchStartScale = 1;
            this.lbSwipeStartX = 0;
            this.lbSwipeStartY = 0;
            this.lbTouchMoved = false;
            this.previousBodyOverflow = '';

            // Binds
            this._onFrameClick = this._handleFrameClick.bind(this);
            this._onFrameKeyDown = this._handleFrameKeyDown.bind(this);
            this._onFrameTouchStart = this._handleFrameTouchStart.bind(this);
            this._onFrameTouchMove = this._handleFrameTouchMove.bind(this);
            this._onFrameTouchEnd = this._handleFrameTouchEnd.bind(this);
            this._onGlobalKeyDown = this._handleGlobalKeyDown.bind(this);
            this._onWindowMouseMove = this._handleLbMouseMove.bind(this);
            this._onWindowMouseUp = this._handleLbMouseUp.bind(this);

            this.init();
        }

        init() {
            this.frame = typeof this.frameSelector === 'string' ? document.querySelector(this.frameSelector) : this.frameSelector;
            this.img = typeof this.imgSelector === 'string' ? document.querySelector(this.imgSelector) : this.imgSelector;

            if (!this.frame || !this.img) {
                setTimeout(() => {
                    this.frame = typeof this.frameSelector === 'string' ? document.querySelector(this.frameSelector) : this.frameSelector;
                    this.img = typeof this.imgSelector === 'string' ? document.querySelector(this.imgSelector) : this.imgSelector;
                    if (this.frame && this.img) {
                        this._setup();
                    }
                }, 80);
                return;
            }

            this._setup();
        }

        _setup() {
            if (this.frame.__productZoomInstance && this.frame.__productZoomInstance !== this) {
                this.frame.__productZoomInstance.destroy();
            }
            this.frame.__productZoomInstance = this;

            if (this.images.length === 0 && this.img && this.img.getAttribute('src')) {
                this.images = [this.img.getAttribute('src')];
            }
            if (!this.title && this.img && this.img.alt) {
                this.title = this.img.alt;
            }

            this._bindFrameEvents();
        }

        _bindFrameEvents() {
            this.frame.addEventListener('click', this._onFrameClick);
            this.frame.addEventListener('keydown', this._onFrameKeyDown);
            this.frame.addEventListener('touchstart', this._onFrameTouchStart, { passive: true });
            this.frame.addEventListener('touchmove', this._onFrameTouchMove, { passive: true });
            this.frame.addEventListener('touchend', this._onFrameTouchEnd, { passive: true });
        }

        // =====================================================================
        // APERTURA DEL LIGHTBOX (CLIC EN PC / TOQUE LIMPIO EN MÓVIL)
        // =====================================================================
        _handleFrameClick(e) {
            if (Date.now() < this._suppressClickUntil) return;
            if (e) e.preventDefault();
            this.openLightbox(0);
        }

        _handleFrameKeyDown(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.openLightbox(0);
            }
        }

        _handleFrameTouchStart(e) {
            if (!e.touches || e.touches.length !== 1) return;
            this.touchStartX = e.touches[0].clientX;
            this.touchStartY = e.touches[0].clientY;
            this.touchMoved = false;
        }

        _handleFrameTouchMove(e) {
            if (!e.touches || e.touches.length !== 1) return;
            const dx = Math.abs(e.touches[0].clientX - this.touchStartX);
            const dy = Math.abs(e.touches[0].clientY - this.touchStartY);
            if (dx > 10 || dy > 10) {
                this.touchMoved = true;
            }
        }

        _handleFrameTouchEnd() {
            // Si el usuario deslizó la página, suprimir cualquier clic sintético posterior
            if (this.touchMoved) {
                this._suppressClickUntil = Date.now() + 350;
                this.touchMoved = false;
            }
        }

        // =====================================================================
        // 2. FULLSCREEN LIGHTBOX (CREACIÓN SEGURA CON DOM API)
        // =====================================================================
        _createSvgIcon(pathD) {
            const svgNS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(svgNS, 'svg');
            svg.setAttribute('viewBox', '0 0 24 24');
            svg.setAttribute('width', '20');
            svg.setAttribute('height', '20');
            svg.setAttribute('fill', 'none');
            svg.setAttribute('stroke', 'currentColor');
            svg.setAttribute('stroke-width', '2.2');
            svg.setAttribute('stroke-linecap', 'round');
            svg.setAttribute('stroke-linejoin', 'round');
            svg.setAttribute('aria-hidden', 'true');

            const paths = Array.isArray(pathD) ? pathD : [pathD];
            paths.forEach(d => {
                const p = document.createElementNS(svgNS, 'path');
                p.setAttribute('d', d);
                svg.appendChild(p);
            });
            return svg;
        }

        _ensureLightbox() {
            if (this.lightbox) return;

            const lb = document.createElement('div');
            lb.className = 'mc-lightbox';
            lb.setAttribute('role', 'dialog');
            lb.setAttribute('aria-modal', 'true');
            lb.setAttribute('aria-label', 'Visor de imagen en pantalla completa');
            lb.setAttribute('aria-hidden', 'true');

            // Topbar
            const topbar = document.createElement('div');
            topbar.className = 'mc-lightbox__topbar';

            const meta = document.createElement('div');
            meta.className = 'mc-lightbox__meta';

            const counter = document.createElement('span');
            counter.className = 'mc-lightbox__counter';
            counter.hidden = true;

            const titleEl = document.createElement('span');
            titleEl.className = 'mc-lightbox__title';

            meta.appendChild(counter);
            meta.appendChild(titleEl);

            const actions = document.createElement('div');
            actions.className = 'mc-lightbox__actions';

            const btnZoomOut = document.createElement('button');
            btnZoomOut.type = 'button';
            btnZoomOut.className = 'mc-lightbox__btn';
            btnZoomOut.setAttribute('aria-label', 'Reducir zoom');
            btnZoomOut.title = 'Reducir zoom';
            btnZoomOut.appendChild(this._createSvgIcon('M5 12h14'));

            const zoomIndicator = document.createElement('button');
            zoomIndicator.type = 'button';
            zoomIndicator.className = 'mc-lightbox__zoom-level';
            zoomIndicator.setAttribute('aria-label', 'Restablecer zoom al 100%');
            zoomIndicator.title = 'Restablecer zoom';
            zoomIndicator.textContent = '100%';

            const btnZoomIn = document.createElement('button');
            btnZoomIn.type = 'button';
            btnZoomIn.className = 'mc-lightbox__btn';
            btnZoomIn.setAttribute('aria-label', 'Ampliar zoom');
            btnZoomIn.title = 'Ampliar zoom';
            btnZoomIn.appendChild(this._createSvgIcon(['M12 5v14', 'M5 12h14']));

            const btnClose = document.createElement('button');
            btnClose.type = 'button';
            btnClose.className = 'mc-lightbox__btn mc-lightbox__btn--close';
            btnClose.setAttribute('aria-label', 'Cerrar visor');
            btnClose.title = 'Cerrar (ESC)';
            btnClose.appendChild(this._createSvgIcon(['M18 6L6 18', 'M6 6l12 12']));

            actions.appendChild(btnZoomOut);
            actions.appendChild(zoomIndicator);
            actions.appendChild(btnZoomIn);
            actions.appendChild(btnClose);

            topbar.appendChild(meta);
            topbar.appendChild(actions);

            // Stage
            const stage = document.createElement('div');
            stage.className = 'mc-lightbox__stage';

            const btnPrev = document.createElement('button');
            btnPrev.type = 'button';
            btnPrev.className = 'mc-lightbox__nav mc-lightbox__nav--prev';
            btnPrev.setAttribute('aria-label', 'Imagen anterior');
            btnPrev.hidden = true;
            btnPrev.appendChild(this._createSvgIcon('M15 18l-6-6 6-6'));

            const btnNext = document.createElement('button');
            btnNext.type = 'button';
            btnNext.className = 'mc-lightbox__nav mc-lightbox__nav--next';
            btnNext.setAttribute('aria-label', 'Imagen siguiente');
            btnNext.hidden = true;
            btnNext.appendChild(this._createSvgIcon('M9 18l6-6-6-6'));

            const imgWrap = document.createElement('div');
            imgWrap.className = 'mc-lightbox__img-wrap';

            const lbImg = document.createElement('img');
            lbImg.className = 'mc-lightbox__img';
            lbImg.draggable = false;

            imgWrap.appendChild(lbImg);
            stage.appendChild(btnPrev);
            stage.appendChild(imgWrap);
            stage.appendChild(btnNext);

            lb.appendChild(topbar);
            lb.appendChild(stage);
            document.body.appendChild(lb);

            this.lightbox = {
                root: lb,
                counter,
                titleEl,
                btnZoomOut,
                zoomIndicator,
                btnZoomIn,
                btnClose,
                stage,
                btnPrev,
                btnNext,
                imgWrap,
                img: lbImg
            };

            // Listeners del Lightbox
            btnClose.addEventListener('click', () => this.closeLightbox());
            btnZoomIn.addEventListener('click', () => this.setLightboxZoom(this.lbScale + 0.5));
            btnZoomOut.addEventListener('click', () => this.setLightboxZoom(this.lbScale - 0.5));
            zoomIndicator.addEventListener('click', () => this.setLightboxZoom(1));
            btnPrev.addEventListener('click', (e) => { e.stopPropagation(); this.navigateLightbox(-1); });
            btnNext.addEventListener('click', (e) => { e.stopPropagation(); this.navigateLightbox(1); });

            // Cerrar al hacer clic fuera de la imagen
            stage.addEventListener('click', (e) => {
                if (e.target === stage || e.target === imgWrap) {
                    this.closeLightbox();
                }
            });

            // 1 solo clic sobre la imagen: enfoca y amplía en el punto exacto (o vuelve a 100% si ya está ampliada)
            lbImg.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.lbDidDrag) {
                    this.lbDidDrag = false;
                    return;
                }
                if (this.lbScale <= 1.01) {
                    this.zoomLightboxAtPoint(2.2, e.clientX, e.clientY);
                } else {
                    this.setLightboxZoom(1);
                }
            });

            // Zoom con rueda del mouse en escritorio
            stage.addEventListener('wheel', (e) => {
                if (!this.lbOpen) return;
                e.preventDefault();
                const delta = e.deltaY < 0 ? 0.25 : -0.25;
                this.setLightboxZoom(this.lbScale + delta);
            }, { passive: false });

            // Arrastre (paneo) con mouse cuando hay zoom activo
            lbImg.addEventListener('mousedown', (e) => {
                if (e.button !== 0 || this.lbScale <= 1.01) return;
                e.preventDefault();
                this.lbDragging = true;
                this.lbDidDrag = false;
                this.lbDragStartX = e.clientX;
                this.lbDragStartY = e.clientY;
                this.lbPanStartX = this.lbPanX;
                this.lbPanStartY = this.lbPanY;
                lbImg.classList.add('is-dragging');
            });

            // Gestos táctiles dentro del Lightbox (pinch-to-zoom, doble toque, paneo y swipe)
            stage.addEventListener('touchstart', (e) => this._handleLbTouchStart(e), { passive: false });
            stage.addEventListener('touchmove', (e) => this._handleLbTouchMove(e), { passive: false });
            stage.addEventListener('touchend', (e) => this._handleLbTouchEnd(e), { passive: true });
        }

        openLightbox(startIndex = 0) {
            if (this.images.length === 0) return;

            this._ensureLightbox();

            this.lbIndex = Math.max(0, Math.min(this.images.length - 1, startIndex));
            this.lbOpen = true;

            this.previousBodyOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';

            this._renderLightboxImage();

            const { root, btnClose } = this.lightbox;
            root.setAttribute('aria-hidden', 'false');
            requestAnimationFrame(() => {
                root.classList.add('is-open');
                btnClose.focus({ preventScroll: true });
            });

            document.addEventListener('keydown', this._onGlobalKeyDown);
            window.addEventListener('mousemove', this._onWindowMouseMove);
            window.addEventListener('mouseup', this._onWindowMouseUp);
        }

        closeLightbox(restoreFocus = false) {
            if (!this.lbOpen || !this.lightbox) return;
            this.lbOpen = false;
            this.lbDragging = false;

            const { root } = this.lightbox;
            root.classList.remove('is-open');
            root.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = this.previousBodyOverflow || '';

            document.removeEventListener('keydown', this._onGlobalKeyDown);
            window.removeEventListener('mousemove', this._onWindowMouseMove);
            window.removeEventListener('mouseup', this._onWindowMouseUp);

            if (restoreFocus && this.frame) {
                this.frame.focus({ preventScroll: true });
            }
        }

        navigateLightbox(direction) {
            if (this.images.length <= 1) return;
            this.lbIndex = (this.lbIndex + direction + this.images.length) % this.images.length;
            this._renderLightboxImage();
        }

        _renderLightboxImage() {
            if (!this.lightbox) return;
            const { img, counter, titleEl, btnPrev, btnNext } = this.lightbox;
            const originalUrl = this.images[this.lbIndex];
            const hiResUrl = getHighResUrl(originalUrl);

            this.lbScale = 1;
            this.lbPanX = 0;
            this.lbPanY = 0;
            this._updateLightboxTransform();

            img.alt = this.title || 'Imagen de producto';
            img.onerror = () => {
                if (img.src !== originalUrl) {
                    img.src = originalUrl;
                } else if (window.handleImgError) {
                    window.handleImgError(img);
                }
            };
            img.src = hiResUrl;

            titleEl.textContent = this.title;

            const hasMultiple = this.images.length > 1;
            counter.hidden = !hasMultiple;
            btnPrev.hidden = !hasMultiple;
            btnNext.hidden = !hasMultiple;
            if (hasMultiple) {
                counter.textContent = `${this.lbIndex + 1} / ${this.images.length}`;
            }
        }

        zoomLightboxAtPoint(targetScale, clientX, clientY) {
            if (!this.lightbox) return;
            const rect = this.lightbox.img.getBoundingClientRect();
            const clamped = Math.max(this.lbMinScale, Math.min(this.lbMaxScale, Number(targetScale.toFixed(2))));
            if (clamped <= 1.01) {
                this.setLightboxZoom(1);
                return;
            }
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const dx = clientX - centerX;
            const dy = clientY - centerY;
            this.lbScale = clamped;
            this.lbPanX = -dx * (clamped - 1);
            this.lbPanY = -dy * (clamped - 1);
            this._clampPan();
            this._updateLightboxTransform();
        }

        setLightboxZoom(nextScale) {
            const clamped = Math.max(this.lbMinScale, Math.min(this.lbMaxScale, Number(nextScale.toFixed(2))));
            this.lbScale = clamped;
            if (this.lbScale <= 1.01) {
                this.lbScale = 1;
                this.lbPanX = 0;
                this.lbPanY = 0;
            } else {
                this._clampPan();
            }
            this._updateLightboxTransform();
        }

        _clampPan() {
            if (!this.lightbox) return;
            const rect = this.lightbox.img.getBoundingClientRect();
            const baseW = rect.width / this.lbScale;
            const baseH = rect.height / this.lbScale;
            const maxPanX = Math.max(0, (baseW * (this.lbScale - 1)) / 2 + 40);
            const maxPanY = Math.max(0, (baseH * (this.lbScale - 1)) / 2 + 40);
            this.lbPanX = Math.max(-maxPanX, Math.min(maxPanX, this.lbPanX));
            this.lbPanY = Math.max(-maxPanY, Math.min(maxPanY, this.lbPanY));
        }

        _updateLightboxTransform() {
            if (!this.lightbox) return;
            const { img, zoomIndicator, btnZoomOut, btnZoomIn } = this.lightbox;
            img.style.transform = `translate3d(${this.lbPanX}px, ${this.lbPanY}px, 0) scale(${this.lbScale})`;
            img.classList.toggle('is-zoomed', this.lbScale > 1.01);
            zoomIndicator.textContent = `${Math.round(this.lbScale * 100)}%`;
            btnZoomOut.disabled = this.lbScale <= this.lbMinScale;
            btnZoomIn.disabled = this.lbScale >= this.lbMaxScale;
        }

        _handleGlobalKeyDown(e) {
            if (!this.lbOpen) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                this.closeLightbox(true);
            } else if (e.key === 'ArrowRight') {
                this.navigateLightbox(1);
            } else if (e.key === 'ArrowLeft') {
                this.navigateLightbox(-1);
            } else if (e.key === '+' || e.key === '=') {
                this.setLightboxZoom(this.lbScale + 0.5);
            } else if (e.key === '-') {
                this.setLightboxZoom(this.lbScale - 0.5);
            } else if (e.key === '0') {
                this.setLightboxZoom(1);
            }
        }

        _handleLbMouseMove(e) {
            if (!this.lbDragging) return;
            const dx = e.clientX - this.lbDragStartX;
            const dy = e.clientY - this.lbDragStartY;
            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                this.lbDidDrag = true;
            }
            this.lbPanX = this.lbPanStartX + dx;
            this.lbPanY = this.lbPanStartY + dy;
            this._clampPan();
            this._updateLightboxTransform();
        }

        _handleLbMouseUp() {
            if (!this.lbDragging) return;
            this.lbDragging = false;
            if (this.lightbox) this.lightbox.img.classList.remove('is-dragging');
        }

        _getTouchDist(touches) {
            const dx = touches[0].clientX - touches[1].clientX;
            const dy = touches[0].clientY - touches[1].clientY;
            return Math.hypot(dx, dy);
        }

        _handleLbTouchStart(e) {
            if (!this.lbOpen) return;
            if (e.touches.length === 2) {
                e.preventDefault();
                this.lbPinchStartDist = this._getTouchDist(e.touches);
                this.lbPinchStartScale = this.lbScale;
                this.lbDragging = false;
                this.lbTouchMoved = true;
            } else if (e.touches.length === 1) {
                this.lbTouchMoved = false;
                this.lbSwipeStartX = e.touches[0].clientX;
                this.lbSwipeStartY = e.touches[0].clientY;

                if (this.lbScale > 1.01) {
                    this.lbDragging = true;
                    this.lbDidDrag = false;
                    this.lbDragStartX = e.touches[0].clientX;
                    this.lbDragStartY = e.touches[0].clientY;
                    this.lbPanStartX = this.lbPanX;
                    this.lbPanStartY = this.lbPanY;
                    this.lightbox.img.classList.add('is-dragging');
                }
            }
        }

        _handleLbTouchMove(e) {
            if (!this.lbOpen) return;
            if (e.touches.length === 2 && this.lbPinchStartDist > 0) {
                e.preventDefault();
                this.lbTouchMoved = true;
                const dist = this._getTouchDist(e.touches);
                const nextScale = this.lbPinchStartScale * (dist / this.lbPinchStartDist);
                this.setLightboxZoom(nextScale);
            } else if (e.touches.length === 1) {
                const dx = e.touches[0].clientX - this.lbSwipeStartX;
                const dy = e.touches[0].clientY - this.lbSwipeStartY;
                if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
                    this.lbTouchMoved = true;
                }
                if (this.lbDragging && this.lbScale > 1.01) {
                    e.preventDefault();
                    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                        this.lbDidDrag = true;
                    }
                    this.lbPanX = this.lbPanStartX + (e.touches[0].clientX - this.lbDragStartX);
                    this.lbPanY = this.lbPanStartY + (e.touches[0].clientY - this.lbDragStartY);
                    this._clampPan();
                    this._updateLightboxTransform();
                }
            }
        }

        _handleLbTouchEnd(e) {
            if (this.lbDragging) {
                this.lbDragging = false;
                if (this.lightbox) this.lightbox.img.classList.remove('is-dragging');
            }
            if (e.touches.length < 2) {
                this.lbPinchStartDist = 0;
            }
            // Navegar entre fotos con swipe horizontal cuando el zoom está en 1x
            if (this.lbScale <= 1.01 && this.images.length > 1 && e.changedTouches && e.changedTouches.length === 1) {
                const dx = e.changedTouches[0].clientX - this.lbSwipeStartX;
                const dy = Math.abs(e.changedTouches[0].clientY - this.lbSwipeStartY);
                if (Math.abs(dx) > 50 && dy < 60) {
                    this.lbDidDrag = true;
                    this.navigateLightbox(dx < 0 ? 1 : -1);
                }
            }
        }

        destroy() {
            this.closeLightbox(false);

            if (this.frame) {
                this.frame.removeEventListener('click', this._onFrameClick);
                this.frame.removeEventListener('keydown', this._onFrameKeyDown);
                this.frame.removeEventListener('touchstart', this._onFrameTouchStart);
                this.frame.removeEventListener('touchmove', this._onFrameTouchMove);
                this.frame.removeEventListener('touchend', this._onFrameTouchEnd);
                if (this.frame.__productZoomInstance === this) {
                    delete this.frame.__productZoomInstance;
                }
            }

            if (this.lightbox && this.lightbox.root && this.lightbox.root.parentNode) {
                this.lightbox.root.parentNode.removeChild(this.lightbox.root);
                this.lightbox = null;
            }
        }
    }

    window.ProductZoom = ProductZoom;
    window.initProductZoom = function (options) {
        return new ProductZoom(options);
    };
})();
