// ============================================
// Main Application - MarketPlace
// ============================================

import { Auth } from './auth.js'
import { Products } from './products.js'
import { Cart } from './cart.js'

export const App = {
    currentPage: 'home',
    currentCategory: 'all',
    searchQuery: '',

    // Inicializar aplicação
    init() {
        this.updateNavUser();
        Cart.updateBadge();
        this.navigate('home');
        this.bindEvents();
    },

    // Navegar para página
    async navigate(page, params = {}) {
        this.currentPage = page;
        const mainContent = document.getElementById('mainContent');

        switch (page) {
            case 'home':
                await this.renderHome();
                break;
            case 'product':
                await this.renderProductDetail(params.id);
                break;
            case 'cart':
                this.renderCart();
                break;
            case 'my-products':
                if (!Auth.isLoggedIn()) {
                    showToast('Faça login para ver seus produtos', 'error');
                    openModal('loginModal');
                    return;
                }
                await this.renderMyProducts();
                break;
            case 'profile':
                if (!Auth.isLoggedIn()) {
                    showToast('Faça login para ver seu perfil', 'error');
                    openModal('loginModal');
                    return;
                }
                await this.renderProfile();
                break;

            case 'about':
                this.renderStaticPage('about');
                break;
            case 'terms':
                this.renderStaticPage('terms');
                break;
            case 'privacy':
                this.renderStaticPage('privacy');
                break;
            case 'help':
                this.renderStaticPage('help');
                break;
            case 'how-to-buy':
                this.renderStaticPage('how-to-buy');
                break;
            case 'how-to-sell':
                this.renderStaticPage('how-to-sell');
                break;
            case 'contact':
                this.renderStaticPage('contact');
                break;
            case 'social':
                this.renderStaticPage('social');
                break;
            default:
                await this.renderHome();
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // Atualizar navegação do usuário
    updateNavUser() {
        const navUser = document.getElementById('navUser');
        const user = Auth.getCurrentUser();

        if (user) {
            navUser.innerHTML = `
                <div class="nav-user-dropdown">
                    <button class="nav-user-btn">
                        <div class="user-avatar">${user.name.charAt(0).toUpperCase()}</div>
                        <span>${user.name.split(' ')[0]}</span>
                    </button>
                    <div class="dropdown-menu">
                        <a href="#" onclick="navigate('profile')">👤 Meu Perfil</a>
                        <a href="#" onclick="navigate('my-products')">📦 Meus Produtos</a>
                        <a href="#" onclick="openProductModal()">➕ Vender Produto</a>
                        <div class="dropdown-divider"></div>
                        <button onclick="handleLogout()">🚪 Sair</button>
                    </div>
                </div>
            `;
        } else {
            navUser.innerHTML = `
                <button class="btn btn-ghost" onclick="openModal('loginModal')">Entrar</button>
                <button class="btn btn-secondary btn-sm" onclick="openModal('registerModal')">Criar conta</button>
            `;
        }
    },

    // Renderizar página inicial
    async renderHome() {
        const products = this.searchQuery
            ? await Products.search(this.searchQuery)
            : await Products.filterByCategory(this.currentCategory);

        const mainContent = document.getElementById('mainContent');

        let headerText = '';
        if (this.searchQuery) {
            headerText = `<p style="margin-bottom: var(--spacing-lg); color: var(--gray-600);">
                Resultados para: <strong>"${this.searchQuery}"</strong> (${products.length} produtos)
            </p>`;
        }

        mainContent.innerHTML = `
            <div class="hero-banner animate-fadeIn">
                <h1>🛍️ Bem-vindo ao MarketPlace</h1>
                <p>Encontre os melhores produtos com os melhores preços!</p>
            </div>

            ${headerText}

            <section>
                <div class="section-header">
                    <h2 class="section-title">
                        ${this.currentCategory === 'all' ? 'Produtos em Destaque' : Products.getCategoryName(this.currentCategory)}
                    </h2>
                </div>

                ${products.length > 0 ? `
                    <div class="products-grid">
                        ${products.map(product => this.renderProductCard(product)).join('')}
                    </div>
                ` : `
                    <div class="empty-state">
                        <div class="empty-state-icon">🔍</div>
                        <h3>Nenhum produto encontrado</h3>
                        <p>Tente buscar com outros termos ou navegue pelas categorias.</p>
                    </div>
                `}
            </section>
        `;
    },

    // Renderizar card de produto
    renderProductCard(product) {
        const installments = Products.getInstallments(product.price);

        return `
            <div class="product-card animate-slideUp" onclick="navigate('product', { id: '${product.id}' })">
                ${product.image
                ? `<img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.outerHTML='<div class=\\'product-image-placeholder\\'>📦</div>'">`
                : `<div class="product-image-placeholder">📦</div>`
            }
                <div class="product-info">
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-price">${Products.formatPrice(product.price)}</p>
                    <p class="product-installments">${installments.formatted}</p>
                    <span class="product-shipping">🚚 Frete grátis</span>
                </div>
                <div class="product-actions" onclick="event.stopPropagation()">
                    <button class="btn btn-primary btn-sm" onclick="addToCart('${product.id}')">
                        Comprar
                    </button>
                </div>
            </div>
        `;
    },

    // Renderizar página de detalhes do produto
    async renderProductDetail(productId) {
        const product = await Products.getById(productId);

        if (!product) {
            this.navigate('home');
            showToast('Produto não encontrado', 'error');
            return;
        }

        const installments = Products.getInstallments(product.price);
        const mainContent = document.getElementById('mainContent');

        mainContent.innerHTML = `
            <div class="product-detail animate-fadeIn">
                <div class="product-gallery">
                    ${product.image
                ? `<img src="${product.image}" alt="${product.name}" onerror="this.outerHTML='<div class=\\'product-image-placeholder\\' style=\\'height:400px;font-size:80px\\'>📦</div>'">`
                : `<div class="product-image-placeholder" style="height:400px;font-size:80px">📦</div>`
            }
                </div>
                
                <div class="product-detail-info">
                    <span style="color: var(--gray-400); font-size: var(--font-size-xs);">
                        ${Products.getCategoryName(product.category)}
                    </span>
                    <h1>${product.name}</h1>
                    
                    <p class="product-detail-price">${Products.formatPrice(product.price)}</p>
                    <p class="product-detail-installments">${installments.formatted}</p>
                    
                    <div class="product-detail-stock">
                        <span class="stock-badge">Em estoque</span>
                        <span>${product.stock} disponíveis</span>
                    </div>

                    <button class="btn btn-primary btn-lg btn-full" onclick="addToCart('${product.id}')" style="margin-bottom: var(--spacing-sm)">
                        Comprar agora
                    </button>
                    
                    <button class="btn btn-secondary btn-lg btn-full" onclick="addToCart('${product.id}'); navigate('cart')">
                        Adicionar ao carrinho
                    </button>

                    <div class="product-detail-seller">
                        <h4>Vendido por</h4>
                        <p>${product.sellerName}</p>
                    </div>
                </div>
            </div>

            <div class="product-detail-description" style="background: var(--white); padding: var(--spacing-xl); border-radius: var(--radius-lg); margin-top: var(--spacing-xl);">
                <h3>Descrição do Produto</h3>
                <p>${product.description || 'Sem descrição disponível.'}</p>
            </div>

            <button class="btn btn-ghost" onclick="navigate('home')" style="margin-top: var(--spacing-lg)">
                ← Voltar para produtos
            </button>
        `;
    },

    // Renderizar carrinho
    renderCart() {
        const summary = Cart.getSummary();
        const mainContent = document.getElementById('mainContent');

        if (summary.items.length === 0) {
            mainContent.innerHTML = `
                <div class="empty-state animate-fadeIn">
                    <div class="empty-state-icon">🛒</div>
                    <h3>Seu carrinho está vazio</h3>
                    <p>Que tal explorar nossos produtos incríveis?</p>
                    <button class="btn btn-primary" onclick="navigate('home')">Ver produtos</button>
                </div>
            `;
            return;
        }

        mainContent.innerHTML = `
            <h1 style="margin-bottom: var(--spacing-xl)">Carrinho de Compras</h1>
            
            <div class="cart-container animate-fadeIn">
                <div class="cart-items">
                    ${summary.items.map(item => `
                        <div class="cart-item">
                            ${item.image
                ? `<img src="${item.image}" alt="${item.name}" class="cart-item-image" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2280%22>📦</text></svg>'">`
                : `<div class="cart-item-image" style="display:flex;align-items:center;justify-content:center;font-size:24px">📦</div>`
            }
                            <div class="cart-item-info">
                                <h4 class="cart-item-title">${item.name}</h4>
                                <p class="cart-item-price">${Products.formatPrice(item.price)}</p>
                                <div class="cart-item-quantity">
                                    <button class="quantity-btn" onclick="updateCartQuantity('${item.productId}', ${item.quantity - 1})">−</button>
                                    <span class="quantity-value">${item.quantity}</span>
                                    <button class="quantity-btn" onclick="updateCartQuantity('${item.productId}', ${item.quantity + 1})">+</button>
                                </div>
                                <button class="cart-item-remove" onclick="removeFromCart('${item.productId}')">Remover</button>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="cart-summary">
                    <h3 class="summary-title">Resumo da compra</h3>
                    
                    <div class="summary-row">
                        <span>Produtos (${summary.totalItems})</span>
                        <span>${Products.formatPrice(summary.subtotal)}</span>
                    </div>
                    
                    <div class="summary-row">
                        <span>Frete</span>
                        <span style="color: ${summary.freeShipping ? 'var(--accent)' : 'inherit'}">
                            ${summary.freeShipping ? 'Grátis' : Products.formatPrice(summary.shipping)}
                        </span>
                    </div>
                    
                    <div class="summary-row total">
                        <span>Total</span>
                        <span>${Products.formatPrice(summary.total)}</span>
                    </div>

                    <button class="btn btn-accent btn-lg btn-full" onclick="checkout()" style="margin-top: var(--spacing-lg)">
                        Finalizar compra
                    </button>
                    
                    <button class="btn btn-ghost btn-full" onclick="navigate('home')" style="margin-top: var(--spacing-sm)">
                        Continuar comprando
                    </button>
                </div>
            </div>
        `;
    },

    // Renderizar meus produtos
    async renderMyProducts() {
        const user = Auth.getCurrentUser();
        const products = await Products.getByUser(user.id);
        const mainContent = document.getElementById('mainContent');

        mainContent.innerHTML = `
            <div class="my-products-header">
                <h1>Meus Produtos</h1>
                <button class="btn btn-primary" onclick="openProductModal()">
                    + Novo Produto
                </button>
            </div>

            ${products.length > 0 ? `
                <div class="products-table animate-fadeIn">
                    <table>
                        <thead>
                            <tr>
                                <th>Produto</th>
                                <th>Preço</th>
                                <th>Estoque</th>
                                <th>Categoria</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${products.map(product => `
                                <tr>
                                    <td style="display: flex; align-items: center; gap: var(--spacing-sm)">
                                        ${product.image
                ? `<img src="${product.image}" alt="${product.name}" class="product-thumb" onerror="this.style.display='none'">`
                : `<div class="product-thumb" style="display:flex;align-items:center;justify-content:center;background:var(--gray-100)">📦</div>`
            }
                                        ${product.name}
                                    </td>
                                    <td>${Products.formatPrice(product.price)}</td>
                                    <td>${product.stock}</td>
                                    <td>${Products.getCategoryName(product.category)}</td>
                                    <td class="actions">
                                        <button class="btn btn-ghost btn-sm" onclick="editProduct('${product.id}')">✏️</button>
                                        <button class="btn btn-ghost btn-sm" onclick="deleteProduct('${product.id}')">🗑️</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : `
                <div class="empty-state animate-fadeIn">
                    <div class="empty-state-icon">📦</div>
                    <h3>Você ainda não tem produtos</h3>
                    <p>Comece a vender agora mesmo!</p>
                    <button class="btn btn-primary" onclick="openProductModal()">Cadastrar produto</button>
                </div>
            `}
        `;
    },

    // Renderizar Perfil do Usuário
    async renderProfile() {
        const user = Auth.getCurrentUser();
        const profile = await Auth.getProfile(user.id);
        const mainContent = document.getElementById('mainContent');

        if (!profile) {
            showToast('Erro ao carregar perfil', 'error');
            return;
        }

        mainContent.innerHTML = `
            <div class="profile-container animate-fadeIn">
                <div class="profile-header">
                    <h1>Meu Perfil</h1>
                    <p>Gerencie suas informações pessoais e de contato.</p>
                </div>

                <div class="profile-card">
                    <form id="profileForm" onsubmit="handleProfileUpdate(event)">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="profileName">Nome Completo</label>
                                <input type="text" id="profileName" value="${profile.name || ''}" required>
                            </div>
                            <div class="form-group">
                                <label>E-mail</label>
                                <div style="display: flex; gap: 10px;">
                                    <input type="email" value="${profile.email || ''}" disabled style="flex: 1; background: var(--gray-100);">
                                    <button type="button" class="btn btn-secondary btn-sm" onclick="toggleEmailEdit()">Alterar</button>
                                </div>
                            </div>
                        </div>

                        <div id="emailEditFields" style="display: none; background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px; border: 1px solid #e2e8f0;">
                            <h4 style="margin-bottom: 15px; font-size: 16px; color: var(--dark);">Alterar E-mail</h4>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="newEmail">Novo E-mail</label>
                                    <input type="email" id="newEmail" placeholder="seu@novoemail.com">
                                </div>
                                <div class="form-group">
                                    <label for="confirmNewEmail">Confirmar Novo E-mail</label>
                                    <input type="email" id="confirmNewEmail" placeholder="Confirme o novo e-mail">
                                </div>
                            </div>
                            <small style="color: var(--warning); display: block; margin-top: 5px;">⚠️ Você precisará confirmar o novo e-mail antes que a alteração tenha efeito.</small>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="profilePhone">Telefone</label>
                                <input type="tel" id="profilePhone" value="${profile.phone || ''}" placeholder="(00) 00000-0000" oninput="formatPhone(this)" maxlength="15">
                            </div>
                            <div class="form-group">
                                <label for="profileRole">Tipo de Conta</label>
                                <select id="profileRole">
                                    <option value="buyer" ${profile.role === 'buyer' ? 'selected' : ''}>Comprador</option>
                                    <option value="seller" ${profile.role === 'seller' ? 'selected' : ''}>Vendedor</option>
                                </select>
                            </div>
                        </div>

                        <div class="form-actions" style="margin-top: var(--spacing-lg); display: flex; gap: var(--spacing-md);">
                            <button type="submit" class="btn btn-primary">Salvar Alterações</button>
                            <button type="button" class="btn btn-ghost" onclick="navigate('home')">Cancelar</button>
                        </div>
                    </form>
                </div>

                <div class="profile-security" style="margin-top: var(--spacing-2xl); padding-top: var(--spacing-xl); border-top: 1px solid var(--gray-200);">
                    <h3>Segurança</h3>
                    <p style="color: var(--gray-600); margin-bottom: var(--spacing-md);">Mantenha sua conta protegida.</p>
                    <button class="btn btn-secondary" onclick="showToast('Em breve: Alteração de senha', 'info')">Alterar Senha</button>
                </div>
            </div>
        `;
    },

    // Renderizar Páginas Estáticas
    renderStaticPage(page) {
        const mainContent = document.getElementById('mainContent');
        let content = '';

        const pages = {
            'about': {
                title: 'Quem somos',
                body: `
                    <p>O MarketPlace é a sua plataforma de confiança para comprar e vender produtos online.</p>
                    <p>Fundado em 2024, nossa missão é conectar pessoas e negócios através de uma experiência de compra segura, rápida e intuitiva.</p>
                    <h3>Nossos Valores</h3>
                    <ul>
                        <li>Transparência em todas as negociações</li>
                        <li>Segurança para compradores e vendedores</li>
                        <li>Inovação constante</li>
                    </ul>
                `
            },
            'terms': {
                title: 'Termos de Uso',
                body: `
                    <p>Ao utilizar o MarketPlace, você concorda com nossos termos e condições.</p>
                    <h3>1. Uso da Plataforma</h3>
                    <p>O usuário compromete-se a utilizar a plataforma de acordo com a lei e os bons costumes.</p>
                    <h3>2. Cadastro</h3>
                    <p>As informações fornecidas no cadastro devem ser verdadeiras e atualizadas.</p>
                    <h3>3. Compras e Vendas</h3>
                    <p>O MarketPlace atua como intermediário, não sendo proprietário dos produtos oferecidos.</p>
                `
            },
            'privacy': {
                title: 'Política de Privacidade',
                body: `
                    <p>Sua privacidade é nossa prioridade. Saiba como tratamos seus dados.</p>
                    <h3>Coleta de Dados</h3>
                    <p>Coletamos apenas informações essenciais para a prestação de nossos serviços, como nome, email e endereço.</p>
                    <h3>Uso das Informações</h3>
                    <p>Seus dados são utilizados exclusivamente para processar pedidos e melhorar sua experiência na plataforma.</p>
                `
            },
            'help': {
                title: 'Central de Ajuda',
                body: `
                    <p>Como podemos ajudar você hoje?</p>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-top: 20px;">
                        <button class="btn btn-secondary" onclick="navigate('how-to-buy')">📦 Como Comprar</button>
                        <button class="btn btn-secondary" onclick="navigate('how-to-sell')">💰 Como Vender</button>
                        <button class="btn btn-secondary" onclick="navigate('contact')">📞 Fale Conosco</button>
                    </div>
                `
            },
            'how-to-buy': {
                title: 'Como Comprar',
                body: `
                    <ol style="margin-left: 20px; line-height: 2;">
                        <li>Navegue pelas categorias ou use a busca para encontrar o produto desejado.</li>
                        <li>Clique no produto para ver os detalhes.</li>
                        <li>Adicione ao carrinho ou clique em "Comprar Agora".</li>
                        <li>Faça login ou crie sua conta.</li>
                        <li>Escolha a forma de pagamento e finalize o pedido.</li>
                    </ol>
                `
            },
            'how-to-sell': {
                title: 'Como Vender',
                body: `
                    <ol style="margin-left: 20px; line-height: 2;">
                        <li>Cadastre-se como usuário e acesse "Meu Perfil" para alterar para Vendedor.</li>
                        <li>No menu do usuário, clique em "Vender Produto".</li>
                        <li>Preencha os detalhes do produto, incluindo fotos e preço.</li>
                        <li>Aguarde a aprovação da nossa equipe.</li>
                        <li>Pronto! Seu produto estará disponível para milhares de compradores.</li>
                    </ol>
                `
            },
            'contact': {
                title: 'Fale Conosco',
                body: `
                    <p>Entre em contato com nossa equipe de suporte.</p>
                    <form onsubmit="event.preventDefault(); showToast('Mensagem enviada com sucesso!', 'success');" style="margin-top: 20px; max-width: 500px;">
                        <div class="form-group">
                            <label>Assunto</label>
                            <select class="form-control" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #ddd;">
                                <option>Dúvida</option>
                                <option>Reclamação</option>
                                <option>Sugestão</option>
                                <option>Outros</option>
                            </select>
                        </div>
                        <div class="form-group" style="margin-top: 15px;">
                            <label>Mensagem</label>
                            <textarea class="form-control" rows="5" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #ddd;"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary" style="margin-top: 15px;">Enviar Mensagem</button>
                    </form>
                `
            },
            'social': {
                title: 'Redes Sociais',
                body: `
                    <p>Siga-nos nas redes sociais e fique por dentro das novidades!</p>
                    <div style="display: flex; gap: 20px; margin-top: 20px; font-size: 24px;">
                        <a href="#" style="text-decoration: none; color: #E1306C;">📸 Instagram</a>
                        <a href="#" style="text-decoration: none; color: #1877F2;">📘 Facebook</a>
                        <a href="#" style="text-decoration: none; color: #1DA1F2;">🐦 Twitter</a>
                    </div>
                `
            }
        };

        const pageData = pages[page];

        if (pageData) {
            mainContent.innerHTML = `
                <div class="static-page animate-fadeIn" style="background: white; padding: 40px; border-radius: 12px; max-width: 800px; margin: 0 auto; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                    <h1 style="margin-bottom: 20px; color: var(--dark);">${pageData.title}</h1>
                    <div class="page-content" style="color: var(--gray-600); line-height: 1.6;">
                        ${pageData.body}
                    </div>
                </div>
            `;
        } else {
            this.renderHome();
        }
    },

    // Vincular eventos
    bindEvents() {
        // Busca
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchProducts();
            }
        });

        // Fechar modais ao clicar fora
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeModal(modal.id);
                }
            });
        });

        // ESC para fechar modais
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    closeModal(modal.id);
                });
            }
        });
    }
};

// ============================================
// Funções Globais (chamadas do HTML)
// ============================================

window.navigate = async function (page, params = {}) {
    await App.navigate(page, params);
}

window.searchProducts = async function () {
    const query = document.getElementById('searchInput').value;
    App.searchQuery = query;
    App.currentCategory = 'all';
    await App.navigate('home');
}

window.filterByCategory = async function (category) {
    App.currentCategory = category;
    App.searchQuery = '';
    document.getElementById('searchInput').value = '';
    await App.navigate('home');

    // Atualizar link ativo
    document.querySelectorAll('.category-link').forEach(link => {
        link.classList.remove('active');
    });
    if (event && event.target) {
        event.target.classList.add('active');
    }
}

window.openModal = function (modalId) {
    document.getElementById(modalId).classList.add('active');
}

window.closeModal = function (modalId) {
    document.getElementById(modalId).classList.remove('active');
}

window.switchToLogin = function () {
    closeModal('registerModal');
    setTimeout(() => openModal('loginModal'), 200);
}

window.switchToRegister = function () {
    closeModal('loginModal');
    setTimeout(() => openModal('registerModal'), 200);
}

window.handleLogin = async function (event) {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const result = await Auth.login(email, password);

    if (result.success) {
        closeModal('loginModal');
        App.updateNavUser();
        showToast(`Bem-vindo, ${result.user.name}!`, 'success');
        document.getElementById('loginForm').reset();
    } else {
        showToast(result.message, 'error');
    }
}

window.handleRegister = async function (event) {
    event.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    if (password !== confirmPassword) {
        showToast('As senhas não coincidem', 'error');
        return;
    }

    const result = await Auth.register(name, email, password);

    if (result.success) {
        closeModal('registerModal');
        App.updateNavUser();
        showToast('Conta criada com sucesso!', 'success');
        document.getElementById('registerForm').reset();
    } else {
        showToast(result.message, 'error');
    }
}

window.handleLogout = async function () {
    await Auth.logout();
    App.updateNavUser();
    showToast('Até logo!', 'success');
    await App.navigate('home');
}

window.openProductModal = async function (productId = null) {
    if (!Auth.isLoggedIn()) {
        showToast('Faça login para cadastrar produtos', 'error');
        openModal('loginModal');
        return;
    }

    const form = document.getElementById('productForm');
    const title = document.getElementById('productModalTitle');

    form.reset();
    document.getElementById('productId').value = '';

    if (productId) {
        const product = await Products.getById(productId);
        if (product) {
            title.textContent = 'Editar Produto';
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productStock').value = product.stock;
            document.getElementById('productDescription').value = product.description;
            document.getElementById('productImage').value = product.image;
        }
    } else {
        title.textContent = 'Novo Produto';
    }

    openModal('productModal');
}

window.handleProductSubmit = async function (event) {
    event.preventDefault();

    const productId = document.getElementById('productId').value;
    const data = {
        name: document.getElementById('productName').value,
        price: document.getElementById('productPrice').value,
        category: document.getElementById('productCategory').value,
        stock: document.getElementById('productStock').value,
        description: document.getElementById('productDescription').value,
        image: document.getElementById('productImage').value
    };

    let result;
    if (productId) {
        result = await Products.update(productId, data);
    } else {
        result = await Products.create(data);
    }

    if (result.success) {
        closeModal('productModal');
        showToast(productId ? 'Produto atualizado!' : 'Produto cadastrado!', 'success');
        await App.navigate('my-products');
    } else {
        showToast(result.message, 'error');
    }
}

window.editProduct = function (productId) {
    openProductModal(productId);
}

window.deleteProduct = async function (productId) {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
        const result = await Products.delete(productId);
        if (result.success) {
            showToast('Produto excluído!', 'success');
            await App.navigate('my-products');
        } else {
            showToast(result.message, 'error');
        }
    }
}

window.addToCart = function (productId) {
    const result = Cart.add(productId);
    showToast(result.message, result.success ? 'success' : 'error');
}

window.removeFromCart = function (productId) {
    Cart.remove(productId);
    showToast('Produto removido do carrinho', 'success');
    App.navigate('cart');
}

window.updateCartQuantity = function (productId, quantity) {
    const result = Cart.updateQuantity(productId, quantity);
    if (!result.success && result.message) {
        showToast(result.message, 'error');
    }
    App.navigate('cart');
}

window.handleProfileUpdate = async function (event) {
    event.preventDefault();

    const user = Auth.getCurrentUser();
    const data = {
        name: document.getElementById('profileName').value,
        phone: document.getElementById('profilePhone').value,
        role: document.getElementById('profileRole').value
    };

    // Verificar alteração de email
    const newEmail = document.getElementById('newEmail').value.trim();
    const confirmNewEmail = document.getElementById('confirmNewEmail').value.trim();

    if (newEmail) {
        console.log('Tentando atualizar email:', newEmail); // Debug

        if (newEmail !== confirmNewEmail) {
            showToast('Os e-mails não coincidem', 'error');
            return;
        }

        if (newEmail === user.email) {
            showToast('O novo e-mail é igual ao atual', 'warning');
            return;
        }

        const emailResult = await Auth.updateEmail(newEmail);
        if (!emailResult.success) {
            console.error('Falha ao atualizar email:', emailResult.message);
            alert('Erro: ' + emailResult.message);
            showToast(emailResult.message, 'error');
            return;
        }

        if (emailResult.isUpdated) {
            showToast('E-mail atualizado com sucesso!', 'success');
        } else {
            alert('Atenção: Foi enviado um link de confirmação para o novo e-mail. A alteração só será concluída após o clique.');
            showToast('Verifique seu novo e-mail para confirmar a alteração', 'warning');
        }
    }

    const result = await Auth.updateProfile(user.id, data);

    if (result.success) {
        showToast('Perfil atualizado com sucesso!', 'success');
        App.updateNavUser();
        // Não recarregamos a página imediatamente se houve alteração de email para o usuário ver o aviso
        if (!newEmail) {
            await App.navigate('profile');
        }
    } else {
        showToast(result.message, 'error');
    }
}

window.toggleEmailEdit = function () {
    const section = document.getElementById('emailEditFields');
    section.style.display = section.style.display === 'none' ? 'block' : 'none';

    if (section.style.display === 'none') {
        document.getElementById('newEmail').value = '';
        document.getElementById('confirmNewEmail').value = '';
    }
}

window.formatPhone = function (input) {
    let value = input.value.replace(/\D/g, '');

    if (value.length > 11) value = value.slice(0, 11);

    if (value.length > 10) {
        // (11) 98765-4321
        value = value.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
    } else if (value.length > 6) {
        // (11) 9876-5432
        value = value.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
    } else if (value.length > 2) {
        // (11) 9876
        value = value.replace(/^(\d{2})(\d{0,5}).*/, '($1) $2');
    } else if (value.length > 0) {
        // (11
        value = value.replace(/^(\d{0,2}).*/, '($1');
    }

    input.value = value;
}

window.checkout = function () {
    const result = Cart.checkout();

    if (result.requiresLogin) {
        openModal('loginModal');
        return;
    }

    if (result.success) {
        showToast(result.message, 'success');
        App.navigate('home');
    } else {
        showToast(result.message, 'error');
    }
}

window.showToast = function (message, type = '') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    if (!toast) return;

    toast.className = 'toast';
    if (type) toast.classList.add(type);
    toastMessage.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================
// Funções Globais da Sacola (Cart Drawer)
// ============================================

window.openCartDrawer = function () {
    Cart.openDrawer();
}

window.closeCartDrawer = function () {
    Cart.closeDrawer();
}

window.updateCartDrawerQuantity = function (productId, quantity) {
    const result = Cart.updateQuantity(productId, quantity);
    if (!result.success && result.message) {
        showToast(result.message, 'error');
    }
    Cart.renderDrawer();
}

window.removeFromCartDrawer = function (productId) {
    Cart.remove(productId);
    Cart.renderDrawer();
    showToast('Item removido', 'success');
}

window.checkoutFromDrawer = function () {
    const result = Cart.checkout();

    if (result.requiresLogin) {
        closeCartDrawer();
        openModal('loginModal');
        return;
    }

    if (result.success) {
        closeCartDrawer();
        showToast(result.message, 'success');
    } else {
        showToast(result.message, 'error');
    }
}

// Inicializar aplicação quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

