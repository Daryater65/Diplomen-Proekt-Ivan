import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ProductCard from '@/components/ui/ProductCard';
import { api } from '@/lib/api';
import { Product, Store, Category } from '@/types';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const Products = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'Всички';
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [categories, setCategories] = useState<string[]>(['Всички']);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('rating');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsData, storesData, categoriesData] = await Promise.all([
          api.getProducts(),
          api.getStores(),
          api.getCategories()
        ]);
        setProducts(productsData);
        setStores(storesData);
        setCategories(['Всички', ...categoriesData.map((c: Category) => c.name)]);
      } catch (error) {
        console.error('Неуспешно извличане на данните:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    
    if (category) {
      setSelectedCategory(category);
    }
    if (search !== null) {
      setSearchQuery(search);
    }
  }, [searchParams]);

  // Взимаме продукти само от одобрени магазини
  const approvedStoreIds = stores.filter(s => s.isApproved).map(s => s.id);

  const filteredProducts = products
    .filter(product => {
      if (!approvedStoreIds.includes(product.storeId)) return false;

      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());

      const store = stores.find(s => s.id === product.storeId);
      const matchesCategory = selectedCategory === 'Всички' ||
        store?.category === selectedCategory ||
        product.category.toLowerCase().includes(selectedCategory.toLowerCase());

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating':
        default:
          return b.rating - a.rating;
      }
    });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
          {/* Заглавна част */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className=" text-4xl font-bold text-foreground mb-2">
            Продукти
          </h1>
          <p className="text-muted-foreground text-lg">
            Разгледай всички продукти от ученически бизнеси
          </p>
        </motion.div>

          {/* Филтри */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 space-y-4"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Търсене */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Търси продукт..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Сортиране */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-48">
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Сортирай по" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Най-високо оценени</SelectItem>
                <SelectItem value="price-asc">Цена: ниска → висока</SelectItem>
                <SelectItem value="price-desc">Цена: висока → ниска</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Филтър по категории */}
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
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

          {/* Брой резултати */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-sm text-muted-foreground mb-6"
        >
          Намерени {filteredProducts.length} продукта
        </motion.p>

          {/* Решетка с продукти */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-square bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product, index) => {
              const store = stores.find(s => s.id === product.storeId);
              return (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  index={index} 
                  storeName={store?.name} 
                />
              );
            })}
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
              Няма намерени продукти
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

export default Products;
