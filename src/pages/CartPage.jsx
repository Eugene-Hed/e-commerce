import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft, MessageCircle, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useConfig } from '@/context/ConfigContext';
import { formatPrice } from '@/lib/utils';
import WhatsAppCheckout from '@/components/WhatsAppCheckout';
import PaymentOptions from '@/components/PaymentOptions';
import PaymentConfirmation from '@/components/PaymentConfirmation';

const CartPage = () => {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
  const { config, isLoading } = useConfig();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPaymentOptionsOpen, setIsPaymentOptionsOpen] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);

  // Debug log
  React.useEffect(() => {
    console.log('CartPage config:', config);
    console.log('WhatsApp number:', config?.whatsapp_number);
  }, [config]);

  const handleQuantityChange = (productId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity > 0) {
      updateQuantity(productId, newQuantity);
    }
  };

  if (cartItems.length === 0) {
    return (
      <>
        <Helmet>
          <title>{`Panier - ${config.store_name}`}</title>
          <meta name="description" content={`Votre panier d'achat chez ${config.store_name}`} />
        </Helmet>

        <div className="min-h-screen pt-20 pb-12" style={{ backgroundColor: 'var(--color-background)' }}>
          <div className="max-w-4xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-full shadow-lg mb-6">
                <ShoppingBag className="w-12 h-12 text-gray-400" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Votre panier est vide
              </h1>
              <p className="text-gray-600 mb-8">
                Découvrez notre collection et ajoutez vos produits préférés
              </p>
              <Link to="/catalog">
                <Button
                  size="lg"
                  style={{
                    backgroundColor: 'var(--color-primary)',
                  }}
                  className="text-white font-semibold hover:opacity-90"
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Continuer mes achats
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{`Panier - ${config.store_name}`}</title>
        <meta name="description" content="Gérez votre panier d'achat et finalisez votre commande via WhatsApp" />
      </Helmet>

      <div className="min-h-screen pt-20 pb-12" style={{ backgroundColor: 'var(--color-background)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Mon Panier
            </h1>
            <p className="text-gray-600">
              {cartItems.length} {cartItems.length === 1 ? 'article' : 'articles'} dans votre panier
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item, index) => (
                <motion.div
                  key={item.product.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="flex flex-col sm:flex-row gap-4 p-4">
                    {/* Product Image */}
                    <div className="w-full sm:w-32 h-32 rounded-lg overflow-hidden flex-shrink-0" style={{ backgroundColor: 'var(--color-secondary)' }}>
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">
                          {item.product.name}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {item.product.description}
                        </p>
                        <p className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
                          {formatPrice(item.product.price)}
                        </p>
                      </div>

                      {/* Quantity Controls & Remove */}
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center rounded-lg" style={{ backgroundColor: 'var(--color-background)' }}>
                          <button
                            onClick={() => handleQuantityChange(item.product.id, item.quantity, -1)}
                            className="p-2 transition-colors rounded-l-lg"
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-secondary)' }
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent' }
                          >
                            <Minus className="w-4 h-4 text-gray-700" />
                          </button>
                          <span className="px-4 py-2 font-semibold text-gray-900 min-w-[3rem] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.product.id, item.quantity, 1)}
                            disabled={item.quantity >= item.product.stock}
                            className="p-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-r-lg"
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-secondary)' }
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent' }
                          >
                            <Plus className="w-4 h-4 text-gray-700" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Subtotal (Desktop) */}
                    <div className="hidden sm:flex flex-col items-end justify-between min-w-[100px]">
                      <p className="text-sm text-gray-600">Sous-total</p>
                      <p className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>
                        {formatPrice(item.product.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-lg p-6 sticky top-24"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Résumé
                </h2>

                {!isLoading && !config.whatsapp_number && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 rounded-lg bg-yellow-50 border-l-4 border-yellow-400"
                  >
                    <p className="text-sm text-yellow-800">
                      <span className="font-bold">⚠️ Attention:</span> Le numéro WhatsApp n'est pas configuré. Veuillez contacter l'administrateur.
                    </p>
                  </motion.div>
                )}

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Sous-total</span>
                    <span className="font-semibold">
                      {formatPrice(getCartTotal())}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Livraison</span>
                    <span className="font-semibold">À déterminer</span>
                  </div>
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold text-gray-900">Total</span>
                      <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>
                        {formatPrice(getCartTotal())}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <motion.div
                    whileHover={config?.whatsapp_number ? { scale: 1.02 } : {}}
                    whileTap={config?.whatsapp_number ? { scale: 0.98 } : {}}
                  >
                    <Button
                      onClick={() => setIsCheckoutOpen(true)}
                      disabled={!config?.whatsapp_number}
                      className="w-full bg-[#25D366] hover:bg-[#20BA5A] disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-6 text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Commander via WhatsApp</span>
                    </Button>
                  </motion.div>

                  <Button
                    onClick={() => setIsPaymentOptionsOpen(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg"
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    Paiement Direct
                  </Button>

                  <Link to="/catalog" className="block">
                    <Button
                      variant="outline"
                      style={{
                        borderColor: 'var(--color-primary)',
                        color: 'var(--color-primary)',
                      }}
                      className="w-full border-2 font-semibold py-6 hover:text-white transition-colors"
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-primary)' }
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent' }
                    >
                      <ArrowLeft className="w-5 h-5 mr-2" />
                      Continuer mes achats
                    </Button>
                  </Link>

                  <Button
                    onClick={clearCart}
                    variant="ghost"
                    className="w-full text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Vider le panier
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      <WhatsAppCheckout 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)} 
      />

      <PaymentOptions
        isOpen={isPaymentOptionsOpen}
        onClose={() => setIsPaymentOptionsOpen(false)}
        onPaymentMethodSelect={(paymentInfo) => {
          setSelectedPaymentMethod(paymentInfo);
          setIsPaymentOptionsOpen(false);
          setIsConfirmationOpen(true);
        }}
        cartTotal={getCartTotal()}
      />

      <PaymentConfirmation
        isOpen={isConfirmationOpen}
        onClose={() => setIsConfirmationOpen(false)}
        paymentInfo={selectedPaymentMethod}
        cartTotal={getCartTotal()}
      />
    </>
  );
};

export default CartPage;