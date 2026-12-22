/**
 * =============================================================================
 * MUNDO COMPUTER WEB - BUSCADOR SUPERIOR PROFESIONAL EN TIEMPO REAL
 * Búsqueda instantánea segura (DOM API sin innerHTML inseguro / libre de XSS)
 * =============================================================================
 */

function initGlobalSearch() {
    const searchInputs = document.querySelectorAll('.header-search-input');

    searchInputs.forEach(input => {
        if (input.dataset.searchInitialized) return;
        input.dataset.searchInitialized = '1';

        const wrapper = input.closest('.header-search-wrapper');
        if (!wrapper) return;

        // Si el buscador está en modo filtro en vivo (categoria.html), evitar dropdown duplicado y recarga
        const isLiveFilter = input.dataset.liveFilter === 'true';
        if (isLiveFilter) {
            const liveForm = input.closest('form');
            if (liveForm) {
                liveForm.addEventListener('submit', (e) => e.preventDefault());
            }
            return;
        }

        let dropdown = wrapper.querySelector('.header-search-dropdown');
        if (!dropdown) {
            dropdown = document.createElement('div');
            dropdown.className = 'header-search-dropdown scrollbar-none hidden absolute top-full left-0 right-0 mt-2 bg-white border border-gamer-gris rounded-2xl shadow-xl z-50 overflow-hidden max-h-96 overflow-y-auto';
            dropdown.setAttribute('role', 'region');
            dropdown.setAttribute('aria-label', 'Resultados de búsqueda');
            dropdown.setAttribute('aria-live', 'polite');
            wrapper.appendChild(dropdown);
        }

        const renderEmptyState = (rawQuery) => {
            dropdown.textContent = '';

            const box = document.createElement('div');
            box.className = 'p-6 text-center';

            const msg = document.createElement('p');
            msg.className = 'text-xs text-gamer-plata mb-2';
            msg.appendChild(document.createTextNode('No se encontraron productos para "'));

            const strong = document.createElement('span');
            strong.className = 'text-gamer-blanco font-semibold';
            strong.textContent = rawQuery;
            msg.appendChild(strong);
            msg.appendChild(document.createTextNode('"'));

            const link = document.createElement('a');
            link.href = 'categoria.html';
            link.className = 'inline-block text-[11px] text-gamer-cyan hover:underline font-bold uppercase tracking-wider';
            link.textContent = 'Ver catálogo completo';

            box.appendChild(msg);
            box.appendChild(link);
            dropdown.appendChild(box);
            dropdown.classList.remove('hidden');
        };

        const renderResults = (filtered, query, selectedCat) => {
            dropdown.textContent = '';

            const header = document.createElement('div');
            header.className = 'p-3 border-b border-gamer-gris/50 flex items-center justify-between text-[11px] text-gamer-plata font-semibold';

            const countSpan = document.createElement('span');
            countSpan.textContent = `${filtered.length} producto${filtered.length > 1 ? 's' : ''} encontrado${filtered.length > 1 ? 's' : ''}`;

            const viewAll = document.createElement('a');
            const params = new URLSearchParams();
            params.set('search', query);
            if (selectedCat !== 'all') params.set('cat', selectedCat);
            viewAll.href = `categoria.html?${params.toString()}`;
            viewAll.className = 'text-gamer-cyan hover:underline';
            viewAll.textContent = 'Ver todos →';

            header.appendChild(countSpan);
            header.appendChild(viewAll);
            dropdown.appendChild(header);

            const list = document.createElement('div');
            list.className = 'divide-y divide-gamer-gris/30';

            filtered.slice(0, 5).forEach(prod => {
                const priceFormatted = window.formatPrice ? window.formatPrice(prod.price) : `Bs. ${prod.price}`;
                const catName = (window.CATEGORIES && window.CATEGORIES[prod.category]) || prod.category;

                const row = document.createElement('a');
                row.href = `producto.html?slug=${encodeURIComponent(prod.slug)}`;
                row.className = 'flex items-center gap-3 p-3 hover:bg-gamer-gris/50 transition-colors group';

                const img = document.createElement('img');
                img.src = prod.image_url;
                img.alt = prod.name;
                img.loading = 'lazy';
                img.className = 'w-12 h-12 object-cover rounded-xl border border-gamer-gris/70 flex-shrink-0 bg-gamer-negro';
                img.addEventListener('error', () => {
                    if (window.handleImgError) window.handleImgError(img);
                });

                const info = document.createElement('div');
                info.className = 'flex-grow min-w-0';

                const brandEl = document.createElement('span');
                brandEl.className = 'text-[9px] uppercase tracking-wider font-extrabold text-gamer-cyan block truncate';
                brandEl.textContent = prod.brand || catName;

                const titleEl = document.createElement('h4');
                titleEl.className = 'text-xs sm:text-sm font-semibold text-gamer-blanco group-hover:text-gamer-cyan transition-colors truncate';
                titleEl.textContent = prod.name;

                const priceRow = document.createElement('div');
                priceRow.className = 'flex items-baseline gap-2 mt-0.5';

                const curPrice = document.createElement('span');
                curPrice.className = 'text-xs font-black text-gamer-blanco';
                curPrice.textContent = priceFormatted;
                priceRow.appendChild(curPrice);

                if (prod.old_price) {
                    const oldPrice = document.createElement('span');
                    oldPrice.className = 'text-[10px] text-gamer-plata line-through';
                    oldPrice.textContent = window.formatPrice ? window.formatPrice(prod.old_price) : `Bs. ${prod.old_price}`;
                    priceRow.appendChild(oldPrice);
                }

                info.appendChild(brandEl);
                info.appendChild(titleEl);
                info.appendChild(priceRow);

                const chevron = document.createElement('span');
                chevron.className = 'text-gamer-plata group-hover:text-gamer-cyan p-2 flex-shrink-0 text-sm font-bold';
                chevron.setAttribute('aria-hidden', 'true');
                chevron.textContent = '›';

                row.appendChild(img);
                row.appendChild(info);
                row.appendChild(chevron);
                list.appendChild(row);
            });

            dropdown.appendChild(list);
            dropdown.classList.remove('hidden');
        };

        const handleSearch = () => {
            const rawVal = input.value.trim().slice(0, 100);
            const query = rawVal.toLowerCase();
            const categorySelect = wrapper.querySelector('.header-search-category');
            const selectedCat = categorySelect ? categorySelect.value : 'all';

            if (query.length < 2) {
                dropdown.classList.add('hidden');
                dropdown.textContent = '';
                return;
            }

            const products = window.PRODUCTS || [];
            const filtered = products.filter(p => {
                const catLabel = (window.CATEGORIES && window.CATEGORIES[p.category]) || '';
                const matchesQuery = p.name.toLowerCase().includes(query) ||
                    p.description.toLowerCase().includes(query) ||
                    (p.brand && p.brand.toLowerCase().includes(query)) ||
                    catLabel.toLowerCase().includes(query);

                if (selectedCat !== 'all') {
                    return matchesQuery && p.category === selectedCat;
                }
                return matchesQuery;
            });

            if (filtered.length === 0) {
                renderEmptyState(rawVal);
            } else {
                renderResults(filtered, rawVal, selectedCat);
            }
        };

        input.addEventListener('input', handleSearch);
        input.addEventListener('focus', handleSearch);

        // Envío del formulario de búsqueda (Enter o clic en botón)
        const form = input.closest('form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const q = input.value.trim().slice(0, 100);
                const categorySelect = wrapper.querySelector('.header-search-category');
                const selectedCat = categorySelect ? categorySelect.value : 'all';
                const params = new URLSearchParams();
                if (selectedCat !== 'all') params.set('cat', selectedCat);
                if (q) params.set('search', q);
                const qs = params.toString();
                window.location.href = qs ? `categoria.html?${qs}` : 'categoria.html';
            });
        }
    });

    if (!window.__mcGlobalSearchListeners) {
        window.__mcGlobalSearchListeners = true;

        // Cerrar dropdown al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.header-search-wrapper')) {
                document.querySelectorAll('.header-search-dropdown').forEach(d => d.classList.add('hidden'));
            }
        });

        // Atajo de teclado global: Ctrl + K o / para enfocar el buscador
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey && e.key.toLowerCase() === 'k') ||
                (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName))) {
                e.preventDefault();
                const visibleInputs = Array.from(document.querySelectorAll('.header-search-input'))
                    .filter(el => el.offsetParent !== null);
                const targetInput = visibleInputs[0] || document.querySelector('.header-search-input');
                if (targetInput) {
                    targetInput.focus();
                    targetInput.select();
                }
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', initGlobalSearch);
