
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, Calendar, User, Mail, Phone, ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { api } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface OrderItem {
    id: string;
    orderId: string;
    productId: string;
    quantity: number;
    name: string;
    price: number;
    image: string;
}

interface Order {
    id: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    status: 'pending' | 'confirmed' | 'completed';
    createdAt: string;
    total: number;
    items: OrderItem[];
}

import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Orders = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const fetchOrders = async () => {
            try {
                // Ако потребителят е админ, може да иска всички поръчки (но изискването е "Моите поръчки")
                // Обикновено "Моите поръчки" означава поръчките на текущия потребител.
                // Въпреки това ще го реализираме така, че админите да виждат всички, а потребителите - само своите.
                const results = await api.getOrders(user.role === 'admin' ? undefined : user.email);
                setOrders(results);
            } catch (error) {
                console.error('Неуспешно извличане на поръчките:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchOrders();
    }, [user, navigate]);

    const toggleOrder = (orderId: string) => {
        setExpandedOrders(prev => ({
            ...prev,
            [orderId]: !prev[orderId]
        }));
    };

    const getStatusColor = (status: Order['status']) => {
        switch (status) {
            case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'confirmed': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            default: return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
        }
    };

    const getStatusText = (status: Order['status']) => {
        switch (status) {
            case 'completed': return 'Завършена';
            case 'confirmed': return 'Потвърдена';
            default: return 'Изчакваща';
        }
    };

    return (
        <Layout>
            <div className="container mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-4xl font-bold text-foreground mb-2">Поръчки</h1>
                    <p className="text-muted-foreground text-lg">
                        {user?.role === 'admin' 
                            ? 'История на всички направени поръчки в платформата' 
                            : 'История на вашите лични поръчки'}
                    </p>
                </motion.div>

                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
                        ))}
                    </div>
                ) : orders.length > 0 ? (
                    <div className="space-y-6">
                        {orders.map((order, index) => (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-card rounded-xl border border-border overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                            >
                                {/* Заглавна част на поръчката */}
                                <div
                                    className="p-6 cursor-pointer flex flex-wrap items-center justify-between gap-4"
                                    onClick={() => toggleOrder(order.id)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                            <Package className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-bold text-lg">#{order.id.slice(0, 8)}</span>
                                                <Badge variant="outline" className={getStatusColor(order.status)}>
                                                    {getStatusText(order.status)}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    {new Date(order.createdAt).toLocaleDateString('bg-BG', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </span>
                                                <span>•</span>
                                                <span>{order.items.length} продукта</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="text-sm text-muted-foreground">Обща сума</p>
                                            <p className="text-xl font-bold text-primary">{order.total.toFixed(2)} лв.</p>
                                        </div>
                                        {expandedOrders[order.id] ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                    </div>
                                </div>

                                {/* Разгънато съдържание */}
                                {expandedOrders[order.id] && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        className="border-t border-border bg-muted/30"
                                    >
                                        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                                            {/* Данни за клиента */}
                                            <div className="space-y-4">
                                                <h3 className="font-semibold text-foreground flex items-center gap-2">
                                                    <User className="w-4 h-4" /> Данни за клиента
                                                </h3>
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <User className="w-3.5 h-3.5 text-muted-foreground" />
                                                        <span>{order.customerName}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                                                        <span>{order.customerEmail}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                                                        <span>{order.customerPhone}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Артикули в поръчката */}
                                            <div className="md:col-span-2 space-y-4">
                                                <h3 className="font-semibold text-foreground flex items-center gap-2">
                                                    <ShoppingBag className="w-4 h-4" /> Поръчани продукти
                                                </h3>
                                                <div className="space-y-3">
                                                    {order.items.map(item => (
                                                        <div key={item.id} className="flex items-center justify-between gap-4 bg-background p-3 rounded-lg border border-border">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-12 h-12 rounded-md overflow-hidden bg-muted">
                                                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                                </div>
                                                                <div>
                                                                    <p className="font-medium text-sm line-clamp-1">{item.name}</p>
                                                                    <p className="text-xs text-muted-foreground">{item.quantity} бр. x {item.price.toFixed(2)} лв.</p>
                                                                </div>
                                                            </div>
                                                            <p className="font-bold text-sm">{(item.price * item.quantity).toFixed(2)} лв.</p>
                                                        </div>
                                                    ))}
                                                </div>
                                                <Separator className="my-4" />
                                                <div className="flex justify-between items-center bg-primary/5 p-4 rounded-xl border border-primary/10">
                                                    <span className="font-semibold text-primary">Общо плащане</span>
                                                    <span className="text-2xl font-black text-primary">{order.total.toFixed(2)} лв.</span>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-24 bg-card rounded-2xl border border-border border-dashed"
                    >
                        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                            <Package className="w-10 h-10 text-muted-foreground" />
                        </div>
                        <h2 className="text-2xl font-bold text-foreground mb-2">Няма намерени поръчки</h2>
                        <p className="text-muted-foreground mb-8">Все още няма направени поръчки в системата.</p>
                        <Button onClick={() => window.location.href = '/products'}>
                            Към продуктите
                        </Button>
                    </motion.div>
                )}
            </div>
        </Layout>
    );
};

export default Orders;
