import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { Store } from '@/types';
import { Button } from '@/components/ui/button';
import StoreCard from '@/components/ui/StoreCard';

const FeaturedStores = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const data = await api.getStores();
        setStores(data);
      } catch (error) {
        console.error('Неуспешно извличане на магазините:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStores();
  }, []);

  const featuredStores = stores.filter(s => s.isApproved).slice(0, 3);

  return (
    <section className="py-16 bg-secondary/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-end justify-between mb-8"
        >
          <div>
            <h2 className=" text-3xl font-bold text-foreground mb-2">
              Препоръчани магазини
            </h2>
            <p className="text-muted-foreground">
              Открий най-популярните ученически бизнеси
            </p>
          </div>
          <Link to="/stores" className="hidden sm:block">
            <Button variant="ghost" className="gap-2">
              Виж всички
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="h-64 bg-muted animate-pulse rounded-xl" />
            ))
          ) : (
            featuredStores.map((store, index) => (
              <StoreCard key={store.id} store={store} index={index} />
            ))
          )}
        </div>

        <Link to="/stores" className="sm:hidden mt-6 block">
          <Button variant="outline" className="w-full gap-2">
            Виж всички магазини
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
};

export default FeaturedStores;
