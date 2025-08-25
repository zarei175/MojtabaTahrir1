
import { useState, useEffect } from 'react';
import { GetStaticProps } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';
import { motion } from 'framer-motion';
import {
  ShoppingCartIcon,
  HeartIcon,
  EyeIcon,
  StarIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  SparklesIcon,
  FireIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolidIcon,
  StarIcon as StarSolidIcon,
} from '@heroicons/react/24/solid';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

// Components
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SEO from '../components/SEO';

// Hooks
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import { useWishlist } from '../hooks/useWishlist';
import { useCart } from '../hooks/useCart';

// Utils
import { formatPrice } from '../utils/formatters';
import { supabase } from '../lib/supabase';

// Types
import type { Product, Category, Banner } from '../types';

interface HomeProps {
  banners: Banner[];
  featuredCategories: Category[];
  initialProducts: {
    bestsellers: Product[];
    newest: Product[];
    mostViewed: Product[];
  };
}

const HomePage = ({ banners, featuredCategories, initialProducts }: HomeProps) => {
  const [activeSlide, setActiveSlide] = useState(0);
  
  // Queries
  const { data: bestsellers, isLoading: loadingBestsellers } = useProducts({
    type: 'bestsellers',
    limit: 8,
    initialData: initialProducts.bestsellers,
  });

  const { data: newest, isLoading: loadingNewest } = useProducts({
    type: 'newest',
    limit: 8,
    initialData: initialProducts.newest,
  });

  const { data: mostViewed, isLoading: loadingMostViewed } = useProducts({
    type: 'most-viewed',
    limit: 8,
    initialData: initialProducts.mostViewed,
  });

  const { data: categories } = useCategories({
    featured: true,
    initialData: featuredCategories,
  });

  // Hooks
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
      },
    },
  };

  return (
    <>
      <SEO
        title="فروشگاه آنلاین مجتبی تحریر - لوازم التحریر و نوشت‌افزار"
        description="بهترین و کامل‌ترین فروشگاه آنلاین لوازم التحریر، نوشت‌افزار، لوازم تحریر اداری و مدرسه. خرید آنلاین با بهترین قیمت و کیفیت."
        keywords="لوازم التحریر، نوشت‌افزار، مداد، خودکار، دفتر، کاغذ، لوازم اداری، لوازم مدرسه"
        ogImage="/images/og-home.jpg"
      />

      <div className="min-h-screen bg-gray-50">
        {/* Hero Slider */}
        <section className="relative">
          <Swiper
            modules={[Navigation, Pagination, Autoplay, EffectFade]}
            spaceBetween={0}
            slidesPerView={1}
            navigation={{
              nextEl: '.swiper-button-next-custom',
              prevEl: '.swiper-button-prev-custom',
            }}
            pagination={{
              clickable: true,
              bulletClass: 'swiper-pagination-bullet-custom',
              bulletActiveClass: 'swiper-pagination-bullet-active-custom',
            }}
            autoplay={{
              delay: 5000,
              disableOnInteraction: false,
            }}
            effect="fade"
            fadeEffect={{
              crossFade: true,
            }}
            onSlideChange={(swiper) => setActiveSlide(swiper.activeIndex)}
            className="h-[400px] md:h-[500px] lg:h-[600px]"
          >
            {banners.map((banner, index) => (
              <SwiperSlide key={banner.id}>
                <div className="relative w-full h-full">
                  <Image
                    src={banner.image}
                    alt={banner.title}
                    fill
                    className="object-cover"
                    priority={index === 0}
                    sizes="100vw"
                  />
                  <div className="absolute inset-0 bg-black/30" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white px-4 max-w-4xl">
                      <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-3xl md:text-5xl lg:text-6xl font-bold mb-4"
                      >
                        {banner.title}
                      </motion.h1>
                      <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-lg md:text-xl lg:text-2xl mb-8"
                      >
                        {banner.description}
                      </motion.p>
                      {banner.buttonText && banner.buttonLink && (
                        <motion.div
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6 }}
                        >
                          <Link
                            href={banner.buttonLink}
                            className="inline-flex items-center px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200"
                          >
                            {banner.buttonText}
                            <ArrowLeftIcon className="w-5 h-5 mr-2" />
                          </Link>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Custom Navigation */}
          <button className="swiper-button-prev-custom absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all duration-200">
            <ArrowRightIcon className="w-6 h-6 text-gray-700" />
          </button>
          <button className="swiper-button-next-custom absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all duration-200">
            <ArrowLeftIcon className="w-6 h-6 text-gray-700" />
          </button>

          {/* Custom Pagination */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex space-x-2">
            {banners.map((_, index) => (
              <button
                key={index}
                className={`w-3 h-3 rounded-full transition-all duration-200 ${
                  index === activeSlide ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-12 bg-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={containerVariants}
              className="text-center mb-12"
            >
              <motion.h2
                variants={itemVariants}
                className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
              >
                دسته‌بندی محصولات
              </motion.h2>
              <motion.p
                variants={itemVariants}
                className="text-lg text-gray-600 max-w-2xl mx-auto"
              >
                انواع لوازم التحریر و نوشت‌افزار با بهترین کیفیت و قیمت
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={containerVariants}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6"
            >
              {categories?.map((category) => (
                <motion.div key={category.id} variants={itemVariants}>
                  <CategoryCard category={category} />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Bestsellers Section */}
        <section className="py-12 bg-gray-50">
          <div className="container mx-auto px-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={containerVariants}
              className="flex items-center justify-between mb-8"
            >
              <motion.div variants={itemVariants} className="flex items-center">
                <FireIcon className="w-8 h-8 text-red-500 ml-3" />
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                  پرفروش‌ترین محصولات
                </h2>
              </motion.div>
              <motion.div variants={itemVariants}>
                <Link
                  href="/products?sort=bestsellers"
                  className="text-blue-600 hover:text-blue-700 font-semibold flex items-center"
                >
                  مشاهده همه
                  <ArrowLeftIcon className="w-4 h-4 mr-1" />
                </Link>
              </motion.div>
            </motion.div>

            {loadingBestsellers ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={containerVariants}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {bestsellers?.map((product) => (
                  <motion.div key={product.id} variants={itemVariants}>
                    <ProductCard
                      product={product}
                      onAddToCart={() => addToCart(product)}
                      onToggleWishlist={() =>
                        isInWishlist(product.id)
                          ? removeFromWishlist(product.id)
                          : addToWishlist(product)
                      }
                      isInWishlist={isInWishlist(product.id)}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* Features Section */}
        <section className="py-12 bg-blue-600 text-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={containerVariants}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              <motion.div
                variants={itemVariants}
                className="text-center"
              >
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShoppingCartIcon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-2">خرید آسان و سریع</h3>
                <p className="text-blue-100">
                  فرآیند خرید ساده و امن با امکان پرداخت آنلاین
                </p>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="text-center"
              >
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <SparklesIcon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-2">کیفیت برتر</h3>
                <p className="text-blue-100">
                  محصولات با بالاترین کیفیت از برندهای معتبر
                </p>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="text-center"
              >
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ClockIcon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-2">ارسال سریع</h3>
                <p className="text-blue-100">
                  ارسال سریع و ایمن به سراسر کشور
                </p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Newest Products Section */}
        <section className="py-12 bg-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={containerVariants}
              className="flex items-center justify-between mb-8"
            >
              <motion.div variants={itemVariants} className="flex items-center">
                <SparklesIcon className="w-8 h-8 text-green-500 ml-3" />
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                  جدیدترین محصولات
                </h2>
              </motion.div>
              <motion.div variants={itemVariants}>
                <Link
                  href="/products?sort=newest"
                  className="text-blue-600 hover:text-blue-700 font-semibold flex items-center"
                >
                  مشاهده همه
                  <ArrowLeftIcon className="w-4 h-4 mr-1" />
                </Link>
              </motion.div>
            </motion.div>

            {loadingNewest ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={containerVariants}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {newest?.map((product) => (
                  <motion.div key={product.id} variants={itemVariants}>
                    <ProductCard
                      product={product}
                      onAddToCart={() => addToCart(product)}
                      onToggleWishlist={() =>
                        isInWishlist(product.id)
                          ? removeFromWishlist(product.id)
                          : addToWishlist(product)
                      }
                      isInWishlist={isInWishlist(product.id)}
                      showNewBadge
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* Most Viewed Section */}
        <section className="py-12 bg-gray-50">
          <div className="container mx-auto px-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={containerVariants}
              className="flex items-center justify-between mb-8"
            >
              <motion.div variants={itemVariants} className="flex items-center">
                <EyeIcon className="w-8 h-8 text-purple-500 ml-3" />
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                  پربازدیدترین محصولات
                </h2>
              </motion.div>
              <motion.div variants={itemVariants}>
                <Link
                  href="/products?sort=most-viewed"
                  className="text-blue-600 hover:text-blue-700 font-semibold flex items-center"
                >
                  مشاهده همه
                  <ArrowLeftIcon className="w-4 h-4 mr-1" />
                </Link>
              </motion.div>
            </motion.div>

            {loadingMostViewed ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={containerVariants}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {mostViewed?.map((product) => (
                  <motion.div key={product.id} variants={itemVariants}>
                    <ProductCard
                      product={product}
                      onAddToCart={() => addToCart(product)}
                      onToggleWishlist={() =>
                        isInWishlist(product.id)
                          ? removeFromWishlist(product.id)
                          : addToWishlist(product)
                      }
                      isInWishlist={isInWishlist(product.id)}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="py-12 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={containerVariants}
              className="text-center max-w-2xl mx-auto"
            >
              <motion.h2
                variants={itemVariants}
                className="text-3xl font-bold mb-4"
              >
                از جدیدترین محصولات باخبر شوید
              </motion.h2>
              <motion.p
                variants={itemVariants}
                className="text-lg mb-8 text-blue-100"
              >
                ایمیل خود را وارد کنید تا از تخفیف‌ها و محصولات جدید مطلع شوید
              </motion.p>
              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto"
              >
                <input
                  type="email"
                  placeholder="ایمیل شما"
                  className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <button className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors duration-200">
                  عضویت
                </button>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export const getStaticProps: GetStaticProps = async () => {
  try {
    // Fetch banners
    const { data: banners } = await supabase
      .from('banners')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    // Fetch featured categories
    const { data: featuredCategories } = await supabase
      .from('categories')
      .select('*')
      .eq('is_featured', true)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .limit(12);

    // Fetch bestsellers
    const { data: bestsellers } = await supabase
      .from('products_with_details')
      .select('*')
      .eq('is_active', true)
      .order('sales_count', { ascending: false })
      .limit(8);

    // Fetch newest products
    const { data: newest } = await supabase
      .from('products_with_details')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(8);

    // Fetch most viewed products
    const { data: mostViewed } = await supabase
      .from('products_with_details')
      .select('*')
      .eq('is_active', true)
      .order('view_count', { ascending: false })
      .limit(8);

    return {
      props: {
        banners: banners || [],
        featuredCategories: featuredCategories || [],
        initialProducts: {
          bestsellers: bestsellers || [],
          newest: newest || [],
          mostViewed: mostViewed || [],
        },
      },
      revalidate: 300, // Revalidate every 5 minutes
    };
  } catch (error) {
    console.error('Error fetching home page data:', error);
    
    return {
      props: {
        banners: [],
        featuredCategories: [],
        initialProducts: {
          bestsellers: [],
          newest: [],
          mostViewed: [],
        },
      },
      revalidate: 60, // Retry after 1 minute on error
    };
  }
};

export default HomePage;
