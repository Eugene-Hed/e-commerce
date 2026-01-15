import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useConfig } from '@/context/ConfigContext';
import { formatPrice } from '@/lib/utils';

const ProductCard = ({ product }) => {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const { addToCart } = useCart();
  const config = useConfig();

  const handleAddToCart = async () => {
    setIsAdding(true);
    
    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 500));
    
    addToCart(product, quantity);
    setQuantity(1);
    setIsAdding(false);
  };

  const incrementQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      className="group relative bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden"
    >
      {/* Product Image */}
      <div className="relative h-64 overflow-hidden" style={{ backgroundColor: 'var(--color-secondary)' }}>
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white px-4 py-2 rounded-lg font-bold text-lg bg-red-600">
              ❌ RUPTURE DE STOCK
            </span>
          </div>
        )}
        {product.stock > 0 && product.stock < 10 && (
          <div className="absolute top-3 right-3 text-white px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--color-primary)' }}>
            Stock limité
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
          {product.name}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {product.description}
        </p>

        {/* Price */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>
            {formatPrice(product.price)}
          </span>
          <span className={`text-sm font-medium px-2 py-1 rounded ${
            product.stock === 0 
              ? 'text-red-600 bg-red-100' 
              : product.stock < 5
              ? 'text-orange-600 bg-orange-100'
              : 'text-gray-500'
          }`}>
            {product.stock === 0 ? '❌ Rupture' : `${product.stock} en stock`}
          </span>
        </div>

        {/* Quantity Selector */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-sm font-medium text-gray-700">Quantité:</span>
          <div className="flex items-center rounded-lg" style={{ backgroundColor: 'var(--color-background)' }}>
            <button
              onClick={decrementQuantity}
              disabled={quantity <= 1}
              className="p-2 disabled:opacity-50 disabled:cursor-not-allowed rounded-l-lg transition-colors"
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-secondary)' }
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent' }
            >
              <Minus className="w-4 h-4 text-gray-700" />
            </button>
            <span className="px-4 py-2 font-semibold text-gray-900 min-w-[3rem] text-center">
              {quantity}
            </span>
            <button
              onClick={incrementQuantity}
              disabled={quantity >= product.stock}
              className="p-2 disabled:opacity-50 disabled:cursor-not-allowed rounded-r-lg transition-colors"
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-secondary)' }
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent' }
            >
              <Plus className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        </div>

        {/* Add to Cart Button */}
        <Button
          onClick={handleAddToCart}
          disabled={isAdding || product.stock === 0}
          style={{
            backgroundColor: 'var(--color-primary)',
          }}
          className="w-full text-white font-semibold py-3 rounded-lg transition-all duration-300 disabled:opacity-50 hover:opacity-90"
        >
          {isAdding ? (
            <span className="flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
              />
              Ajout en cours...
            </span>
          ) : product.stock === 0 ? (
            'Rupture de stock'
          ) : (
            <span className="flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 mr-2" />
              Ajouter au panier
            </span>
          )}
        </Button>
      </div>

      {/* Hover Overlay Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ backgroundColor: 'rgba(0,0,0,0.1)' }} />
    </motion.div>
  );
};

export default ProductCard;