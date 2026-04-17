import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, ShoppingCart, Minus, Plus, Store as StoreIcon, Loader2 } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { api } from '@/lib/api';
import { Product, Store, Review as ReviewType } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { useNavigate } from 'react-router-dom';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [productReviews, setProductReviews] = useState<ReviewType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: ''
  });
  const { addToCart } = useCart();

  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      const productData = await api.getProduct(id);
      setProduct(productData);

      const [storeData, reviewsData] = await Promise.all([
        api.getStore(productData.storeId),
        api.getReviews(id)
      ]);
      setStore(storeData);
      setProductReviews(reviewsData);
    } catch (error) {
      console.error('Неуспешно извличане на детайлите за продукта:', error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !user) return;

    setIsSubmittingReview(true);
    try {
      await api.createReview({
        productId: id,
        authorName: user.name,
        rating: newReview.rating,
        comment: newReview.comment
      });
      toast.success('Благодарим ви за отзива!');
      setIsReviewDialogOpen(false);
      setNewReview({ rating: 5, comment: '' });
      fetchData(); // Обнови отзивите и оценката
    } catch (error) {
      toast.error('Грешка при изпращане на отзива');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="aspect-square max-w-md bg-muted animate-pulse rounded-2xl mx-auto mb-8" />
          <div className="h-10 w-64 bg-muted animate-pulse rounded mx-auto" />
        </div>
      </Layout>
    );
  }

  if (!product || !store) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">
            Продуктът не е намерен
          </h1>
          <Link to="/products">
            <Button>Обратно към продуктите</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const handleAddToCart = () => {
    if (!user) {
      toast.error('Моля, влезте в профила си, за да добавите продукт в количката.');
      navigate('/login');
      return;
    }

    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    toast.success(`${quantity}x ${product.name} добавено в количката!`);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <Link to="/products">
          <Button variant="ghost" size="sm" className="mb-6 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Всички продукти
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Изображение на продукта */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="aspect-square rounded-2xl overflow-hidden bg-muted"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Информация за продукта */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col"
          >
            <Badge variant="secondary" className="w-fit mb-4">
              {product.category}
            </Badge>

            <h1 className=" text-3xl md:text-4xl font-bold text-foreground mb-4">
              {product.name}
            </h1>

            {/* Оценка */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1 text-accent">
                <Star className="w-5 h-5 fill-current" />
                <span className="font-semibold text-lg">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-muted-foreground">
                ({product.reviewCount} отзива)
              </span>
            </div>

            {/* Магазин */}
            <Link to={`/stores/${store.id}`} className="flex items-center gap-3 mb-6 p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors">
              <div className="w-10 h-10 rounded-lg overflow-hidden">
                <img src={store.logo} alt={store.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">от магазин</p>
                <p className="font-medium text-foreground">{store.name}</p>
              </div>
              <StoreIcon className="w-5 h-5 text-muted-foreground ml-auto" />
            </Link>

            {/* Описание */}
            <p className="text-muted-foreground mb-8">
              {product.description}
            </p>

            {/* Цена */}
            <div className="text-4xl font-bold text-primary mb-6">
              {product.price.toFixed(2)} лв.
            </div>

            {/* Избор на количество */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium text-foreground">Количество:</span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-12 text-center font-semibold">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Добавяне в количката */}
            <Button size="lg" className="gap-2" onClick={handleAddToCart}>
              <ShoppingCart className="w-5 h-5" />
              Добави в количката
            </Button>

            <p className="text-xs text-muted-foreground mt-4">
              * Това е симулация. Няма реални разплащания.
            </p>
          </motion.div>
        </div>

        {/* Секция с отзиви */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className=" text-2xl font-bold text-foreground">
              Отзиви ({productReviews.length})
            </h2>

            {user ? (
              <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Star className="w-4 h-4" />
                    Остави отзив
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Твоят отзив за {product.name}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleReviewSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Оценка</Label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewReview({ ...newReview, rating: star })}
                            className="focus:outline-none"
                          >
                            <Star
                              className={`w-8 h-8 ${star <= newReview.rating ? 'fill-accent text-accent' : 'text-muted-foreground'}`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="comment">Коментар</Label>
                      <Textarea
                        id="comment"
                        placeholder="Сподели мнението си за продукта..."
                        value={newReview.comment}
                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                        required
                      />
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={isSubmittingReview}>
                        {isSubmittingReview ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        Изпрати отзив
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            ) : (
                <Link to="/login">
                    <Button variant="outline" className="gap-2">
                        <Star className="w-4 h-4" />
                        Влезте, за да оставите отзив
                    </Button>
                </Link>
            )}
          </div>

          {productReviews.length > 0 ? (
            <div className="space-y-4">
              {productReviews.map(review => (
                <div
                  key={review.id}
                  className="bg-card rounded-xl p-6 border border-border"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-semibold">
                          {review.authorName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{review.authorName}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(review.date).toLocaleDateString('bg-BG')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-accent">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'fill-none opacity-30'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-muted-foreground">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/50 rounded-xl">
              <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Все още няма отзиви за този продукт
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
};

export default ProductDetail;
