import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, Send } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCart } from '@/contexts/CartContext';
import { api } from '@/lib/api';
import { toast } from 'sonner';

import { useAuth } from '@/contexts/AuthContext';

const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { items, updateQuantity, removeFromCart, clearCart, totalPrice } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: ''
  });

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error('Количката е празна!');
      return;
    }

    if (!formData.name || !formData.email || !formData.phone) {
      toast.error('Моля, попълнете всички полета!');
      return;
    }

    setIsSubmitting(true);

    try {
      await api.createOrder({
        items: items.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        })),
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone
      });

      toast.success('Поръчката е изпратена успешно!', {
        description: 'Ще се свържем с вас за потвърждение.'
      });

      clearCart();
      setFormData({ name: '', email: '', phone: '' });
      navigate('/');
    } catch (error) {
      console.error('Неуспешно изпращане на поръчката:', error);
      toast.error('Грешка при изпращане на поръчката. Моля, опитайте отново.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-md mx-auto"
          >
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-10 h-10 text-muted-foreground" />
            </div>
            <h1 className=" text-3xl font-bold text-foreground mb-4">
              Количката е празна
            </h1>
            <p className="text-muted-foreground mb-8">
              Разгледай продуктите и добави нещо интересно!
            </p>
            <Link to="/products">
              <Button size="lg" className="gap-2">
                <ShoppingBag className="w-5 h-5" />
                Виж продукти
              </Button>
            </Link>
          </motion.div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <Link to="/products">
          <Button variant="ghost" size="sm" className="mb-6 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Продължи пазаруването
          </Button>
        </Link>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className=" text-3xl font-bold text-foreground mb-8"
        >
          Количка ({items.length})
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Артикули в количката */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 space-y-4"
          >
            {items.map((item, index) => (
              <motion.div
                key={item.product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-4 bg-card rounded-xl p-4 border border-border"
              >
                {/* Изображение на продукта */}
                <Link to={`/products/${item.product.id}`} className="shrink-0">
                  <div className="w-24 h-24 rounded-lg overflow-hidden">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </Link>

                {/* Информация за продукта */}
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product.id}`}>
                    <h3 className="font-semibold text-foreground hover:text-primary transition-colors truncate">
                      {item.product.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-muted-foreground mb-2">
                    {item.product.price.toFixed(2)} лв.
                  </p>

                  {/* Контроли за количество */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                {/* Обща сума за артикула и премахване */}
                <div className="text-right flex flex-col items-end justify-between">
                  <span className="font-bold text-primary">
                    {(item.product.price * item.quantity).toFixed(2)} лв.
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => removeFromCart(item.product.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Обобщение на поръчката */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-card rounded-xl p-6 border border-border sticky top-24">
              <h2 className=" text-xl font-bold text-foreground mb-6">
                Обобщение
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Междинна сума</span>
                  <span className="font-medium">{totalPrice.toFixed(2)} лв.</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Доставка</span>
                  <span className="font-medium text-primary">Безплатна</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between">
                  <span className="font-semibold">Общо</span>
                  <span className="text-xl font-bold text-primary">
                    {totalPrice.toFixed(2)} лв.
                  </span>
                </div>
              </div>

              {/* Формуляр за поръчка */}
              <form onSubmit={handleSubmitOrder} className="space-y-4">
                <div>
                  <Label htmlFor="name">Име</Label>
                  <Input
                    id="name"
                    placeholder="Въведи името си"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Имейл</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Телефон</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+359 888 123 456"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>Изпращане...</>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Изпрати поръчка
                    </>
                  )}
                </Button>
              </form>

              <p className="text-xs text-muted-foreground text-center mt-4">
                * Симулация - няма реални разплащания
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Cart;
