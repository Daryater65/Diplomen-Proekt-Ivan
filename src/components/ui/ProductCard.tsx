import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, Plus } from 'lucide-react';
import { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';

import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
  index?: number;
  storeName?: string;
}

const ProductCard = ({ product, index = 0, storeName }: ProductCardProps) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast.error('Моля, влезте в профила си, за да добавите продукт в количката.');
      navigate('/login');
      return;
    }

    addToCart(product);
    toast.success(`${product.name} е добавен в количката!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link to={`/products/${product.id}`}>
        <div className="group bg-card rounded-xl overflow-hidden shadow-card hover:shadow-hover transition-all duration-300 border border-border">
          {/* Изображение */}
          <div className="relative aspect-square overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            
            {/* Бутон за бързо добавяне */}
            <motion.div
              initial={{ opacity: 0 }}
              whileHover={{ opacity: 1 }}
              className="absolute inset-0 bg-foreground/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Button
                size="icon"
                className="bg-primary hover:bg-primary/90"
                onClick={handleAddToCart}
              >
                <Plus className="w-5 h-5" />
              </Button>
            </motion.div>
          </div>

          {/* Съдържание */}
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center gap-1 text-accent text-sm">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="font-medium">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                ({product.reviewCount} отзива)
              </span>
            </div>

            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1 mb-1">
              {product.name}
            </h3>

            {storeName && (
              <p className="text-xs text-muted-foreground mb-2">
                от {storeName}
              </p>
            )}

            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {product.description}
            </p>

            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-primary">
                {product.price.toFixed(2)} лв.
              </span>
              <Button
                size="sm"
                variant="outline"
                className="gap-1"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="w-4 h-4" />
                Добави
              </Button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
