import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Plus, Loader2 } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import StoreCard from '@/components/ui/StoreCard';
import { api } from '@/lib/api';
import { Store, Category } from '@/types';
import { Input } from '@/components/ui/input';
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from 'sonner';
import {
    Select as UISelect,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

const Stores = () => {
    const { user } = useAuth();
    const [stores, setStores] = useState<Store[]>([]);
    const [categories, setCategories] = useState<string[]>(['Всички']);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Всички');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [newStore, setNewStore] = useState({
        name: '',
        description: '',
        logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop',
        coverImage: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&h=400&fit=crop',
        ownerName: user?.name || '',
        school: '',
        category: ''
    });

    const fetchInitialData = useCallback(async () => {
        try {
            const [storesData, categoriesData] = await Promise.all([
                api.getStores(),
                api.getCategories()
            ]);
            setStores(storesData);
            const catNames = categoriesData.map((c: Category) => c.name);
            setCategories(['Всички', ...catNames]);
            if (catNames.length > 0) {
                setNewStore(prev => ({ ...prev, category: catNames[0] }));
            }
        } catch (error) {
            console.error('Неуспешно извличане на данните:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInitialData();
    }, [fetchInitialData]);

    const handleCreateStore = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setIsSubmitting(true);
        try {
            await api.createStore({
                ...newStore,
                ownerName: user.name
            });
            toast.success('Заявката за вашия магазин е изпратена за одобрение!');
            setIsDialogOpen(false);
            setNewStore({
                ...newStore,
                name: '',
                description: '',
                school: ''
            });
            fetchInitialData();
        } catch (error) {
            toast.error('Грешка при изпращане на заявката');
        } finally {
            setIsSubmitting(false);
        }
    };

    const approvedStores = stores.filter(s => s.isApproved);

    const filteredStores = approvedStores.filter(store => {
        const matchesSearch = store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            store.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'Всички' || store.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <Layout>
            <div className="container mx-auto px-4 py-8">
                {/* Заглавна част */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
                >
                    <div>
                        <h1 className=" text-4xl font-bold text-foreground mb-2">
                            Магазини
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            Открий ученически бизнеси и техните уникални продукти
                        </p>
                    </div>

                    {user && (
                        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                                <Button className="gap-2">
                                    <Plus className="w-4 h-4" />
                                    Регистрирай бизнес
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle>Регистрирай своя магазин</DialogTitle>
                                    <DialogDescription>
                                        Попълнете информацията за вашия ученически бизнес. Админ трябва да го одобри преди да се появи публично.
                                    </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleCreateStore} className="space-y-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="sname" className="text-right">Име</Label>
                                        <Input
                                            id="sname"
                                            className="col-span-3"
                                            value={newStore.name}
                                            onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="scat" className="text-right">Категория</Label>
                                        <UISelect 
                                            value={newStore.category} 
                                            onValueChange={(val) => setNewStore({ ...newStore, category: val })}
                                        >
                                            <SelectTrigger className="col-span-3">
                                                <SelectValue placeholder="Избери категория" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.filter(c => c !== 'Всички').map(cat => (
                                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </UISelect>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="school" className="text-right">Училище</Label>
                                        <Input
                                            id="school"
                                            className="col-span-3"
                                            value={newStore.school}
                                            onChange={(e) => setNewStore({ ...newStore, school: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="sdesc" className="text-right">Описание</Label>
                                        <Textarea
                                            id="sdesc"
                                            className="col-span-3"
                                            value={newStore.description}
                                            onChange={(e) => setNewStore({ ...newStore, description: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit" disabled={isSubmitting}>
                                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                            Изпрати за одобрение
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    )}
                </motion.div>

                {/* Филтри */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="mb-8 space-y-4"
                >
                    {/* Търсене */}
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Търси магазин..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    {/* Филтър по категории */}
                    <div className="flex flex-wrap gap-2">
                        {['Всички', ...categories.slice(1)].map(category => (
                            <Badge
                                key={category}
                                variant={selectedCategory === category ? 'default' : 'secondary'}
                                className="cursor-pointer hover:opacity-80 transition-opacity"
                                onClick={() => setSelectedCategory(category)}
                            >
                                {category}
                            </Badge>
                        ))}
                    </div>
                </motion.div>

                {/* Резултати */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-64 bg-muted animate-pulse rounded-xl" />
                        ))}
                    </div>
                ) : filteredStores.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredStores.map((store, index) => (
                            <StoreCard key={store.id} store={store} index={index} />
                        ))}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-16"
                    >
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                            <Filter className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">
                            Няма намерени магазини
                        </h3>
                        <p className="text-muted-foreground">
                            Опитай с други филтри или търсене
                        </p>
                    </motion.div>
                )}
            </div>
        </Layout>
    );
};

export default Stores;
