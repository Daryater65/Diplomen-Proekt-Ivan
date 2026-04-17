import { createContext, useContext, ReactNode, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface User {
    id: string;
    email: string;
    name: string;
    role: string;
}

interface AuthContextType {
    user: User | null;
    login: (userData: User) => void;
    logout: () => void;
    refreshUser: () => Promise<void>;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const queryClient = useQueryClient();

    const { data: user = null, isLoading, refetch } = useQuery({
        queryKey: ['user', 'me'],
        queryFn: async () => {
            try {
                return await api.getMe();
            } catch (e) {
                return null;
            }
        },
        retry: false,
        staleTime: 1000 * 60, // 1 минута
        refetchOnWindowFocus: true,
    });

    const logoutMutation = useMutation({
        mutationFn: api.logout,
        onMutate: async () => {
            // Оптимистичен изход
            await queryClient.cancelQueries({ queryKey: ['user', 'me'] });
            queryClient.setQueryData(['user', 'me'], null);
        },
        onSuccess: () => {
            queryClient.clear();
            queryClient.setQueryData(['user', 'me'], null);
        }
    });

    const login = (userData: User) => {
        queryClient.setQueryData(['user', 'me'], userData);
    };

    const logout = () => {
        logoutMutation.mutate();
    };

    const refreshUser = useCallback(async () => {
        try {
            await api.refreshSession();
            await queryClient.invalidateQueries({ queryKey: ['user', 'me'] });
        } catch (e) {
            console.error('Неуспешна синхронизация на сесията', e);
        }
    }, [queryClient]);

    // Автоматична синхронизация при фокус
    useEffect(() => {
        const handleFocus = () => {
            if (user) {
                refreshUser();
            }
        };

        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, [user, refreshUser]);

    return (
        <AuthContext.Provider value={{ user, login, logout, refreshUser, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth трябва да се използва в AuthProvider');
    }
    return context;
};
