import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Clock, Store, Package, Star, Loader2, Edit2, Trash2, Plus, Search, Tag, Users, ShoppingBag } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { api } from '@/lib/api';
import { Store as StoreType, Product, Category, User, Order } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Admin = () => {
    const { user, isLoading: isAuthLoading, refreshUser } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');

    // Заявки
    const { data: storesList = [], isLoading: isStoresLoading } = useQuery({
        queryKey: ['stores'],
        queryFn: api.getStores,
        enabled: user?.role === 'admin'
    });

    const { data: productsList = [], isLoading: isProductsLoading } = useQuery({
        queryKey: ['products'],
        queryFn: () => api.getProducts(),
        enabled: user?.role === 'admin'
    });

    const { data: categoriesList = [], isLoading: isCategoriesLoading } = useQuery({
        queryKey: ['categories'],
        queryFn: api.getCategories,
        enabled: user?.role === 'admin'
    });

    const { data: usersList = [], isLoading: isUsersLoading } = useQuery({
        queryKey: ['users'],
        queryFn: api.getUsers,
        enabled: user?.role === 'admin'
    });

    const { data: ordersList = [], isLoading: isOrdersLoading } = useQuery({
        queryKey: ['orders'],
        queryFn: () => api.getOrders(),
        enabled: user?.role === 'admin'
    });

    const isLoadingData = isStoresLoading || isProductsLoading || isCategoriesLoading || isUsersLoading || isOrdersLoading;

    // Мутации
    const approveMutation = useMutation({
        mutationFn: (storeId: string) => api.updateStoreStatus(storeId, true),
        onSuccess: (_, storeId) => {
            queryClient.invalidateQueries({ queryKey: ['stores'] });
            const store = storesList.find(s => s.id === storeId);
            toast.success(`"${store?.name}" е одобрен!`);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async ({ id, type }: { id: string, type: string }) => {
            switch (type) {
                case 'store':
                case 'reject': await api.deleteStore(id); break;
                case 'product': await api.deleteProduct(id); break;
                case 'category': await api.deleteCategory(id); break;
                case 'user': await api.deleteUser(id); break;
            }
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: [variables.type === 'reject' ? 'stores' : variables.type + 's'] });
            if (variables.type === 'store') queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.success('Изтрито успешно');
            setIsDeleteModalOpen(false);
            setItemToDelete(null);
        }
    });

    const updateStoreMutation = useMutation({
        mutationFn: (store: Partial<StoreType>) => store.id ? api.updateStore(store.id, store) : api.createStore(store),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['stores'] });
            toast.success('Магазинът е запазен!');
            setIsStoreModalOpen(false);
            setEditingStore(null);
        }
    });

    const updateProductMutation = useMutation({
        mutationFn: (product: Partial<Product>) => product.id ? api.updateProduct(product.id, product) : api.createProduct(product),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.success('Продуктът е запазен!');
            setIsProductModalOpen(false);
            setEditingProduct(null);
        }
    });

    const updateCategoryMutation = useMutation({
        mutationFn: (category: Partial<Category>) => category.id ? api.updateCategory(category.id, category) : api.createCategory(category),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            toast.success('Категорията е запазена!');
            setIsCategoryModalOpen(false);
            setEditingCategory(null);
        }
    });

    const updateUserMutation = useMutation({
        mutationFn: (userData: Partial<User>) => userData.id ? api.updateUser(userData.id, userData) : api.createUser(userData),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            
            // Ако потребителят редактира себе си, синхронизираме сесията
            if (variables.id === user?.id) {
                refreshUser();
            }
            
            toast.success('Потребителят е запазен!');
            setIsUserModalOpen(false);
            setEditingUser(null);
        }
    });

    // Състояния на модалните прозорци
    const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [editingStore, setEditingStore] = useState<Partial<StoreType> | null>(null);
    const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
    const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
    const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
    const [itemToDelete, setItemToDelete] = useState<{ id: string; type: 'store' | 'product' | 'category' | 'user' | 'reject', name?: string } | null>(null);

    const pendingStores = useMemo(() => storesList.filter((s: StoreType) => !s.isApproved), [storesList]);
    const approvedStores = useMemo(() => storesList.filter((s: StoreType) => s.isApproved), [storesList]);
    
    // Логика за филтриране (useMemo за производителност)
    const filteredUsers = useMemo(() => usersList.filter((u: User) =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    ), [usersList, searchTerm]);

    const filteredProducts = useMemo(() => productsList.filter((p: Product) => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    ), [productsList, searchTerm]);

    const filteredCategories = useMemo(() => categoriesList.filter((c: Category) => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    ), [categoriesList, searchTerm]);

    const filteredOrders = useMemo(() => ordersList.filter((o: Order) =>
        o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())
    ), [ordersList, searchTerm]);

    const handleApprove = (id: string) => approveMutation.mutate(id);
    const handleUpdateStore = (e: React.FormEvent) => { e.preventDefault(); if (editingStore) updateStoreMutation.mutate(editingStore); };
    const handleUpdateProduct = (e: React.FormEvent) => { e.preventDefault(); if (editingProduct) updateProductMutation.mutate(editingProduct); };
    const handleUpdateCategory = (e: React.FormEvent) => { e.preventDefault(); if (editingCategory) updateCategoryMutation.mutate(editingCategory); };
    const handleUpdateUser = (e: React.FormEvent) => { e.preventDefault(); if (editingUser) updateUserMutation.mutate(editingUser); };
    const confirmDelete = () => { if (itemToDelete) deleteMutation.mutate({ id: itemToDelete.id, type: itemToDelete.type }); };

    const handleReject = (storeId: string) => { setItemToDelete({ id: storeId, type: 'reject' }); setIsDeleteModalOpen(true); };
    const handleDeleteStore = (id: string) => { setItemToDelete({ id, type: 'store' }); setIsDeleteModalOpen(true); };
    const handleDeleteProduct = (id: string) => { setItemToDelete({ id, type: 'product' }); setIsDeleteModalOpen(true); };
    const handleDeleteCategory = (categoryId: string) => { setItemToDelete({ id: categoryId, type: 'category' }); setIsDeleteModalOpen(true); };
    const handleDeleteUser = (id: string) => {
        if (id === user?.id) { toast.error('Не можете да изтриете собствения си акаунт'); return; }
        setItemToDelete({ id, type: 'user' }); setIsDeleteModalOpen(true);
    };

    // Пренасочване на неупълномощени потребители
    useEffect(() => {
        if (!isAuthLoading && (!user || user.role !== 'admin')) {
            toast.error('Нямате достъп до тази страница');
            navigate('/');
        }
    }, [isAuthLoading, user, navigate]);

    if (isAuthLoading || (user?.role === 'admin' && isLoadingData)) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </Layout>
        );
    }

    if (!user || user.role !== 'admin') {
        return null;
    }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Заглавна част */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-4xl font-bold text-foreground mb-2">
                    Админ панел
                </h1>
                <p className="text-muted-foreground text-lg">
                    Управлявай магазини, продукти, категории, потребители и поръчки
                </p>
            </motion.div>
            <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex gap-2 flex-wrap"
            >
                <Button onClick={() => { setEditingUser({}); setIsUserModalOpen(true); }} className="gap-2">
                    <Plus className="w-4 h-4" /> Потребител
                </Button>
                <Button variant="secondary" onClick={() => { setEditingStore({}); setIsStoreModalOpen(true); }} className="gap-2">
                    <Plus className="w-4 h-4" /> Магазин
                </Button>
                <Button variant="outline" onClick={() => { setEditingProduct({}); setIsProductModalOpen(true); }} className="gap-2">
                    <Plus className="w-4 h-4" /> Продукт
                </Button>
                <Button variant="ghost" onClick={() => { setEditingCategory({}); setIsCategoryModalOpen(true); }} className="gap-2">
                    <Tag className="w-4 h-4" /> Категория
                </Button>
            </motion.div>
        </div>

        {/* Статистика */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8"
        >
          <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Store className="w-5 h-5 text-primary" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {approvedStores.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Магазини</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-yellow-400/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {pendingStores.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Чакащи</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Package className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {productsList.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Продукти</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Tag className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {categoriesList.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Категории</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {usersList.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Потребители</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-orange-600" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {ordersList.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">Поръчки</p>
          </div>
        </motion.div>

        {/* Табове */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Tabs defaultValue="pending" className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <TabsList className="grid w-full max-w-3xl grid-cols-6">
                    <TabsTrigger value="pending" className="gap-2">
                        <Clock className="w-4 h-4" />
                        Чакащи
                    </TabsTrigger>
                    <TabsTrigger value="stores" className="gap-2">
                        <Store className="w-4 h-4" />
                        Магазини
                    </TabsTrigger>
                    <TabsTrigger value="products" className="gap-2">
                        <Package className="w-4 h-4" />
                        Продукти
                    </TabsTrigger>
                    <TabsTrigger value="categories" className="gap-2">
                        <Tag className="w-4 h-4" />
                        Категории
                    </TabsTrigger>
                    <TabsTrigger value="users" className="gap-2">
                        <Users className="w-4 h-4" />
                        Потребители
                    </TabsTrigger>
                    <TabsTrigger value="orders" className="gap-2">
                        <ShoppingBag className="w-4 h-4" />
                        Поръчки
                    </TabsTrigger>
                </TabsList>

                <div className="relative max-w-sm w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                        placeholder="Търсене..." 
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Чакащи магазини */}
            <TabsContent value="pending">
              {pendingStores.length > 0 ? (
                <div className="grid gap-4">
                  {pendingStores.map((store, index) => (
                    <motion.div
                      key={store.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-card rounded-xl p-6 border border-border hover:border-primary/50 transition-colors"
                    >
                      <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex gap-4 flex-1">
                          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-border">
                            <img
                              src={store.logo}
                              alt={store.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-foreground truncate">
                                {store.name}
                              </h3>
                              <Badge variant="secondary">{store.category}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                              {store.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span>👤 {store.ownerName}</span>
                              <span>🏫 {store.school}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 md:flex-col justify-center">
                          <Button
                            variant="default"
                            size="sm"
                            className="gap-1 flex-1 bg-green-600 hover:bg-green-700"
                            onClick={() => handleApprove(store.id)}
                            disabled={approveMutation.isPending}
                          >
                            {approveMutation.isPending && approveMutation.variables === store.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                            Одобри
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="gap-1 flex-1"
                            onClick={() => handleReject(store.id)}
                          >
                            <X className="w-4 h-4" />
                            Отхвърли
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed border-border">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">
                    Няма магазини чакащи одобрение
                  </p>
                </div>
              )}
            </TabsContent>

            {/* Одобрени магазини */}
            <TabsContent value="stores">
              <div className="grid gap-4">
                {approvedStores.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())).map((store, index) => (
                  <motion.div
                    key={store.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-card rounded-xl p-6 border border-border hover:border-primary/50 transition-colors group"
                  >
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex gap-4 flex-1">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-border">
                          <img
                            src={store.logo}
                            alt={store.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground truncate">
                              {store.name}
                            </h3>
                            <Badge variant="outline">{store.category}</Badge>
                            <Badge variant="default" className="bg-green-600/10 text-green-600 border-none">
                              Одобрен
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1 text-yellow-600">
                              <Star className="w-4 h-4 fill-yellow-600" />
                              {store.rating.toFixed(1)}
                            </span>
                            <span>{store.productCount} продукта</span>
                            <span>👤 {store.ownerName}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 md:flex-row items-center">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => { setEditingStore(store); setIsStoreModalOpen(true); }}
                            className="text-muted-foreground hover:text-primary"
                          >
                              <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleReject(store.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                              <Trash2 className="w-4 h-4" />
                          </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            {/* Управление на продукти */}
            <TabsContent value="products">
                <div className="grid gap-4">
                    {filteredProducts.length > 0 ? (
                        filteredProducts.map((product, index) => {
                            const store = storesList.find(s => s.id === product.storeId);
                            return (
                                <motion.div
                                    key={product.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="bg-card rounded-xl p-4 border border-border hover:border-primary/50 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-border">
                                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-semibold truncate">{product.name}</h4>
                                                <Badge variant="outline" className="text-[10px] uppercase">{product.category}</Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Магазин: <span className="text-foreground">{store?.name || 'Няма'}</span> • {product.price.toFixed(2)} лв.
                                            </p>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button 
                                                variant="ghost" 
                                                size="sm"
                                                onClick={() => { setEditingProduct(product); setIsProductModalOpen(true); }}
                                                className="h-8 w-8 p-0"
                                            >
                                                <Edit2 className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button 
                                                variant="ghost" 
                                                size="sm"
                                                onClick={() => handleDeleteProduct(product.id)}
                                                className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })
                    ) : (
                        <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed border-border">
                            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                            <p className="text-muted-foreground">Не са намерени продукти</p>
                        </div>
                    )}
                </div>
            </TabsContent>

            {/* Управление на категории */}
            <TabsContent value="categories">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCategories.length > 0 ? (
                        filteredCategories.map((category, index) => (
                            <motion.div
                                key={category.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-card rounded-xl p-4 border border-border flex items-center justify-between group shadow-sm hover:shadow-md transition-all"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                        <Tag className="w-4 h-4" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-medium">{category.name}</span>
                                    </div>
                                </div>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button 
                                        variant="ghost" 
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => { setEditingCategory(category); setIsCategoryModalOpen(true); }}
                                    >
                                        <Edit2 className="w-3.5 h-3.5" />
                                    </Button>
                                    <Button 
                                        variant="ghost" 
                                        size="icon"
                                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                        onClick={() => handleDeleteCategory(category.id)}
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12 bg-muted/30 rounded-xl border border-dashed border-border">
                            <Tag className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                            <p className="text-muted-foreground">Не са намерени категории</p>
                        </div>
                    )}
                </div>
            </TabsContent>

            {/* Управление на потребители */}
            <TabsContent value="users">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredUsers.length > 0 ? (
                        filteredUsers.map((u, index) => (
                            <motion.div
                                key={u.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-all group"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                                        <Users className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button 
                                            variant="ghost" 
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={() => { setEditingUser(u); setIsUserModalOpen(true); }}
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </Button>
                                        <Button 
                                            variant="ghost" 
                                            size="icon"
                                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                            onClick={() => handleDeleteUser(u.id)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                                <h3 className="font-bold text-lg mb-1">{u.name}</h3>
                                <p className="text-sm text-muted-foreground mb-4">{u.email}</p>
                                <div className="flex items-center justify-between">
                                    <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>
                                        {u.role === 'admin' ? 'Администратор' : 'Потребител'}
                                    </Badge>
                                    <span className="text-[10px] text-muted-foreground">
                                        От: {new Date(u.createdAt).toLocaleDateString('bg-BG')}
                                    </span>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-24 bg-muted/30 rounded-2xl border-2 border-dashed border-border/50">
                            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
                            <h3 className="text-xl font-medium text-foreground/70 mb-2">Няма намерени потребители</h3>
                            <p className="text-muted-foreground">Опитайте да потърсите с друго име или имейл</p>
                        </div>
                    )}
                </div>
            </TabsContent>

            {/* Управление на поръчки */}
            <TabsContent value="orders">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredOrders.length > 0 ? (
                        filteredOrders.map((order, index) => (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-card rounded-xl p-5 border border-border flex flex-col gap-4 shadow-sm hover:shadow-md transition-all"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Поръчка</span>
                                        <span className="font-mono font-bold text-lg">#{order.id.slice(0, 8)}</span>
                                    </div>
                                    <Badge variant={
                                        order.status === 'completed' ? 'default' : 
                                        order.status === 'confirmed' ? 'secondary' : 'outline'
                                    } className={
                                        order.status === 'completed' ? 'bg-green-500' : 
                                        order.status === 'confirmed' ? 'bg-blue-500' : 'text-yellow-600 border-yellow-600'
                                    }>
                                        {order.status === 'completed' ? 'Завършена' : 
                                         order.status === 'confirmed' ? 'Потвърдена' : 'Изчакваща'}
                                    </Badge>
                                </div>
                                
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Users className="w-4 h-4 text-muted-foreground" />
                                        <span className="font-medium">{order.customerName}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Clock className="w-4 h-4" />
                                        <span>{new Date(order.createdAt).toLocaleDateString('bg-BG')}</span>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-border flex justify-between items-center">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] text-muted-foreground uppercase font-bold">Сума</span>
                                        <span className="font-bold text-primary">{order.total.toFixed(2)} лв.</span>
                                    </div>
                                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
                                        {order.items.length} арт.
                                    </span>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-24 bg-muted/30 rounded-2xl border-2 border-dashed border-border/50">
                            <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
                            <h3 className="text-xl font-medium text-foreground/70 mb-2">Няма намерени поръчки</h3>
                            <p className="text-muted-foreground">Все още няма извършени транзакции в системата</p>
                        </div>
                    )}
                </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      {/* Модал за редакция/създаване на магазин */}
      <Dialog open={isStoreModalOpen} onOpenChange={setIsStoreModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <form onSubmit={handleUpdateStore}>
            <DialogHeader>
              <DialogTitle>{editingStore?.id ? 'Редактирай магазин' : 'Нов магазин'}</DialogTitle>
              <DialogDescription>
                Въведете детайлите на магазина тук.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Име</Label>
                <Input 
                    id="name" 
                    value={editingStore?.name || ''} 
                    onChange={e => setEditingStore(prev => ({...(prev || {}), name: e.target.value}))}
                    className="col-span-3" 
                    required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="owner" className="text-right">Собственик</Label>
                <Select 
                    value={editingStore?.userId} 
                    onValueChange={val => {
                        const owner = usersList.find((u: User) => u.id === val);
                        setEditingStore(prev => ({
                            ...(prev || {}), 
                            userId: val, 
                            ownerName: owner?.name || ''
                        }));
                    }}
                >
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Избери собственик" />
                    </SelectTrigger>
                    <SelectContent>
                        {usersList.map((u: User) => (
                            <SelectItem key={u.id} value={u.id}>
                                {u.name} ({u.email})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="school" className="text-right">Училище</Label>
                <Input 
                    id="school" 
                    value={editingStore?.school || ''} 
                    onChange={e => setEditingStore(prev => ({...(prev || {}), school: e.target.value}))}
                    className="col-span-3"
                    required 
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">Категория</Label>
                <Select 
                    value={editingStore?.category} 
                    onValueChange={val => setEditingStore(prev => ({...(prev || {}), category: val}))}
                >
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Избери категория" />
                    </SelectTrigger>
                    <SelectContent>
                        {categoriesList.map(cat => (
                            <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="desc" className="text-right">Описание</Label>
                <Textarea 
                    id="desc" 
                    value={editingStore?.description || ''} 
                    onChange={e => setEditingStore(prev => ({...(prev || {}), description: e.target.value}))}
                    className="col-span-3" 
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="logo" className="text-right">Лого URL</Label>
                <Input 
                    id="logo" 
                    value={editingStore?.logo || ''} 
                    onChange={e => setEditingStore(prev => ({...(prev || {}), logo: e.target.value}))}
                    className="col-span-3" 
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsStoreModalOpen(false)}>Отказ</Button>
              <Button type="submit" disabled={updateStoreMutation.isPending}>
                {updateStoreMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Запази
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Модал за редакция/създаване на продукт */}
      <Dialog open={isProductModalOpen} onOpenChange={setIsProductModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <form onSubmit={handleUpdateProduct}>
            <DialogHeader>
              <DialogTitle>{editingProduct?.id ? 'Редактирай продукт' : 'Нов продукт'}</DialogTitle>
              <DialogDescription>
                Въведете детайлите на продукта тук.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="p-name" className="text-right">Име</Label>
                <Input 
                    id="p-name" 
                    value={editingProduct?.name || ''} 
                    onChange={e => setEditingProduct(prev => ({...(prev || {}), name: e.target.value}))}
                    className="col-span-3" 
                    required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="p-store" className="text-right">Магазин</Label>
                <Select 
                    value={editingProduct?.storeId} 
                    onValueChange={val => setEditingProduct(prev => ({...(prev || {}), storeId: val}))}
                >
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Избери магазин" />
                    </SelectTrigger>
                    <SelectContent>
                        {approvedStores.map(s => (
                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="p-price" className="text-right">Цена (лв)</Label>
                <Input 
                    id="p-price" 
                    type="number" 
                    step="0.01"
                    value={editingProduct?.price || ''} 
                    onChange={e => setEditingProduct(prev => ({...(prev || {}), price: parseFloat(e.target.value)}))}
                    className="col-span-3"
                    required 
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="p-category" className="text-right">Категория</Label>
                <Select 
                    value={editingProduct?.category} 
                    onValueChange={val => setEditingProduct(prev => ({...(prev || {}), category: val}))}
                >
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Избери категория" />
                    </SelectTrigger>
                    <SelectContent>
                        {categoriesList.map(cat => (
                            <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="p-desc" className="text-right">Описание</Label>
                <Textarea 
                    id="p-desc" 
                    value={editingProduct?.description || ''} 
                    onChange={e => setEditingProduct(prev => ({...(prev || {}), description: e.target.value}))}
                    className="col-span-3" 
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="p-image" className="text-right">Снимка URL</Label>
                <Input 
                    id="p-image" 
                    value={editingProduct?.image || ''} 
                    onChange={e => setEditingProduct(prev => ({...(prev || {}), image: e.target.value}))}
                    className="col-span-3" 
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsProductModalOpen(false)}>Отказ</Button>
              <Button type="submit" disabled={updateProductMutation.isPending}>
                {updateProductMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Запази
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Модал за редакция/създаване на категория */}
      <Dialog open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <form onSubmit={handleUpdateCategory}>
            <DialogHeader>
              <DialogTitle>{editingCategory?.id ? 'Редактирай категория' : 'Нова категория'}</DialogTitle>
              <DialogDescription>
                Въведете името на категорията.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="c-name" className="text-right">Име</Label>
                <Input 
                    id="c-name" 
                    value={editingCategory?.name || ''} 
                    onChange={e => setEditingCategory(prev => ({...(prev || {}), name: e.target.value}))}
                    className="col-span-3" 
                    required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCategoryModalOpen(false)}>Отказ</Button>
              <Button type="submit" disabled={updateCategoryMutation.isPending}>
                {updateCategoryMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Запази
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Модал за редакция/създаване на потребител */}
      <Dialog open={isUserModalOpen} onOpenChange={setIsUserModalOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <form onSubmit={handleUpdateUser}>
            <DialogHeader>
              <DialogTitle>{editingUser?.id ? 'Редактирай потребител' : 'Нов потребител'}</DialogTitle>
              <DialogDescription>
                Управление на потребителски акаунт и роли.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="u-name" className="text-right">Име</Label>
                <Input 
                    id="u-name" 
                    value={editingUser?.name || ''} 
                    onChange={e => setEditingUser(prev => ({...(prev || {}), name: e.target.value}))}
                    className="col-span-3" 
                    required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="u-email" className="text-right">Имейл</Label>
                <Input 
                    id="u-email" 
                    type="email"
                    value={editingUser?.email || ''} 
                    onChange={e => setEditingUser(prev => ({...(prev || {}), email: e.target.value}))}
                    className="col-span-3" 
                    required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="u-pass" className="text-right">Парола</Label>
                <Input 
                    id="u-pass" 
                    type="password"
                    placeholder={editingUser?.id ? "Оставете празно за без промяна" : "Минимум 6 символа"}
                    onChange={e => setEditingUser(prev => ({...(prev || {}), password: e.target.value}))}
                    className="col-span-3" 
                    required={!editingUser?.id}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="u-role" className="text-right">Роля</Label>
                <Select 
                    value={editingUser?.role || 'user'} 
                    onValueChange={val => setEditingUser(prev => ({...(prev || {}), role: val as 'user' | 'admin'}))}
                >
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Избери роля" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="user">Потребител</SelectItem>
                        <SelectItem value="admin">Администратор</SelectItem>
                    </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsUserModalOpen(false)}>Отказ</Button>
              <Button type="submit" disabled={updateUserMutation.isPending}>
                {updateUserMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Запази
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Модал за потвърждение на изтриване */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="w-5 h-5" />
              Потвърдете изтриването
            </DialogTitle>
            <DialogDescription className="py-4">
              {itemToDelete?.type === 'reject' 
                ? 'Сигурни ли сте, че искате да отхвърлите и изтриете този магазин?'
                : itemToDelete?.type === 'store'
                ? 'Сигурни ли сте, че искате да изтриете този магазин? Всички продукти в него също ще бъдат изтрити.'
                : itemToDelete?.type === 'product'
                ? 'Сигурни ли сте, че искате да изтриете този продукт?'
                : itemToDelete?.type === 'category'
                ? 'Сигурни ли сте, че искате да изтриете тази категория?'
                : 'Сигурни ли сте, че искате да изтриете този потребител?'}
              <br />
              <span className="font-semibold text-foreground mt-2 block">
                Това действие е необратимо!
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
              Отказ
            </Button>
            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Изтрий
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Admin;
