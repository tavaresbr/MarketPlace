// ============================================
// Products Module - MarketPlace
// ============================================

import { supabase } from './supabase.js'
import { Auth } from './auth.js'

export const Products = {
    // Inicializar (Produtos agora vêm do Supabase)
    init() {
        // Nada a fazer aqui
    },

    // Obter todos os produtos
    async getAll() {
        const { data, error } = await supabase
            .from('products')
            .select(`
                *,
                categories (name, slug),
                profiles (name)
            `)
            .eq('status', 'approved');

        if (error) {
            console.error('Erro ao buscar produtos:', error);
            return [];
        }

        return data.map(p => this.mapProduct(p));
    },

    // Mapear produto do Supabase para o formato do App
    mapProduct(p) {
        return {
            id: p.id,
            name: p.name,
            description: p.description,
            price: parseFloat(p.price),
            category: p.categories?.slug || 'others',
            categoryName: p.categories?.name || 'Geral',
            stock: p.stock,
            image: p.image_url,
            sellerId: p.seller_id,
            sellerName: p.profiles?.name || 'Vendedor',
            status: p.status,
            createdAt: p.created_at
        };
    },

    // Obter produto por ID
    async getById(id) {
        const { data, error } = await supabase
            .from('products')
            .select(`
                *,
                categories (name, slug),
                profiles (name)
            `)
            .eq('id', id)
            .single();

        if (error) return null;
        return this.mapProduct(data);
    },

    // Criar novo produto
    async create(data) {
        const user = Auth.getCurrentUser();
        if (!user) {
            return { success: false, message: 'Você precisa estar logado.' };
        }

        // Buscar ID da categoria pelo slug
        const { data: category } = await supabase
            .from('categories')
            .select('id')
            .eq('slug', data.category)
            .single();

        const { data: product, error } = await supabase
            .from('products')
            .insert([{
                name: data.name.trim(),
                description: data.description?.trim(),
                price: parseFloat(data.price),
                category_id: category?.id,
                stock: parseInt(data.stock) || 1,
                image_url: data.image,
                seller_id: user.id,
                status: 'approved' // Para fins de demo, já aprovamos
            }])
            .select()
            .single();

        if (error) return { success: false, message: error.message };
        return { success: true, product: this.mapProduct(product) };
    },

    // Atualizar produto
    async update(id, data) {
        const user = Auth.getCurrentUser();
        if (!user) return { success: false, message: 'Não autorizado.' };

        // Buscar ID da categoria se mudou
        let categoryId = undefined;
        if (data.category) {
            const { data: cat } = await supabase
                .from('categories')
                .select('id')
                .eq('slug', data.category)
                .single();
            categoryId = cat?.id;
        }

        const { data: product, error } = await supabase
            .from('products')
            .update({
                name: data.name,
                description: data.description,
                price: data.price ? parseFloat(data.price) : undefined,
                category_id: categoryId,
                stock: data.stock !== undefined ? parseInt(data.stock) : undefined,
                image_url: data.image
            })
            .eq('id', id)
            .eq('seller_id', user.id)
            .select()
            .single();

        if (error) return { success: false, message: error.message };
        return { success: true, product: this.mapProduct(product) };
    },

    // Deletar produto
    async delete(id) {
        const user = Auth.getCurrentUser();
        if (!user) return { success: false, message: 'Não autorizado.' };

        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', id)
            .eq('seller_id', user.id);

        if (error) return { success: false, message: error.message };
        return { success: true };
    },

    // Buscar produtos (Simulado via filtro local para simplicidade, ou query Supabase)
    async search(query) {
        const { data, error } = await supabase
            .from('products')
            .select('*, categories(name, slug), profiles(name)')
            .ilike('name', `%${query}%`)
            .eq('status', 'approved');

        if (error) return [];
        return data.map(p => this.mapProduct(p));
    },

    // Filtrar por categoria
    async filterByCategory(categorySlug) {
        if (!categorySlug || categorySlug === 'all') {
            return this.getAll();
        }

        const { data, error } = await supabase
            .from('products')
            .select('*, categories(name, slug), profiles(name)')
            .eq('status', 'approved')
            .eq('categories.slug', categorySlug);

        // Nota: O filtro acima pode requerer join complexo ou filtro na categoria
        // Vamos simplificar buscando o ID da categoria primeiro
        const { data: category } = await supabase
            .from('categories')
            .select('id')
            .eq('slug', categorySlug)
            .single();

        if (!category) return [];

        const { data: prods, error: err } = await supabase
            .from('products')
            .select('*, categories(name, slug), profiles(name)')
            .eq('status', 'approved')
            .eq('category_id', category.id);

        if (err) return [];
        return prods.map(p => this.mapProduct(p));
    },

    // Obter produtos do usuário
    async getByUser(userId) {
        const { data, error } = await supabase
            .from('products')
            .select('*, categories(name, slug), profiles(name)')
            .eq('seller_id', userId);

        if (error) return [];
        return data.map(p => this.mapProduct(p));
    },

    // Formatar preço (mantido)
    formatPrice(price) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(price);
    },

    // Parcelamento (mantido)
    getInstallments(price, maxInstallments = 12) {
        const minInstallment = 50;
        let installments = maxInstallments;
        while (installments > 1 && (price / installments) < minInstallment) {
            installments--;
        }
        const installmentValue = price / installments;
        return {
            count: installments,
            value: installmentValue,
            formatted: `${installments}x de ${this.formatPrice(installmentValue)} sem juros`
        };
    },

    // Obter nome da categoria (mantido)
    getCategoryName(category) {
        const categories = {
            electronics: 'Eletrônicos',
            fashion: 'Moda',
            home: 'Casa',
            sports: 'Esportes',
            toys: 'Brinquedos'
        };
        return categories[category] || category;
    }
};

window.Products = Products;

