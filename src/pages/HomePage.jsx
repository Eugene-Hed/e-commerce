import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Star, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useConfig } from '@/context/ConfigContext';
import { productsService, categoriesService } from '@/lib/localdb';
import { formatPrice } from '@/lib/utils';

const HomePage = () => {
  const [categoryProducts, setCategoryProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const config = useConfig();

  useEffect(() => {
    const loadProductsByCategory = async () => {
      try {
        const categoriesData = await categoriesService.getAll();
        const productsData = await productsService.getAll();
        
        setCategories(categoriesData);
        
        // Grouper les produits par catégorie et prendre max 3 par catégorie
        const grouped = categoriesData.map(cat => ({
          ...cat,
          products: productsData
            .filter(p => p.category_id === cat.id)
            .slice(0, 3)
        }));
        
        setCategoryProducts(grouped);
      } catch (error) {
        console.error('Error loading products:', error);
        setCategoryProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadProductsByCategory();
  }, []);

  return (
    <>
      <Helmet>
        <title>{`${config.store_name} - Mode et Accessoires de Luxe`}</title>
        <meta name="description" content={config.store_description || "Découvrez notre collection exclusive de robes élégantes et accessoires raffinés. Mode de luxe pour toutes les occasions."} />
      </Helmet>

      <div style={{ backgroundColor: 'var(--color-background)' }}>
        

        {/* Featured Products Section */}
        <section className="py-16 md:py-24 px-4" style={{ backgroundColor: 'var(--color-background)' }}>
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Nos Collections
              </h2>
              <p className="text-lg text-gray-600">
                Découvrez nos produits par catégories
              </p>
            </motion.div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[...Array(2)].map((_, j) => (
                        <div key={j} className="bg-white rounded-xl shadow-lg overflow-hidden">
                          <div className="h-48 bg-gray-200 animate-pulse"></div>
                          <div className="p-4">
                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-16">
                {categoryProducts.map((category, catIndex) => (
                  category.products.length > 0 && (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: catIndex * 0.2 }}
                    >
                      <Link to={`/catalog?category=${category.id}`}>
                        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 hover:opacity-75 transition-opacity inline-block">
                          {category.name}
                          <ArrowRight className="inline w-6 h-6 ml-2" />
                        </h3>
                      </Link>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {category.products.map((product, prodIndex) => (
                          <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: prodIndex * 0.1 }}
                            className="group bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
                          >
                            <div className="relative h-56 overflow-hidden">
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                              <div 
                                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                style={{
                                  backgroundColor: 'rgba(0,0,0,0.1)'
                                }}
                              />
                            </div>
                            <div className="p-4">
                              <h3 className="font-bold text-gray-900 mb-2 line-clamp-1">
                                {product.name}
                              </h3>
                              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                {product.description}
                              </p>
                              <p className="font-bold text-lg" style={{ color: 'var(--color-primary)' }}>
                                {formatPrice(product.price)}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )
                ))}
              </div>
            )}

            <div className="text-center mt-16">
              <Link to="/catalog">
                <Button
                  size="lg"
                  style={{
                    backgroundColor: 'var(--color-primary)',
                  }}
                  className="text-white font-semibold px-8 py-6 text-lg rounded-full shadow-xl hover:opacity-90"
                >
                  Voir Tout le Catalogue
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Call to Action Section */}
        <section className="py-16 md:py-24 px-4" style={{ backgroundColor: 'var(--color-primary)' }}>
          <div className="max-w-4xl mx-auto text-center text-white">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Prête à Découvrir Votre Style?
              </h2>
              <p className="text-xl mb-8 text-white/90">
                Explorez notre collection et trouvez la pièce parfaite qui révélera votre élégance naturelle
              </p>
              <Link to="/catalog">
                <Button
                  size="lg"
                  className="bg-white hover:bg-white/90 font-semibold px-8 py-6 text-lg rounded-full shadow-2xl"
                  style={{ color: 'var(--color-primary)' }}
                >
                  Commencer Maintenant
                  <ArrowRight className="w-6 h-6 ml-2" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export default HomePage;