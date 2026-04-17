import { Store, Product, Category, Review, Order, User } from "@/types";

const API_BASE_URL = 'http://localhost:3001';

export const api = {
    login: async (credentials: { email: string; password: string }) => {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials),
            credentials: 'include'
        });
        if (!res.ok) {
            const error = await res.json();
            throw new Error(error.message || 'Входът е неуспешен');
        }
        return res.json();
    },

    register: async (userData: { email: string; password: string; name: string }) => {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
            credentials: 'include'
        });
        if (!res.ok) {
            const error = await res.json();
            throw new Error(error.message || 'Регистрацията е неуспешна');
        }
        return res.json();
    },
    getStores: async () => {
        const res = await fetch(`${API_BASE_URL}/stores`, {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно извличане на магазините');
        return res.json();
    },

    getStore: async (id: string) => {
        const res = await fetch(`${API_BASE_URL}/stores/${id}`, {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно извличане на магазина');
        return res.json();
    },

    getProducts: async (params?: { storeId?: string; category?: string }) => {
        const url = new URL(`${API_BASE_URL}/products`);
        if (params?.storeId) url.searchParams.append('storeId', params.storeId);
        if (params?.category) url.searchParams.append('category', params.category);

        const res = await fetch(url.toString(), {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно извличане на продуктите');
        return res.json();
    },

    getProduct: async (id: string) => {
        const res = await fetch(`${API_BASE_URL}/products/${id}`, {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно извличане на продукта');
        return res.json();
    },

    getReviews: async (productId: string) => {
        const res = await fetch(`${API_BASE_URL}/reviews?productId=${productId}`, {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно извличане на отзивите');
        return res.json();
    },

    createOrder: async (orderData: {
        items: { productId: string; quantity: number }[];
        customerName: string;
        customerEmail: string;
        customerPhone: string;
    }) => {
        const res = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно създаване на поръчката');
        return res.json();
    },

    getOrders: async (customerEmail?: string) => {
        const url = new URL(`${API_BASE_URL}/orders`);
        if (customerEmail) url.searchParams.append('customerEmail', customerEmail);
        
        const res = await fetch(url.toString(), {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно извличане на поръчките');
        return res.json();
    },

    createStore: async (storeData: Partial<Store>) => {
        const res = await fetch(`${API_BASE_URL}/stores`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(storeData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно създаване на магазина');
        return res.json();
    },

    updateStoreStatus: async (id: string, isApproved: boolean) => {
        const res = await fetch(`${API_BASE_URL}/stores/${id}/status`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ isApproved }),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно обновяване на статуса на магазина');
        return res.json();
    },
    
    updateStore: async (id: string, storeData: Partial<Store>) => {
        const res = await fetch(`${API_BASE_URL}/stores/${id}`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(storeData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно обновяване на магазина');
        return res.json();
    },

    deleteStore: async (id: string) => {
        const res = await fetch(`${API_BASE_URL}/stores/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно изтриване на магазина');
    },

    createProduct: async (productData: Partial<Product>) => {
        const res = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно създаване на продукта');
        return res.json();
    },

    updateProduct: async (id: string, productData: Partial<Product>) => {
        const res = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно обновяване на продукта');
        return res.json();
    },

    deleteProduct: async (id: string) => {
        const res = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно изтриване на продукта');
    },

    getCategories: async () => {
        const res = await fetch(`${API_BASE_URL}/categories`, {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно извличане на категориите');
        return res.json();
    },

    createCategory: async (categoryData: Partial<Category>) => {
        const res = await fetch(`${API_BASE_URL}/categories`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(categoryData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно създаване на категорията');
        return res.json();
    },

    updateCategory: async (id: string, categoryData: Partial<Category>) => {
        const res = await fetch(`${API_BASE_URL}/categories/${id}`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(categoryData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно обновяване на категорията');
        return res.json();
    },

    deleteCategory: async (id: string) => {
        const res = await fetch(`${API_BASE_URL}/categories/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно изтриване на категорията');
    },

    createReview: async (reviewData: {
        productId: string;
        authorName: string;
        rating: number;
        comment: string;
    }) => {
        const res = await fetch(`${API_BASE_URL}/reviews`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reviewData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно създаване на отзива');
        return res.json();
    },
    getCurrentUser: async (id: string) => {
        const res = await fetch(`${API_BASE_URL}/auth/user/${id}`, {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно извличане на потребителя');
        return res.json();
    },

    getUsers: async () => {
        const res = await fetch(`${API_BASE_URL}/users`, {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно извличане на потребителите');
        return res.json();
    },

    createUser: async (userData: Partial<User>) => {
        const res = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно създаване на потребителя');
        return res.json();
    },

    updateUser: async (id: string, userData: Partial<User>) => {
        const res = await fetch(`${API_BASE_URL}/users/${id}`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData),
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно обновяване на потребителя');
        return res.json();
    },

    deleteUser: async (id: string) => {
        const res = await fetch(`${API_BASE_URL}/users/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно изтриване на потребителя');
    },

    refreshSession: async () => {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Неуспешно обновяване на сесията');
        return res.json();
    },

    getMe: async () => {
        const res = await fetch(`${API_BASE_URL}/auth/me`, {
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Не сте удостоверени');
        return res.json();
    },

    logout: async () => {
        const res = await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        if (!res.ok) throw new Error('Изходът е неуспешен');
        return res.json();
    }
};
