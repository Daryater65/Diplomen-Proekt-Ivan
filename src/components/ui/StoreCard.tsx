import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Package } from 'lucide-react';
import { Store } from '@/types';
import { Badge } from '@/components/ui/badge';

interface StoreCardProps {
  store: Store;
  index?: number;
}

const StoreCard = ({ store, index = 0 }: StoreCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link to={`/stores/${store.id}`}>
        <div className="group bg-card rounded-xl overflow-hidden shadow-card hover:shadow-hover transition-all duration-300 border border-border">
          {/* Обложка */}
          <div className="relative h-32">
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={store.coverImage}
                alt={store.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
            </div>

            {/* Лого */}
            <div className="absolute -bottom-6 left-4">
              <div className="w-14 h-14 rounded-xl border-4 border-card overflow-hidden shadow-soft">
                <img
                  src={store.logo}
                  alt={store.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Съдържание */}
          <div className="pt-8 pb-4 px-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className=" text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                {store.name}
              </h3>
              <Badge variant="secondary" className="shrink-0">
                {store.category}
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {store.description}
            </p>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1 text-accent">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-medium">{store.rating.toFixed(1)}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Package className="w-4 h-4" />
                <span>{store.productCount} продукта</span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground mt-2 truncate">
              {store.school}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default StoreCard;
