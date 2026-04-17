import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, MapPin, Calendar, Package, Plus, Loader2 } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ProductCard from '@/components/ui/ProductCard';
import { api } from '@/lib/api';
import { Store, Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from 'sonner';

const StoreDetail = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const [store, setStore] = useState<Store | null>(null);
    const [storeProducts, setStoreProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddingProduct, setIsAddingProduct] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        image: 'https://images.unsplash.com/photo-152327533bc62-171148272331?w=400&h=400&fit=crop',
        category: ''
    });

    const fetchData = useCallback(async () => {
        if (!id) return;
        try {
            const [storeData, productsData] = await Promise.all([
                api.getStore(id),
                api.getProducts({ storeId: id })
            ]);
            setStore(storeData);
            setStoreProducts(productsData);
        } catch (error) {
            console.error('Неуспешно извличане на детайлите за магазина:', error);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleAddProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;

        setIsAddingProduct(true);
        try {
            await api.createProduct({
                ...newProduct,
                price: parseFloat(newProduct.price),
                storeId: id
            });
            toast.success('Продуктът е добавен успешно!');
            setIsDialogOpen(false);
            setNewProduct({
                name: '',
                description: '',
                price: '',
                image: 'https://images.unsplash.com/photo-152327533bc62-171148272331?w=400&h=400&fit=crop',
                category: ''
            });
            fetchData(); // Обнови списъка
        } catch (error) {
            toast.error('Грешка при добавяне на продукта');
        } finally {
            setIsAddingProduct(false);
        }
    };

    if (isLoading) {
        return (
            <Layout>
                <div className="container mx-auto px-4 py-16 text-center">
                    <div className="h-48 bg-muted animate-pulse rounded-xl mb-8" />
                    <div className="h-12 w-48 bg-muted animate-pulse rounded mx-auto" />
                </div>
            </Layout>
        );
    }

    if (!store) {
        return (
            <Layout>
                <div className="container mx-auto px-4 py-16 text-center">
                    <h1 className="text-2xl font-bold text-foreground mb-4">
                        Магазинът не е намерен
                    </h1>
                    <Link to="/stores">
                        <Button>Обратно към магазините</Button>
                    </Link>
                </div>
            </Layout>
        );
    }

    const isOwner = user && user.name === store.ownerName;

    return (
        <Layout>
            {/* Обложка */}
            <div className="relative h-48 md:h-64 overflow-hidden">
                <img
                    src={store.coverImage}
                    alt={store.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
            </div>

            <div className="container mx-auto px-4">
                {/* Заглавна част на магазина */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="relative -mt-16 mb-8"
                >
                    <div className="flex justify-between items-end mb-4">
                        <Link to="/stores">
                            <Button variant="ghost" size="sm" className="gap-2">
                                <ArrowLeft className="w-4 h-4" />
                                Всички магазини
                            </Button>
                        </Link>

                        {isOwner && (
                            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button className="gap-2">
                                        <Plus className="w-4 h-4" />
                                        Добави продукт
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                    <DialogHeader>
                                        <DialogTitle>Добави нов продукт</DialogTitle>
                                        <DialogDescription>
                                            Попълнете детайлите за вашия продукт тук.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form onSubmit={handleAddProduct} className="space-y-4 py-4">
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="name" className="text-right">Име</Label>
                                            <Input
                                                id="name"
                                                className="col-span-3"
                                                value={newProduct.name}
                                                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="price" className="text-right">Цена (лв.)</Label>
                                            <Input
                                                id="price"
                                                type="number"
                                                step="0.01"
                                                className="col-span-3"
                                                value={newProduct.price}
                                                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="category" className="text-right">Категория</Label>
                                            <Input
                                                id="category"
                                                className="col-span-3"
                                                value={newProduct.category}
                                                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="desc" className="text-right">Описание</Label>
                                            <Textarea
                                                id="desc"
                                                className="col-span-3"
                                                value={newProduct.description}
                                                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="image" className="text-right">URL Снимка</Label>
                                            <Input
                                                id="image"
                                                className="col-span-3"
                                                value={newProduct.image}
                                                onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                                            />
                                        </div>
                                        <DialogFooter>
                                            <Button type="submit" disabled={isAddingProduct}>
                                                {isAddingProduct ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                                Добави
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>

                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Лого */}
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl border-4 border-card overflow-hidden shadow-card bg-card">
                            <img
                                src={store.logo}
                                alt={store.name}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        {/* Информация */}
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h1 className=" text-3xl md:text-4xl font-bold text-foreground">
                                    {store.name}
                                </h1>
                                <Badge variant="secondary">{store.category}</Badge>
                            </div>

                            <p className="text-muted-foreground mb-4 max-w-2xl">
                                {store.description}
                            </p>

                            <div className="flex flex-wrap gap-4 text-sm">
                                <div className="flex items-center gap-1 text-accent">
                                    <Star className="w-4 h-4 fill-current" />
                                    <span className="font-semibold">{store.rating.toFixed(1)}</span>
                                </div>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <Package className="w-4 h-4" />
                                    <span>{store.productCount} продукта</span>
                                </div>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <MapPin className="w-4 h-4" />
                                    <span>{store.school}</span>
                                </div>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                    <Calendar className="w-4 h-4" />
                                    <span>от {new Date(store.createdAt).toLocaleDateString('bg-BG')}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

        {/* Продукти */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="pb-16"
        >
          <h2 className=" text-2xl font-bold text-foreground mb-6">
            Продукти ({storeProducts.length})
          </h2>

          {storeProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {storeProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} storeName={store.name} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/50 rounded-xl">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Този магазин все още няма продукти
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
};

export default StoreDetail;
