// ============================================
// Cart Module - MarketPlace
// ============================================

import { Auth } from './auth.js'
import { Products } from './products.js'

export const Cart = {
    STORAGE_KEY: 'marketplace_cart',

    // Inicializar carrinho
    init() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify([]));
        }
    },

    // Obter itens do carrinho
    getItems() {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
    },

    // Salvar carrinho
    save(items) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
        this.updateBadge();
    },

    // Adicionar item ao carrinho
    async add(productId, quantity = 1) {
        const product = await Products.getById(productId);

        if (!product) {
            return { success: false, message: 'Produto não encontrado.' };
        }

        if (product.stock < 1) {
            return { success: false, message: 'Produto sem estoque.' };
        }

        const items = this.getItems();
        const existingIndex = items.findIndex(item => item.productId === productId);

        if (existingIndex !== -1) {
            // Produto já existe no carrinho, incrementar quantidade
            const newQuantity = items[existingIndex].quantity + quantity;

            if (newQuantity > product.stock) {
                return { success: false, message: `Estoque disponível: ${product.stock} unidades.` };
            }

            items[existingIndex].quantity = newQuantity;
        } else {
            // Novo item no carrinho
            if (quantity > product.stock) {
                return { success: false, message: `Estoque disponível: ${product.stock} unidades.` };
            }

            items.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: quantity,
                sellerId: product.sellerId,
                sellerName: product.sellerName
            });
        }

        this.save(items);
        return { success: true, message: 'Produto adicionado ao carrinho!' };
    },

    // Remover item do carrinho
    remove(productId) {
        const items = this.getItems();
        const filtered = items.filter(item => item.productId !== productId);
        this.save(filtered);
        return { success: true };
    },

    // Atualizar quantidade de item
    async updateQuantity(productId, quantity) {
        if (quantity < 1) {
            return this.remove(productId);
        }

        const product = await Products.getById(productId);
        if (!product) {
            return { success: false, message: 'Produto não encontrado.' };
        }

        if (quantity > product.stock) {
            return { success: false, message: `Estoque disponível: ${product.stock} unidades.` };
        }

        const items = this.getItems();
        const index = items.findIndex(item => item.productId === productId);

        if (index === -1) {
            return { success: false, message: 'Item não está no carrinho.' };
        }

        items[index].quantity = quantity;
        this.save(items);
        return { success: true };
    },

    // Limpar carrinho
    clear() {
        this.save([]);
        return { success: true };
    },

    // Calcular subtotal
    getSubtotal() {
        const items = this.getItems();
        return items.reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    // Calcular total de itens
    getTotalItems() {
        const items = this.getItems();
        return items.reduce((total, item) => total + item.quantity, 0);
    },

    // Obter resumo do carrinho
    getSummary() {
        const items = this.getItems();
        const subtotal = this.getSubtotal();
        const shipping = subtotal >= 200 ? 0 : 29.90; // Frete grátis acima de R$ 200
        const total = subtotal + shipping;

        return {
            items,
            itemCount: items.length,
            totalItems: this.getTotalItems(),
            subtotal,
            shipping,
            total,
            freeShipping: shipping === 0
        };
    },

    // Atualizar badge do carrinho no header
    updateBadge() {
        const badge = document.getElementById('cartBadge');
        if (badge) {
            const totalItems = this.getTotalItems();
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    },

    // Finalizar compra (simulação)
    checkout() {
        const user = Auth.getCurrentUser();

        if (!user) {
            return { success: false, message: 'Faça login para finalizar a compra.', requiresLogin: true };
        }

        const summary = this.getSummary();

        if (summary.items.length === 0) {
            return { success: false, message: 'Seu carrinho está vazio.' };
        }

        // Simular processamento
        // Em produção, aqui seria a integração com gateway de pagamento

        // Limpar carrinho após "compra"
        this.clear();

        return {
            success: true,
            message: 'Compra realizada com sucesso! Obrigado pela preferência.',
            orderId: 'ORD' + Date.now().toString(36).toUpperCase()
        };
    },

    // Abrir sacola lateral
    openDrawer() {
        const overlay = document.getElementById('cartDrawerOverlay');
        const drawer = document.getElementById('cartDrawer');

        if (!overlay || !drawer) return;

        overlay.classList.add('active');
        drawer.classList.add('active');
        document.body.style.overflow = 'hidden';

        this.renderDrawer();
    },

    // Fechar sacola lateral
    closeDrawer() {
        const overlay = document.getElementById('cartDrawerOverlay');
        const drawer = document.getElementById('cartDrawer');

        if (!overlay || !drawer) return;

        overlay.classList.remove('active');
        drawer.classList.remove('active');
        document.body.style.overflow = '';
    },

    // Renderizar conteúdo da sacola
    renderDrawer() {
        const summary = this.getSummary();
        const content = document.getElementById('cartDrawerContent');
        const footer = document.getElementById('cartDrawerFooter');

        if (!content || !footer) return;

        if (summary.items.length === 0) {
            content.innerHTML = `
                <div class="cart-drawer-empty">
                    <div class="cart-drawer-empty-icon">🛒</div>
                    <h4>Sua sacola está vazia</h4>
                    <p>Adicione produtos incríveis e volte aqui!</p>
                    <button class="btn btn-primary" onclick="closeCartDrawer(); navigate('home')">
                        Ver produtos
                    </button>
                </div>
            `;
            footer.innerHTML = '';
            return;
        }

        // Renderizar itens
        content.innerHTML = summary.items.map(item => `
            <div class="cart-drawer-item">
                ${item.image
                ? `<img src="${item.image}" alt="${item.name}" class="cart-drawer-item-image" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2280%22>📦</text></svg>'">`
                : `<div class="cart-drawer-item-image" style="display:flex;align-items:center;justify-content:center;font-size:32px">📦</div>`
            }
                <div class="cart-drawer-item-info">
                    <div class="cart-drawer-item-name">${item.name}</div>
                    <div class="cart-drawer-item-price">${Products.formatPrice(item.price)}</div>
                    <div class="cart-drawer-item-controls">
                        <div class="cart-drawer-quantity">
                            <button class="cart-drawer-quantity-btn" onclick="updateCartDrawerQuantity('${item.productId}', ${item.quantity - 1})">−</button>
                            <span class="cart-drawer-quantity-value">${item.quantity}</span>
                            <button class="cart-drawer-quantity-btn" onclick="updateCartDrawerQuantity('${item.productId}', ${item.quantity + 1})">+</button>
                        </div>
                        <button class="cart-drawer-item-remove" onclick="removeFromCartDrawer('${item.productId}')" title="Remover">🗑️</button>
                    </div>
                </div>
            </div>
        `).join('');

        // Renderizar resumo e ações
        footer.innerHTML = `
            <div class="cart-drawer-summary">
                <div class="cart-drawer-summary-row">
                    <span>Subtotal (${summary.totalItems} ${summary.totalItems === 1 ? 'item' : 'itens'})</span>
                    <span>${Products.formatPrice(summary.subtotal)}</span>
                </div>
                <div class="cart-drawer-summary-row">
                    <span>Frete</span>
                    <span style="color: ${summary.freeShipping ? 'var(--accent)' : 'inherit'}">
                        ${summary.freeShipping ? 'Grátis 🎉' : Products.formatPrice(summary.shipping)}
                    </span>
                </div>
                ${!summary.freeShipping ? `
                    <div class="cart-drawer-summary-row" style="font-size: var(--font-size-xs); color: var(--accent);">
                        <span>Falta ${Products.formatPrice(200 - summary.subtotal)} para frete grátis!</span>
                    </div>
                ` : ''}
                <div class="cart-drawer-summary-row total">
                    <span>Total</span>
                    <span class="value">${Products.formatPrice(summary.total)}</span>
                </div>
            </div>
            <div class="cart-drawer-actions">
                <button class="cart-drawer-checkout-btn" onclick="checkoutFromDrawer()">
                    Finalizar Compra
                </button>
                <button class="cart-drawer-continue-btn" onclick="closeCartDrawer()">
                    Continuar Comprando
                </button>
            </div>
        `;
    }
};

window.Cart = Cart;
Cart.init();


