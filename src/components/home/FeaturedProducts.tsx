import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { api } from '@/lib/api';
import { Product, Store } from '@/types';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ui/ProductCard';

const FeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsData, storesData] = await Promise.all([
          api.getProducts(),
          api.getStores()
        ]);
        setProducts(productsData);
        setStores(storesData);
      } catch (error) {
        console.error('Неуспешно извличане на данните:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Взимаме продукти само от одобрени магазини
  const approvedStoreIds = stores.filter(s => s.isApproved).map(s => s.id);
  const featuredProducts = products
    .filter(p => approvedStoreIds.includes(p.storeId))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-end justify-between mb-8"
        >
          <div>
            <div className="flex items-center gap-2 text-accent mb-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm font-medium">Топ продукти</span>
            </div>
            <h2 className=" text-3xl font-bold text-foreground mb-2">
              Най-популярни продукти
            </h2>
            <p className="text-muted-foreground">
              Продукти с най-високи оценки от нашите клиенти
            </p>
          </div>
          <Link to="/products" className="hidden sm:block">
            <Button variant="ghost" className="gap-2">
              Виж всички
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="aspect-square bg-muted animate-pulse rounded-xl" />
            ))
          ) : (
            featuredProducts.map((product, index) => {
              const store = stores.find(s => s.id === product.storeId);
              return (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  index={index} 
                  storeName={store?.name} 
                />
              );
            })
          )}
        </div>

        <Link to="/products" className="sm:hidden mt-6 block">
          <Button variant="outline" className="w-full gap-2">
            Виж всички продукти
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
};

export default FeaturedProducts;
