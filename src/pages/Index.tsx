import Layout from '@/components/layout/Layout';
import HeroSection from '@/components/home/HeroSection';
import FeaturedStores from '@/components/home/FeaturedStores';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import CategoriesSection from '@/components/home/CategoriesSection';

const Index = () => {
  return (
    <Layout>
      <HeroSection />
      <FeaturedStores />
      <FeaturedProducts />
      <CategoriesSection />
    </Layout>
  );
};

export default Index;
