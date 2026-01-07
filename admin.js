import { Auth } from './auth.js'
import { Products } from './products.js'
import { AdminData } from './admin-data.js'

export const AdminApp = {
    currentSection: 'dashboard',

    // Inicializar o Admin
    init() {
        this.renderDashboard();
        this.bindEvents();
    },

    // Navegar entre seções
    async navigate(section) {
        this.currentSection = section;

        // Atualizar links do menu
        document.querySelectorAll('.sidebar-nav .nav-item').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('onclick')?.includes(section)) {
                link.classList.add('active');
            }
        });

        // Renderizar conteúdo correspondente
        switch (section) {
            case 'dashboard':
                await this.renderDashboard();
                break;
            case 'users':
                await this.renderUsers();
                break;
            case 'sellers':
                await this.renderSellers();
                break;
            case 'products':
                await this.renderProducts();
                break;
            case 'orders':
                this.renderOrders();
                break;
            case 'finances':
                this.renderFinances();
                break;
            case 'categories':
                this.renderCategories();
                break;
            case 'reviews':
                this.renderReviews();
                break;
            case 'support':
                this.renderSupport();
                break;
            case 'reports':
                this.renderReports();
                break;
            case 'settings':
                this.renderSettings();
                break;
            default:
                await this.renderDashboard();
        }
    },

    // Renderizar Dashboard
    async renderDashboard() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;

        const m = AdminData.metrics;

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Dashboard</h1>
                    <p class="page-subtitle">Bem-vindo de volta ao painel administrativo.</p>
                </div>
                <div class="header-actions">
                    <button class="btn btn-secondary" onclick="showToast('Baixando...')">📥 Baixar Relatório</button>
                    <button class="btn btn-primary" onclick="window.location.reload()">🔄 Atualizar</button>
                </div>
            </div>

            <div class="metrics-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px;">
                ${this.renderMetricCard('Vendas Totais', this.formatCurrency(m.totalSales), m.salesGrowth, 'money')}
                ${this.renderMetricCard('Pedidos', m.totalOrders, m.ordersGrowth, 'orders')}
                ${this.renderMetricCard('Vendedores Ativos', m.activeSellers, m.sellersGrowth, 'sellers')}
                ${this.renderMetricCard('Produtos Ativos', m.activeProducts, m.productsGrowth, 'products')}
            </div>

            <div class="dashboard-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div class="dashboard-card" style="background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <div class="card-header" style="margin-bottom: 20px;">
                        <h3 class="card-title">Desempenho de Vendas</h3>
                    </div>
                    <div style="height: 200px; display: flex; align-items: flex-end; gap: 15px; padding-top: 20px;">
                        ${AdminData.chartData.salesByMonth.map(item => `
                            <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 10px;">
                                <div style="width: 100%; background: #3b82f6; height: ${(item.value / 100000) * 100}%; border-radius: 4px 4px 0 0; min-height: 5px;"></div>
                                <span style="font-size: 11px; color: #64748b">${item.month}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="dashboard-card" style="background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <div class="card-header" style="margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center;">
                        <h3 class="card-title">Últimas Transações</h3>
                        <a href="#" onclick="navigateAdmin('finances')" style="font-size: 13px; color: #3b82f6; text-decoration: none;">Ver tudo</a>
                    </div>
                    ${this.renderTransactionsList(AdminData.transactions.slice(0, 5))}
                </div>
            </div>
        `;
    },

    // Renderizar Lista de Usuários
    async renderUsers() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;
        const users = AdminData.users;

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Gerenciamento de Usuários</h1>
                    <p class="page-subtitle">Visualize e gerencie todos os clientes da plataforma.</p>
                </div>
            </div>

            <div class="data-table-container" style="background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <table class="data-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                            <th style="padding: 15px; text-align: left;">Usuário</th>
                            <th style="padding: 15px; text-align: left;">Email</th>
                            <th style="padding: 15px; text-align: left;">Status</th>
                            <th style="padding: 15px; text-align: left;">Pedidos</th>
                            <th style="padding: 15px; text-align: left;">Total Gasto</th>
                            <th style="padding: 15px; text-align: left;">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(user => `
                            <tr style="border-bottom: 1px solid #f1f5f9;">
                                <td style="padding: 15px; font-weight: 500;">${user.name}</td>
                                <td style="padding: 15px;">${user.email}</td>
                                <td style="padding: 15px;"><span style="padding: 4px 8px; border-radius: 4px; font-size: 12px; background: ${user.status === 'active' ? '#dcfce7' : '#fee2e2'}; color: ${user.status === 'active' ? '#166534' : '#991b1b'};">${user.status}</span></td>
                                <td style="padding: 15px;">${user.orders}</td>
                                <td style="padding: 15px;">${this.formatCurrency(user.spent)}</td>
                                <td style="padding: 15px;"><button onclick="showToast('Editar ${user.id}')" style="background:none; border:none; cursor:pointer;">✏️</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    // Renderizar Lista de Vendedores
    async renderSellers() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;
        const sellers = AdminData.sellers;

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Vendedores</h1>
                    <p class="page-subtitle">Acompanhe o desempenho e aprove novos lojistas.</p>
                </div>
            </div>

            <div class="data-table-container" style="background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <table class="data-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                            <th style="padding: 15px; text-align: left;">Lojista</th>
                            <th style="padding: 15px; text-align: left;">Produtos</th>
                            <th style="padding: 15px; text-align: left;">Vendas</th>
                            <th style="padding: 15px; text-align: left;">Avaliação</th>
                            <th style="padding: 15px; text-align: left;">Status</th>
                            <th style="padding: 15px; text-align: left;">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sellers.map(seller => `
                            <tr style="border-bottom: 1px solid #f1f5f9;">
                                <td style="padding: 15px;">
                                    <div style="font-weight: 600;">${seller.name}</div>
                                    <div style="font-size: 12px; color: #64748b;">${seller.email}</div>
                                </td>
                                <td style="padding: 15px;">${seller.products}</td>
                                <td style="padding: 15px;">${seller.sales}</td>
                                <td style="padding: 15px;">⭐ ${seller.rating.toFixed(1)}</td>
                                <td style="padding: 15px;"><span style="padding: 4px 8px; border-radius: 4px; font-size: 12px; background: #e0f2fe; color: #0369a1;">${seller.status}</span></td>
                                <td style="padding: 15px;"><button onclick="showToast('Ver')" style="background:none; border:none; cursor:pointer;">👁️</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    // Renderizar Lista de Produtos (Admin)
    async renderProducts() {
        const products = await Products.getAll();
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Catálogo de Produtos</h1>
                    <p class="page-subtitle">Gerencie o inventário e aprovações de produtos.</p>
                </div>
            </div>

            <div class="data-table-container" style="background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <table class="data-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                            <th style="padding: 15px; text-align: left;">Produto</th>
                            <th style="padding: 15px; text-align: left;">Vendedor</th>
                            <th style="padding: 15px; text-align: left;">Categoria</th>
                            <th style="padding: 15px; text-align: left;">Preço</th>
                            <th style="padding: 15px; text-align: left;">Estoque</th>
                            <th style="padding: 15px; text-align: left;">Status</th>
                            <th style="padding: 15px; text-align: left;">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${products.map(product => `
                            <tr style="border-bottom: 1px solid #f1f5f9;">
                                <td style="padding: 15px; display: flex; align-items: center; gap: 10px">
                                    <img src="${product.image}" alt="" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover; background: #eee;">
                                    <div style="font-weight: 500;">${product.name}</div>
                                </td>
                                <td style="padding: 15px;">${product.seller}</td>
                                <td style="padding: 15px;">${product.category}</td>
                                <td style="padding: 15px;">${Products.formatPrice(product.price)}</td>
                                <td style="padding: 15px;">${product.stock}</td>
                                <td style="padding: 15px;">${product.status}</td>
                                <td style="padding: 15px;"><button onclick="showToast('Editar')" style="background:none; border:none; cursor:pointer;">✏️</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    // Auxiliares de Renderização
    renderMetricCard(title, value, growth, icon) {
        const isPositive = growth >= 0;
        return `
            <div class="metric-card" style="background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <div style="font-size: 13px; color: #64748b; margin-bottom: 5px;">${title}</div>
                <div style="font-size: 24px; font-weight: bold; margin-bottom: 5px;">${value}</div>
                <div style="font-size: 12px; color: ${isPositive ? '#166534' : '#991b1b'}; display: flex; align-items: center; gap: 4px;">
                    ${isPositive ? '↑' : '↓'} ${Math.abs(growth)}% <span style="color: #94a3b8">vs mês passado</span>
                </div>
            </div>
        `;
    },

    renderTransactionsList(transactions) {
        return `
            <div class="transactions-list">
                ${transactions.map(trx => `
                    <div class="transaction-item" style="display:flex; justify-content:space-between; padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                        <div class="trx-details">
                            <div class="trx-desc" style="font-weight:500; font-size: 14px;">${trx.seller}</div>
                            <div class="trx-date" style="font-size:12px; color: #94a3b8;">${trx.date}</div>
                        </div>
                        <div class="trx-amount" style="font-weight:bold; font-size: 14px; color: ${trx.type === 'sale' ? '#166534' : '#991b1b'}">
                            ${trx.type === 'sale' ? '+' : '-'} ${this.formatCurrency(trx.amount)}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    },

    // Renderizar Lista de Pedidos
    async renderOrders() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;
        const orders = AdminData.orders;

        const getStatusColor = (status) => {
            const colors = {
                'delivered': { bg: '#dcfce7', text: '#166534' },
                'shipped': { bg: '#e0f2fe', text: '#0369a1' },
                'processing': { bg: '#fef9c3', text: '#854d0e' },
                'pending': { bg: '#f1f5f9', text: '#475569' },
                'cancelled': { bg: '#fee2e2', text: '#991b1b' }
            };
            return colors[status] || { bg: '#f1f5f9', text: '#475569' };
        };

        const getStatusLabel = (status) => {
            const labels = {
                'delivered': 'Entregue',
                'shipped': 'Enviado',
                'processing': 'Processando',
                'pending': 'Pendente',
                'cancelled': 'Cancelado'
            };
            return labels[status] || status;
        };

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Pedidos</h1>
                    <p class="page-subtitle">Gerencie e acompanhe todos os pedidos da plataforma.</p>
                </div>
                <div class="header-actions">
                    <button class="btn btn-primary" onclick="showToast('Exportar Pedidos')">📥 Exportar</button>
                </div>
            </div>

            <div class="data-table-container" style="background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <table class="data-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                            <th style="padding: 15px; text-align: left;">ID</th>
                            <th style="padding: 15px; text-align: left;">Cliente</th>
                            <th style="padding: 15px; text-align: left;">Vendedor</th>
                            <th style="padding: 15px; text-align: left;">Produto</th>
                            <th style="padding: 15px; text-align: left;">Total</th>
                            <th style="padding: 15px; text-align: left;">Data</th>
                            <th style="padding: 15px; text-align: left;">Status</th>
                            <th style="padding: 15px; text-align: left;">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders.map(order => {
            const statusStyle = getStatusColor(order.status);
            return `
                            <tr style="border-bottom: 1px solid #f1f5f9;">
                                <td style="padding: 15px; font-weight: 500;">${order.id}</td>
                                <td style="padding: 15px;">${order.customer}</td>
                                <td style="padding: 15px;">${order.seller}</td>
                                <td style="padding: 15px;">${order.product}</td>
                                <td style="padding: 15px;">${this.formatCurrency(order.total)}</td>
                                <td style="padding: 15px;">${new Date(order.date).toLocaleDateString('pt-BR')}</td>
                                <td style="padding: 15px;">
                                    <span style="padding: 4px 8px; border-radius: 4px; font-size: 12px; background: ${statusStyle.bg}; color: ${statusStyle.text};">
                                        ${getStatusLabel(order.status)}
                                    </span>
                                </td>
                                <td style="padding: 15px;">
                                    <button onclick="showToast('Ver Pedido ${order.id}')" style="background:none; border:none; cursor:pointer;" title="Ver Detalhes">👁️</button>
                                </td>
                            </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },
    // Renderizar Financeiro
    async renderFinances() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;
        const transactions = AdminData.transactions;
        const metrics = AdminData.metrics;

        const getTypeStyle = (type) => {
            const styles = {
                'sale': { icon: '💰', text: 'Venda', color: '#166534', bg: '#dcfce7' },
                'withdrawal': { icon: '💸', text: 'Saque', color: '#854d0e', bg: '#fef9c3' },
                'refund': { icon: '↩️', text: 'Estorno', color: '#991b1b', bg: '#fee2e2' }
            };
            return styles[type] || { icon: '📄', text: type, color: '#475569', bg: '#f1f5f9' };
        }

        const getStatusStyle = (status) => {
            const styles = {
                'completed': { text: 'Concluído', color: '#166534', bg: '#dcfce7' },
                'approved': { text: 'Aprovado', color: '#155e75', bg: '#cffafe' },
                'pending': { text: 'Pendente', color: '#854d0e', bg: '#fef9c3' },
            };
            return styles[status] || { text: status, color: '#475569', bg: '#f1f5f9' };
        }

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Financeiro</h1>
                    <p class="page-subtitle">Gestão de fluxo de caixa, comissões e saques.</p>
                </div>
                <div class="header-actions">
                    <button class="btn btn-secondary" onclick="showToast('Configurar Taxas')">⚙️ Taxas</button>
                    <button class="btn btn-primary" onclick="showToast('Exportar Financeiro')">📥 Exportar Relatório</button>
                </div>
            </div>

            <div class="metrics-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px;">
                <div class="metric-card" style="background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <div style="font-size: 13px; color: #64748b; margin-bottom: 5px;">Volume Total de Vendas</div>
                    <div style="font-size: 24px; font-weight: bold; margin-bottom: 5px;">${this.formatCurrency(metrics.totalSales)}</div>
                </div>
                 <div class="metric-card" style="background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <div style="font-size: 13px; color: #64748b; margin-bottom: 5px;">Receita Líquida (Estimada)</div>
                    <div style="font-size: 24px; font-weight: bold; margin-bottom: 5px; color: #166534;">${this.formatCurrency(metrics.totalSales * 0.1)}</div>
                    <div style="font-size: 11px; color: #94a3b8;">Baseado em comissão média de 10%</div>
                </div>
                 <div class="metric-card" style="background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <div style="font-size: 13px; color: #64748b; margin-bottom: 5px;">Saques Pendentes</div>
                    <div style="font-size: 24px; font-weight: bold; margin-bottom: 5px; color: #d97706;">${metrics.pendingWithdrawals}</div>
                     <div style="font-size: 11px; color: #94a3b8;">Aguardando aprovação</div>
                </div>
            </div>

            <div class="dashboard-card" style="background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <div class="card-header" style="margin-bottom: 20px;">
                    <h3 class="card-title">Transações Recentes</h3>
                </div>
                <div class="data-table-container">
                    <table class="data-table" style="width: 100%; border-collapse: collapse;">
                        <thead>
                             <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                                <th style="padding: 15px; text-align: left;">Tipo</th>
                                <th style="padding: 15px; text-align: left;">Descrição / Lojista</th>
                                <th style="padding: 15px; text-align: right;">Valor Bruto</th>
                                <th style="padding: 15px; text-align: right;">Comissão</th>
                                <th style="padding: 15px; text-align: right;">Líquido</th>
                                <th style="padding: 15px; text-align: left;">Data</th>
                                <th style="padding: 15px; text-align: left;">Status</th>
                                <th style="padding: 15px; text-align: left;">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${transactions.map(trx => {
            const typeStyle = getTypeStyle(trx.type);
            const statusStyle = getStatusStyle(trx.status);
            return `
                                <tr style="border-bottom: 1px solid #f1f5f9;">
                                    <td style="padding: 15px;">
                                        <span style="display: flex; align-items: center; gap: 8px;">
                                            <span style="background: ${typeStyle.bg}; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%;">${typeStyle.icon}</span>
                                            <span style="font-weight: 500; font-size: 14px;">${typeStyle.text}</span>
                                        </span>
                                    </td>
                                    <td style="padding: 15px;">
                                        <div style="font-weight: 500;">${trx.seller}</div>
                                        <div style="font-size: 11px; color: #94a3b8;">ID: ${trx.id}</div>
                                    </td>
                                    <td style="padding: 15px; text-align: right; font-family: monospace; font-size: 14px;">
                                         ${this.formatCurrency(trx.amount)}
                                    </td>
                                     <td style="padding: 15px; text-align: right; color: #dc2626; font-family: monospace; font-size: 13px;">
                                         ${trx.commission > 0 ? '-' + this.formatCurrency(trx.commission) : '-'}
                                    </td>
                                     <td style="padding: 15px; text-align: right; font-weight: 600; color: ${trx.net >= 0 ? '#166534' : '#991b1b'}; font-family: monospace; font-size: 14px;">
                                         ${this.formatCurrency(trx.net)}
                                    </td>
                                    <td style="padding: 15px; color: #64748b; font-size: 13px;">${new Date(trx.date).toLocaleDateString('pt-BR')}</td>
                                    <td style="padding: 15px;">
                                        <span style="padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: ${statusStyle.bg}; color: ${statusStyle.color}; text-transform: uppercase;">
                                            ${statusStyle.text}
                                        </span>
                                    </td>
                                    <td style="padding: 15px;">
                                        <button onclick="showToast('Detalhes ${trx.id}')" style="background:none; border:none; cursor:pointer;" title="Ver Detalhes">📄</button>
                                    </td>
                                </tr>
                                `;
        }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },
    // Renderizar Categorias
    async renderCategories() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;
        const categories = AdminData.categories;

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Categorias</h1>
                    <p class="page-subtitle">Organize os produtos e defina comissões por categoria.</p>
                </div>
                <div class="header-actions">
                    <button class="btn btn-primary" onclick="showToast('Nova Categoria (+)')">＋ Nova Categoria</button>
                </div>
            </div>

            <div class="data-table-container" style="background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <table class="data-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                            <th style="padding: 15px; text-align: left;">Nome</th>
                            <th style="padding: 15px; text-align: left;">Slug</th>
                            <th style="padding: 15px; text-align: center;">Produtos</th>
                            <th style="padding: 15px; text-align: center;">Comissão</th>
                            <th style="padding: 15px; text-align: center;">Status</th>
                            <th style="padding: 15px; text-align: center;">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${categories.map(cat => `
                            <tr style="border-bottom: 1px solid #f1f5f9;">
                                <td style="padding: 15px; font-weight: 500;">${cat.name}</td>
                                <td style="padding: 15px; color: #64748b; font-family: monospace;">/${cat.slug}</td>
                                <td style="padding: 15px; text-align: center;">${cat.products}</td>
                                <td style="padding: 15px; text-align: center; font-weight: bold; color: #166534;">${cat.commission}%</td>
                                <td style="padding: 15px; text-align: center;">
                                    <span style="padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: ${cat.active ? '#dcfce7' : '#f1f5f9'}; color: ${cat.active ? '#166534' : '#64748b'}; text-transform: uppercase;">
                                        ${cat.active ? 'Ativa' : 'Inativa'}
                                    </span>
                                </td>
                                <td style="padding: 15px; text-align: center;">
                                    <button onclick="showToast('Editar ${cat.name}')" style="background:none; border:none; cursor:pointer; margin-right: 5px;" title="Editar">✏️</button>
                                    <button onclick="showToast('Excluir ${cat.name}')" style="background:none; border:none; cursor:pointer;" title="Excluir">🗑️</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },
    // Renderizar Avaliações
    async renderReviews() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;
        const reviews = AdminData.reviews;

        const getStatusStyle = (status) => {
            const styles = {
                'approved': { text: 'Aprovado', bg: '#dcfce7', color: '#166534' },
                'pending': { text: 'Pendente', bg: '#fef9c3', color: '#854d0e' },
                'flagged': { text: 'Sinalizado', bg: '#fee2e2', color: '#991b1b' }
            };
            return styles[status] || { text: status, bg: '#f1f5f9', color: '#475569' };
        }

        const renderStars = (rating) => {
            return '⭐'.repeat(Math.round(rating));
        }

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Avaliações de Produtos</h1>
                    <p class="page-subtitle">Modere e responda aos feedbacks dos clientes.</p>
                </div>
            </div>

            <div class="data-table-container" style="background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <table class="data-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                            <th style="padding: 15px; text-align: left;">Produto</th>
                            <th style="padding: 15px; text-align: left;">Cliente</th>
                            <th style="padding: 15px; text-align: left;">Avaliação</th>
                            <th style="padding: 15px; text-align: left; width: 30%;">Comentário</th>
                            <th style="padding: 15px; text-align: left;">Status</th>
                            <th style="padding: 15px; text-align: left;">Data</th>
                            <th style="padding: 15px; text-align: left;">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${reviews.map(rev => {
            const status = getStatusStyle(rev.status);
            return `
                                <tr style="border-bottom: 1px solid #f1f5f9;">
                                    <td style="padding: 15px; font-weight: 500;">${rev.product}</td>
                                    <td style="padding: 15px;">${rev.customer}</td>
                                    <td style="padding: 15px; color: #fbbf24;">${renderStars(rev.rating)}</td>
                                    <td style="padding: 15px; font-size: 13px; color: #64748b;">"${rev.comment}"</td>
                                    <td style="padding: 15px;">
                                        <span style="padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: ${status.bg}; color: ${status.color}; text-transform: uppercase;">
                                            ${status.text}
                                        </span>
                                    </td>
                                    <td style="padding: 15px; font-size: 13px;">${new Date(rev.date).toLocaleDateString('pt-BR')}</td>
                                    <td style="padding: 15px;">
                                        <button onclick="showToast('Aprovar')" style="background:none; border:none; cursor:pointer;" title="Aprovar">✅</button>
                                        <button onclick="showToast('Remover')" style="background:none; border:none; cursor:pointer;" title="Remover">❌</button>
                                    </td>
                                </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    // Renderizar Suporte
    async renderSupport() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;
        const tickets = AdminData.tickets;

        const getPriorityStyle = (p) => {
            const styles = {
                'high': { text: 'Alta', bg: '#fee2e2', color: '#991b1b' },
                'medium': { text: 'Média', bg: '#fef9c3', color: '#854d0e' },
                'low': { text: 'Baixa', bg: '#dcfce7', color: '#166534' }
            };
            return styles[p] || { text: p, bg: '#f1f5f9', color: '#475569' };
        }

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Central de Suporte</h1>
                    <p class="page-subtitle">Gerencie tickets e dúvidas de usuários.</p>
                </div>
                <div class="header-actions">
                    <button class="btn btn-primary" onclick="showToast('Abrir Ticket')">＋ Novo Ticket</button>
                </div>
            </div>

            <div class="data-table-container" style="background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <table class="data-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                            <th style="padding: 15px; text-align: left;">ID</th>
                            <th style="padding: 15px; text-align: left;">Assunto</th>
                            <th style="padding: 15px; text-align: left;">Cliente</th>
                            <th style="padding: 15px; text-align: left;">Prioridade</th>
                            <th style="padding: 15px; text-align: left;">Status</th>
                            <th style="padding: 15px; text-align: left;">Data</th>
                            <th style="padding: 15px; text-align: left;">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tickets.map(tkt => {
            const priority = getPriorityStyle(tkt.priority);
            return `
                                <tr style="border-bottom: 1px solid #f1f5f9;">
                                    <td style="padding: 15px; font-weight: 500;">${tkt.id}</td>
                                    <td style="padding: 15px;">${tkt.subject}</td>
                                    <td style="padding: 15px;">${tkt.customer}</td>
                                    <td style="padding: 15px;">
                                        <span style="padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: ${priority.bg}; color: ${priority.color}; text-transform: uppercase;">
                                            ${priority.text}
                                        </span>
                                    </td>
                                    <td style="padding: 15px;">
                                         <span style="padding: 4px 8px; border-radius: 4px; font-size: 11px; background: #f1f5f9; color: #475569; text-transform: uppercase;">${tkt.status}</span>
                                    </td>
                                    <td style="padding: 15px; font-size: 13px;">${new Date(tkt.date).toLocaleDateString('pt-BR')}</td>
                                    <td style="padding: 15px;">
                                        <button onclick="showToast('Responder')" style="background:none; border:none; cursor:pointer;" title="Responder">💬</button>
                                        <button onclick="showToast('Fechar Ticket')" style="background:none; border:none; cursor:pointer;" title="Fechar">🔒</button>
                                    </td>
                                </tr>
                            `;
        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    // Renderizar Relatórios
    renderReports() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Relatórios & Análises</h1>
                    <p class="page-subtitle">Extraia insights detalhados sobre o marketplace.</p>
                </div>
            </div>

            <div class="reports-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
                <!-- Relatório de Vendas -->
                <div class="report-card" style="background: #fff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); border-left: 4px solid #3b82f6;">
                    <h3 style="margin: 0 0 10px 0; font-size: 18px;">Relatório de Vendas Gerais</h3>
                    <p style="color: #64748b; font-size: 14px; margin-bottom: 20px;">Análise completa de performance de vendas, ticket médio e sazonalidade.</p>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn btn-secondary" onclick="showToast('Gerando PDF...')" style="flex:1; font-size: 13px;">📄 PDF</button>
                        <button class="btn btn-secondary" onclick="showToast('Gerando CSV...')" style="flex:1; font-size: 13px;">📊 CSV</button>
                    </div>
                </div>

                <!-- Relatório Financeiro -->
                <div class="report-card" style="background: #fff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); border-left: 4px solid #166534;">
                    <h3 style="margin: 0 0 10px 0; font-size: 18px;">Consolidado Financeiro</h3>
                    <p style="color: #64748b; font-size: 14px; margin-bottom: 20px;">Entradas, saídas, comissões apuradas e previsões de repasse.</p>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn btn-secondary" onclick="showToast('Gerando PDF...')" style="flex:1; font-size: 13px;">📄 PDF</button>
                        <button class="btn btn-secondary" onclick="showToast('Gerando Excel...')" style="flex:1; font-size: 13px;">💹 Excel</button>
                    </div>
                </div>

                <!-- Relatório de Usuários -->
                <div class="report-card" style="background: #fff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); border-left: 4px solid #a855f7;">
                    <h3 style="margin: 0 0 10px 0; font-size: 18px;">Crescimento de Usuários</h3>
                    <p style="color: #64748b; font-size: 14px; margin-bottom: 20px;">Novos cadastros, retenção (churn) e engajamento mensal.</p>
                     <div style="display: flex; gap: 10px;">
                        <button class="btn btn-secondary" onclick="showToast('Visualizar...')" style="flex:1; font-size: 13px;">👁️ Visualizar</button>
                    </div>
                </div>

                <!-- Relatório de Vendedores -->
                <div class="report-card" style="background: #fff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); border-left: 4px solid #f97316;">
                    <h3 style="margin: 0 0 10px 0; font-size: 18px;">Performance de Vendedores</h3>
                    <p style="color: #64748b; font-size: 14px; margin-bottom: 20px;">Top vendedores, tempo médio de envio e taxas de cancelamento.</p>
                     <div style="display: flex; gap: 10px;">
                        <button class="btn btn-secondary" onclick="showToast('Exportar Completo...')" style="flex:1; font-size: 13px;">📥 Exportar</button>
                    </div>
                </div>
            </div>
        `;
    },
    // Renderizar Configurações
    renderSettings() {
        const adminContent = document.getElementById('adminContent');
        if (!adminContent) return;
        const settings = AdminData.settings;

        adminContent.innerHTML = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Configurações da Plataforma</h1>
                    <p class="page-subtitle">Ajuste os parâmetros gerais do seu marketplace.</p>
                </div>
                <div class="header-actions">
                    <button class="btn btn-primary" onclick="showToast('Configurações Salvas!')">💾 Salvar Alterações</button>
                </div>
            </div>

            <div class="settings-container" style="max-width: 800px;">
                
                <!-- Informações Gerais -->
                <div class="settings-card" style="background: #fff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); margin-bottom: 20px;">
                    <h3 style="margin-top: 0; margin-bottom: 20px; font-size: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px;">Informações Gerais</h3>
                    
                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 10px; font-weight: 500; font-size: 14px;">Logotipo da Plataforma</label>
                        <div style="display: flex; align-items: center; gap: 20px;">
                            <div style="width: 80px; height: 80px; border: 1px dashed #cbd5e1; border-radius: 8px; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #f8fafc;">
                                <img id="logoPreview" src="https://via.placeholder.com/80?text=Logo" alt="Logo Preview" style="max-width: 100%; max-height: 100%; object-fit: contain;">
                            </div>
                            <div>
                                <input type="file" id="logoUpload" accept="image/*" style="display: none;" onchange="previewLogo(this)">
                                <button class="btn btn-secondary" onclick="document.getElementById('logoUpload').click()" style="margin-bottom: 5px; font-size: 13px;">📤 Carregar Nova Imagem</button>
                                <div style="font-size: 11px; color: #64748b;">Recomendado: 200x200px (PNG ou JPG)</div>
                            </div>
                        </div>
                    </div>

                    <div class="form-group" style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: 500; font-size: 14px;">Nome do Marketplace</label>
                        <input type="text" value="${settings.marketplace.name}" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; box-sizing: border-box;">
                    </div>

                    <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; font-size: 14px;">Email de Contato</label>
                            <input type="email" value="${settings.marketplace.email}" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; box-sizing: border-box;">
                        </div>
                        <div class="form-group" style="margin-bottom: 15px;">
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; font-size: 14px;">Telefone / WhatsApp</label>
                            <input type="text" value="${settings.marketplace.phone}" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; box-sizing: border-box;">
                        </div>
                    </div>
                </div>

                <!-- Comissões e Taxas -->
                <div class="settings-card" style="background: #fff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); margin-bottom: 20px;">
                    <h3 style="margin-top: 0; margin-bottom: 20px; font-size: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px;">Comissões e Taxas (%)</h3>
                    
                    <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px;">
                        <div class="form-group">
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; font-size: 14px;">Padrão Geral</label>
                            <input type="number" value="${settings.commissions.default}" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; box-sizing: border-box;">
                        </div>
                        <div class="form-group">
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; font-size: 14px;">Eletrônicos</label>
                            <input type="number" value="${settings.commissions.electronics}" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; box-sizing: border-box;">
                        </div>
                        <div class="form-group">
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; font-size: 14px;">Moda</label>
                            <input type="number" value="${settings.commissions.fashion}" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; box-sizing: border-box;">
                        </div>
                    </div>
                </div>

                <!-- Pagamentos -->
                <div class="settings-card" style="background: #fff; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <h3 style="margin-top: 0; margin-bottom: 20px; font-size: 18px; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px;">Métodos de Pagamento</h3>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 10px;">
                            <input type="checkbox" ${settings.payments.pix ? 'checked' : ''}>
                            <span>PIX</span>
                            <span style="font-size: 12px; background: #dcfce7; color: #166534; padding: 2px 6px; border-radius: 4px; margin-left: auto;">Instantâneo</span>
                        </label>
                        
                        <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 10px;">
                            <input type="checkbox" ${settings.payments.creditCard ? 'checked' : ''}>
                            <span>Cartão de Crédito</span>
                        </label>
                        
                        <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 10px;">
                            <input type="checkbox" ${settings.payments.boleto ? 'checked' : ''}>
                            <span>Boleto Bancário</span>
                        </label>
                    </div>

                     <div class="form-group">
                        <label style="display: block; margin-bottom: 5px; font-weight: 500; font-size: 14px;">Saque Mínimo para Vendedores (R$)</label>
                        <input type="number" value="${settings.payments.minWithdrawal}" style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; box-sizing: border-box;">
                    </div>
                </div>
            </div>
        `;
    },

    bindEvents() {
        // Nada específico por enquanto
    }
};

// Funções Globais
window.navigateAdmin = async function (section) {
    await AdminApp.navigate(section);
}

window.showToast = function (message) {
    alert(message);
}

window.clearNotifications = function () {
    alert('Notificações limpas');
}

window.previewLogo = function (input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            document.getElementById('logoPreview').src = e.target.result;
        }
        reader.readAsDataURL(input.files[0]);
    }
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    AdminApp.init();
});
