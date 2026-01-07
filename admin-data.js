// ============================================
// Admin Data Layer - Sample Data for Demo
// ============================================

export const AdminData = {
    // ========== USERS ==========
    users: [
        { id: 'usr1', name: 'Maria Silva', email: 'maria@email.com', phone: '(11) 99999-1111', status: 'active', orders: 15, spent: 4500.00, createdAt: '2024-01-15' },
        { id: 'usr2', name: 'João Santos', email: 'joao@email.com', phone: '(11) 99999-2222', status: 'active', orders: 8, spent: 2100.00, createdAt: '2024-02-20' },
        { id: 'usr3', name: 'Ana Costa', email: 'ana@email.com', phone: '(11) 99999-3333', status: 'blocked', orders: 3, spent: 890.00, createdAt: '2024-03-10' },
        { id: 'usr4', name: 'Pedro Lima', email: 'pedro@email.com', phone: '(11) 99999-4444', status: 'active', orders: 22, spent: 7800.00, createdAt: '2024-01-05' },
        { id: 'usr5', name: 'Carla Mendes', email: 'carla@email.com', phone: '(11) 99999-5555', status: 'active', orders: 5, spent: 1200.00, createdAt: '2024-04-01' },
    ],

    // ========== SELLERS ==========
    sellers: [
        { id: 'sel1', name: 'TechStore Oficial', email: 'tech@store.com', cnpj: '12.345.678/0001-90', status: 'approved', products: 45, sales: 234, revenue: 156000.00, rating: 4.8, kycStatus: 'verified', createdAt: '2024-01-01' },
        { id: 'sel2', name: 'ModaFashion', email: 'moda@fashion.com', cnpj: '23.456.789/0001-01', status: 'approved', products: 120, sales: 456, revenue: 89000.00, rating: 4.5, kycStatus: 'verified', createdAt: '2024-02-15' },
        { id: 'sel3', name: 'Casa & Lar', email: 'casa@lar.com', cnpj: '34.567.890/0001-12', status: 'pending', products: 30, sales: 0, revenue: 0, rating: 0, kycStatus: 'pending', createdAt: '2024-11-20' },
        { id: 'sel4', name: 'SportMax', email: 'sport@max.com', cnpj: '45.678.901/0001-23', status: 'approved', products: 78, sales: 189, revenue: 67000.00, rating: 4.7, kycStatus: 'verified', createdAt: '2024-03-10' },
        { id: 'sel5', name: 'BrinquedoMania', email: 'brinquedo@mania.com', cnpj: '56.789.012/0001-34', status: 'rejected', products: 0, sales: 0, revenue: 0, rating: 0, kycStatus: 'rejected', createdAt: '2024-11-25' },
    ],

    // ========== PRODUCTS ==========
    products: [
        { id: 'prd1', name: 'iPhone 15 Pro Max', seller: 'TechStore Oficial', category: 'Eletrônicos', price: 9499.00, stock: 15, status: 'approved', sales: 45, createdAt: '2024-10-01' },
        { id: 'prd2', name: 'Samsung Galaxy S24', seller: 'TechStore Oficial', category: 'Eletrônicos', price: 8999.00, stock: 20, status: 'approved', sales: 38, createdAt: '2024-10-05' },
        { id: 'prd3', name: 'Vestido Floral', seller: 'ModaFashion', category: 'Moda', price: 189.90, stock: 50, status: 'approved', sales: 120, createdAt: '2024-09-15' },
        { id: 'prd4', name: 'Tênis Nike Air Max', seller: 'SportMax', category: 'Esportes', price: 799.90, stock: 30, status: 'approved', sales: 67, createdAt: '2024-08-20' },
        { id: 'prd5', name: 'Smart TV 55 OLED', seller: 'TechStore Oficial', category: 'Eletrônicos', price: 5499.00, stock: 8, status: 'pending', sales: 0, createdAt: '2024-11-28' },
        { id: 'prd6', name: 'Sofá Retrátil', seller: 'Casa & Lar', category: 'Casa', price: 2899.00, stock: 5, status: 'pending', sales: 0, createdAt: '2024-11-29' },
        { id: 'prd7', name: 'Bicicleta Aro 29', seller: 'SportMax', category: 'Esportes', price: 1899.00, stock: 12, status: 'approved', sales: 23, createdAt: '2024-07-10' },
        { id: 'prd8', name: 'LEGO Star Wars', seller: 'BrinquedoMania', category: 'Brinquedos', price: 499.90, stock: 0, status: 'rejected', sales: 0, createdAt: '2024-11-25' },
    ],

    // ========== ORDERS ==========
    orders: [
        { id: 'ORD001', customer: 'Maria Silva', seller: 'TechStore Oficial', product: 'iPhone 15 Pro Max', total: 9499.00, status: 'delivered', payment: 'paid', date: '2024-11-15', tracking: 'BR123456789' },
        { id: 'ORD002', customer: 'João Santos', seller: 'ModaFashion', product: 'Vestido Floral', total: 189.90, status: 'shipped', payment: 'paid', date: '2024-11-28', tracking: 'BR987654321' },
        { id: 'ORD003', customer: 'Pedro Lima', seller: 'SportMax', product: 'Tênis Nike Air Max', total: 799.90, status: 'processing', payment: 'paid', date: '2024-11-30', tracking: null },
        { id: 'ORD004', customer: 'Carla Mendes', seller: 'TechStore Oficial', product: 'Samsung Galaxy S24', total: 8999.00, status: 'pending', payment: 'pending', date: '2024-12-01', tracking: null },
        { id: 'ORD005', customer: 'Ana Costa', seller: 'SportMax', product: 'Bicicleta Aro 29', total: 1899.00, status: 'cancelled', payment: 'refunded', date: '2024-11-20', tracking: null },
        { id: 'ORD006', customer: 'Maria Silva', seller: 'ModaFashion', product: 'Vestido Floral', total: 379.80, status: 'delivered', payment: 'paid', date: '2024-11-10', tracking: 'BR111222333' },
    ],

    // ========== TRANSACTIONS ==========
    transactions: [
        { id: 'TXN001', type: 'sale', seller: 'TechStore Oficial', amount: 9499.00, commission: 949.90, net: 8549.10, status: 'completed', date: '2024-11-15' },
        { id: 'TXN002', type: 'sale', seller: 'ModaFashion', amount: 189.90, commission: 19.00, net: 170.90, status: 'completed', date: '2024-11-28' },
        { id: 'TXN003', type: 'withdrawal', seller: 'TechStore Oficial', amount: 50000.00, commission: 0, net: 50000.00, status: 'pending', date: '2024-11-30' },
        { id: 'TXN004', type: 'refund', seller: 'SportMax', amount: -1899.00, commission: 0, net: -1899.00, status: 'completed', date: '2024-11-21' },
        { id: 'TXN005', type: 'withdrawal', seller: 'ModaFashion', amount: 25000.00, commission: 0, net: 25000.00, status: 'approved', date: '2024-11-29' },
    ],

    // ========== CATEGORIES ==========
    categories: [
        { id: 'cat1', name: 'Eletrônicos', slug: 'electronics', products: 85, active: true, commission: 10 },
        { id: 'cat2', name: 'Moda', slug: 'fashion', products: 230, active: true, commission: 15 },
        { id: 'cat3', name: 'Casa', slug: 'home', products: 156, active: true, commission: 12 },
        { id: 'cat4', name: 'Esportes', slug: 'sports', products: 98, active: true, commission: 12 },
        { id: 'cat5', name: 'Brinquedos', slug: 'toys', products: 67, active: true, commission: 15 },
        { id: 'cat6', name: 'Automotivo', slug: 'automotive', products: 45, active: false, commission: 10 },
    ],

    // ========== REVIEWS ==========
    reviews: [
        { id: 'rev1', product: 'iPhone 15 Pro Max', customer: 'Maria Silva', rating: 5, comment: 'Excelente produto! Entrega rápida.', status: 'approved', date: '2024-11-18' },
        { id: 'rev2', product: 'Vestido Floral', customer: 'Carla Mendes', rating: 4, comment: 'Bonito, mas o tecido poderia ser melhor.', status: 'approved', date: '2024-11-20' },
        { id: 'rev3', product: 'Tênis Nike Air Max', customer: 'Pedro Lima', rating: 5, comment: 'Muito confortável!', status: 'pending', date: '2024-11-30' },
        { id: 'rev4', product: 'Samsung Galaxy S24', customer: 'João Santos', rating: 1, comment: 'Produto veio com defeito. PÉSSIMO!', status: 'flagged', date: '2024-11-25' },
    ],

    // ========== SUPPORT TICKETS ==========
    tickets: [
        { id: 'TKT001', subject: 'Produto não chegou', customer: 'Ana Costa', type: 'complaint', priority: 'high', status: 'open', date: '2024-11-30' },
        { id: 'TKT002', subject: 'Dúvida sobre pagamento', customer: 'João Santos', type: 'question', priority: 'medium', status: 'in_progress', date: '2024-11-29' },
        { id: 'TKT003', subject: 'Troca de produto', customer: 'Maria Silva', type: 'exchange', priority: 'low', status: 'closed', date: '2024-11-25' },
        { id: 'TKT004', subject: 'Vendedor não responde', customer: 'Pedro Lima', type: 'complaint', priority: 'high', status: 'open', date: '2024-12-01' },
    ],

    // ========== NOTIFICATIONS ==========
    notifications: [
        { id: 'not1', title: 'Novo vendedor aguardando aprovação', text: 'Casa & Lar enviou documentos para análise', type: 'warning', unread: true, time: 'Há 5 min' },
        { id: 'not2', title: 'Produto pendente de moderação', text: '2 novos produtos para aprovar', type: 'info', unread: true, time: 'Há 15 min' },
        { id: 'not3', title: 'Solicitação de saque', text: 'TechStore solicitou saque de R$ 50.000', type: 'warning', unread: true, time: 'Há 1 hora' },
        { id: 'not4', title: 'Ticket de suporte urgente', text: 'Cliente reportou problema grave', type: 'danger', unread: true, time: 'Há 2 horas' },
        { id: 'not5', title: 'Meta de vendas atingida!', text: 'Vendas do mês ultrapassaram R$ 500.000', type: 'success', unread: false, time: 'Ontem' },
    ],

    // ========== DASHBOARD METRICS ==========
    metrics: {
        totalSales: 523450.00,
        salesGrowth: 12.5,
        totalOrders: 1234,
        ordersGrowth: 8.3,
        activeSellers: 156,
        sellersGrowth: 5.2,
        activeProducts: 2345,
        productsGrowth: -2.1,
        pendingProducts: 23,
        pendingWithdrawals: 5,
        openTickets: 12,
        conversionRate: 3.2
    },

    // ========== CHART DATA ==========
    chartData: {
        salesByMonth: [
            { month: 'Jul', value: 45000 },
            { month: 'Ago', value: 52000 },
            { month: 'Set', value: 48000 },
            { month: 'Out', value: 61000 },
            { month: 'Nov', value: 78000 },
            { month: 'Dez', value: 85000 }
        ],
        salesByCategory: [
            { category: 'Eletrônicos', value: 35, color: '#3b82f6' },
            { category: 'Moda', value: 25, color: '#22c55e' },
            { category: 'Casa', value: 20, color: '#f59e0b' },
            { category: 'Outros', value: 20, color: '#a855f7' }
        ],
        recentActivity: [
            { action: 'Novo pedido', detail: 'ORD004 - R$ 8.999,00', time: 'Agora' },
            { action: 'Produto aprovado', detail: 'Samsung Galaxy S24', time: '5 min' },
            { action: 'Vendedor aprovado', detail: 'SportMax', time: '15 min' },
            { action: 'Ticket resolvido', detail: 'TKT003 - Troca de produto', time: '1 hora' },
            { action: 'Saque processado', detail: 'ModaFashion - R$ 25.000', time: '2 horas' },
        ]
    },

    // ========== SETTINGS ==========
    settings: {
        marketplace: {
            name: 'MarketPlace',
            email: 'contato@marketplace.com',
            phone: '(11) 3000-0000',
            address: 'São Paulo - SP'
        },
        commissions: {
            default: 10,
            electronics: 10,
            fashion: 15,
            home: 12,
            sports: 12,
            toys: 15
        },
        payments: {
            pix: true,
            creditCard: true,
            boleto: true,
            minWithdrawal: 100.00
        }
    },

    // ========== AUDIT LOG ==========
    auditLog: [
        { id: 'log1', user: 'Admin', action: 'Aprovou vendedor', target: 'SportMax', ip: '192.168.1.1', date: '2024-12-01 10:30' },
        { id: 'log2', user: 'Admin', action: 'Bloqueou usuário', target: 'Ana Costa', ip: '192.168.1.1', date: '2024-12-01 09:15' },
        { id: 'log3', user: 'Financeiro', action: 'Aprovou saque', target: 'ModaFashion', ip: '192.168.1.2', date: '2024-11-30 16:45' },
        { id: 'log4', user: 'Moderador', action: 'Rejeitou produto', target: 'LEGO Star Wars', ip: '192.168.1.3', date: '2024-11-30 14:20' },
    ]
};

// Helper functions
const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
};

const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('pt-BR');
};

const formatNumber = (num) => {
    return new Intl.NumberFormat('pt-BR').format(num);
};
