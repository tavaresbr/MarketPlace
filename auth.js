// ============================================
// Authentication Module - MarketPlace
// ============================================

import { supabase } from './supabase.js'

export const Auth = {
    // Inicializar (não é mais necessário para localStorage)
    init() {
        // Nada a fazer aqui por enquanto
    },

    // Obter todos os usuários (Não é comum no client-side com Supabase, mas mantemos interface)
    async getUsers() {
        const { data, error } = await supabase.from('profiles').select('*');
        if (error) return [];
        return data;
    },

    // Registrar novo usuário
    async register(name, email, password) {
        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    name: name
                }
            }
        });

        if (error) return { success: false, message: error.message };

        return { success: true, user: data.user };
    },

    // Login
    async login(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) return { success: false, message: error.message };

        // Buscar perfil do usuário para ter o nome
        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

        const user = {
            ...data.user,
            name: profile ? profile.name : (data.user.user_metadata?.name || 'Usuário')
        };

        return { success: true, user: user };
    },

    // Logout
    async logout() {
        await supabase.auth.signOut();
    },

    // Verificar se está logado (síncrono para UI, mas requer sessão carregada)
    isLoggedIn() {
        return !!this.getCurrentUser();
    },

    // Obter usuário atual
    getCurrentUser() {
        // Nota: No Supabase isso é assíncrono normalmente via getSession(), 
        // mas para manter a compatibilidade com a interface síncrona do app,
        // usaremos auth.getUser() ou manteremos uma referência local após o login.
        // O ideal seria refatorar o App para lidar com promessas.

        // Tentativa de obter do cache do Supabase persistido
        const sessionStr = localStorage.getItem('sb-fbaivtikvxmkeixwzqqs-auth-token');
        if (!sessionStr) return null;

        try {
            const session = JSON.parse(sessionStr);
            if (!session || !session.user) return null;

            return {
                id: session.user.id,
                name: session.user.user_metadata?.name || 'Usuário',
                email: session.user.email
            };
        } catch (e) {
            return null;
        }
    },

    // Validar email
    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    // Buscar perfil detalhado
    async getProfile(userId) {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) return null;
        return data;
    },

    // Atualizar perfil
    async updateProfile(userId, profileData) {
        // Se o nome mudar no perfil, também atualizamos a metadata do Auth para manter consistência
        if (profileData.name) {
            await supabase.auth.updateUser({
                data: { name: profileData.name }
            });
        }

        const { data, error } = await supabase
            .from('profiles')
            .update(profileData)
            .eq('id', userId)
            .select()
            .single();

        if (error) return { success: false, message: error.message };
        return { success: true, profile: data };
    },

    // Atualizar Email
    async updateEmail(newEmail) {
        try {
            // Verificar sessão antes
            const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
            if (sessionError || !sessionData.session) {
                return { success: false, message: 'Sessão expirada. Faça login novamente.' };
            }

            // Tentar atualizar
            const { data, error } = await supabase.auth.updateUser({ email: newEmail });

            if (error) throw error;

            // Verifica se a mudança foi aplicada imediatamente
            const isUpdated = data.user && data.user.email === newEmail;

            return { success: true, data, isUpdated };
        } catch (error) {
            console.error('Error updating email:', error);
            // Mensagens amigáveis para erros comuns
            if (error.message.includes('rate limit')) {
                return { success: false, message: 'Muitas tentativas. Aguarde um momento.' };
            }
            if (error.message.includes('unique constraint')) {
                return { success: false, message: 'Este e-mail já está em uso.' };
            }
            if (error.status === 422) {
                return { success: false, message: 'Formato de e-mail inválido ou domínio não permitido.' };
            }

            return { success: false, message: error.message || 'Erro desconhecido ao atualizar e-mail' };
        }
    }
};

// Tornar global para compatibilidade com os scripts que não usam import ainda
window.Auth = Auth;

