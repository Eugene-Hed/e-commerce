import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Package } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { categoriesService, productsService } from '@/lib/localdb';
import { Button } from '@/components/ui/button';
import { useConfig } from '@/context/ConfigContext';

const ProductCatalog = () => {
  const config = useConfig();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Charger directement sans délai
      const categoriesData = await categoriesService.getAll();
      const productsData = await productsService.getAll();
      
      setCategories(categoriesData);
      setProducts(productsData);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error('Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProducts = selectedCategory
    ? products.filter(p => p.category_id === selectedCategory)
    : products;

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 pb-12" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Skeleton */}
          <div className="mb-12">
            <div className="h-12 bg-gray-200 rounded-lg w-1/3 mb-4 animate-pulse"></div>
            <div className="h-6 bg-gray-200 rounded-lg w-1/2 animate-pulse"></div>
          </div>

          {/* Category Filter Skeleton */}
          <div className="mb-8 flex gap-3 overflow-x-auto pb-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-200 rounded-lg w-32 flex-shrink-0 animate-pulse"></div>
            ))}
          </div>

          {/* Products Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="h-64 bg-gray-200 animate-pulse"></div>
                <div className="p-6">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-4 animate-pulse"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/3 mb-4 animate-pulse"></div>
                  <div className="h-10 bg-gray-200 rounded w-full animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="text-center p-8 bg-white rounded-xl shadow-lg max-w-md">
          <Package className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Erreur</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={loadData} style={{ backgroundColor: 'var(--color-primary)' }} className="text-white hover:opacity-90">
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{`Catalogue - ${config.store_name}`}</title>
        <meta name="description" content="Parcourez notre collection complète de robes, accessoires et chaussures élégantes. Trouvez la pièce parfaite pour sublimer votre style." />
      </Helmet>

      <div className="min-h-screen pt-20 pb-12" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Notre Collection
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Découvrez notre sélection de produits élégants et raffinés
            </p>
          </motion.div>

          {/* Category Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-hide">
              <Button
                onClick={() => setSelectedCategory(null)}
                variant={selectedCategory === null ? "default" : "outline"}
                style={{
                  backgroundColor: selectedCategory === null ? 'var(--color-primary)' : 'transparent',
                  borderColor: 'var(--color-primary)',
                  color: selectedCategory === null ? 'white' : 'var(--color-primary)',
                  borderWidth: selectedCategory === null ? 0 : 2
                }}
                className="whitespace-nowrap transition-all duration-300 hover:opacity-90"
              >
                Tous les produits ({products.length})
              </Button>
              
              {categories.map((category) => {
                const count = products.filter(p => p.category_id === category.id).length;
                return (
                  <Button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    style={{
                      backgroundColor: selectedCategory === category.id ? 'var(--color-primary)' : 'transparent',
                      borderColor: 'var(--color-primary)',
                      color: selectedCategory === category.id ? 'white' : 'var(--color-primary)',
                      borderWidth: selectedCategory === category.id ? 0 : 2
                    }}
                    className="whitespace-nowrap transition-all duration-300 hover:opacity-90"
                  >
                    {category.name} ({count})
                  </Button>
                );
              })}
            </div>
          </motion.div>

          {/* Products Grid */}
          {filteredProducts.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Aucun produit trouvé
              </h3>
              <p className="text-gray-600 mb-6">
                Aucun produit ne correspond à cette catégorie
              </p>
              <Button
                onClick={() => setSelectedCategory(null)}
                style={{ backgroundColor: 'var(--color-primary)' }}
                className="text-white hover:opacity-90"
              >
                Voir tous les produits
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProductCatalog;