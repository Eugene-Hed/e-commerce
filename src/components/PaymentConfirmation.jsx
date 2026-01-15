import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Copy, Truck, CreditCard, Loader } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { getCurrencySymbol } from '@/lib/utils';
import { useConfig } from '@/context/ConfigContext';
import { useCart } from '@/context/CartContext';
import { PAYMENT_LOGOS } from '@/lib/paymentLogos';

const PaymentConfirmation = ({ isOpen, onClose, paymentInfo, cartTotal }) => {
  const { config } = useConfig();
  const { cartItems, clearCart } = useCart();
  const { toast } = useToast();
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const currencySymbol = getCurrencySymbol(config?.currency_code || 'XAF');

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copié!",
      description: "Le numéro a été copié dans le presse-papiers"
    });
  };

  if (!isOpen || !paymentInfo) return null;

  const isDelivery = paymentInfo.method === 'delivery';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-r from-green-50 to-emerald-50 p-6 border-b border-gray-200">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-white rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full">
                <Check className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">
                Mode de paiement confirmé
              </h2>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Total */}
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
              <p className="text-sm text-blue-600 mb-1">Montant à payer</p>
              <p className="text-3xl font-bold text-blue-900">
                {(parseFloat(cartTotal) || 0).toFixed(2)} {currencySymbol}
              </p>
            </div>

            {/* Payment Details */}
            {isDelivery ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-50 border border-amber-200">
                  <Truck className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">
                      Paiement à la livraison
                    </h3>
                    <p className="text-sm text-gray-600">
                      Vous paierez directement lors de la réception de votre commande auprès du livreur.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-blue-50">
                  <h4 className="font-bold text-gray-900 mb-3">
                    Prochaines étapes:
                  </h4>
                  <ol className="space-y-2 text-sm text-gray-600">
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">1.</span>
                      <span>Confirmez votre commande</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">2.</span>
                      <span>Nous vous contactons pour confirmer les détails</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">3.</span>
                      <span>Nous arrangerons la livraison</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">4.</span>
                      <span>Payez à la livraison</span>
                    </li>
                  </ol>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Logo et numéro de paiement */}
                <div className="p-6 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-24 flex-shrink-0">
                      <img 
                        src={paymentInfo.method === 'mtn' ? PAYMENT_LOGOS.mtn : PAYMENT_LOGOS.orange}
                        alt={paymentInfo.method === 'mtn' ? 'MTN Money' : 'Orange Money'}
                        className="h-full w-auto object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-1">
                        {paymentInfo.method === 'mtn' ? 'MTN Money' : 'Orange Money'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Effectuez le virement au numéro suivant:
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => copyToClipboard(paymentInfo.paymentNumber)}
                    className="flex items-center gap-2 p-4 bg-white rounded-lg border-2 border-green-300 hover:border-green-500 hover:bg-green-50 transition-colors w-full group"
                  >
                    <span className="flex-1 text-left">
                      <p className="text-xs text-gray-600 group-hover:text-gray-700">Numéro de paiement</p>
                      <p className="font-mono font-bold text-gray-900 text-lg">
                        {paymentInfo.paymentNumber}
                      </p>
                    </span>
                    <div className="flex-shrink-0">
                      <Copy className="w-5 h-5 text-green-600" />
                    </div>
                  </button>
                </div>

                {paymentInfo.paymentProof && (
                  <div className="p-4 rounded-lg bg-purple-50 border border-purple-200">
                    <h4 className="font-bold text-gray-900 mb-2">
                      Preuve de paiement reçue
                    </h4>
                    <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={paymentInfo.paymentProof}
                        alt="Preuve de paiement"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-lg bg-blue-50">
                  <h4 className="font-bold text-gray-900 mb-3">
                    Prochaines étapes:
                  </h4>
                  <ol className="space-y-2 text-sm text-gray-600">
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">1.</span>
                      <span>Effectuez le virement au numéro indiqué</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">2.</span>
                      <span>Confirmez votre paiement en uploadant la capture</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">3.</span>
                      <span>Nous vérifions votre paiement</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-bold text-blue-600">4.</span>
                      <span>Votre commande sera traitée et livrée</span>
                    </li>
                  </ol>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 p-6 border-t border-gray-200 space-y-2">
            <Button
              onClick={async () => {
                setIsCreatingOrder(true);
                try {
                  // Préparer les items pour la commande
                  const items = cartItems.map(item => ({
                    product_id: item.product.id,
                    quantity: item.quantity,
                    price: item.product.price
                  }));

                  console.log('Creating order with items:', items);
                  console.log('Cart items:', cartItems);

                  // Créer la commande
                  const orderData = {
                    customer_email: 'customer@example.com', // À implémenter avec formulaire
                    customer_name: 'Client',
                    customer_phone: '',
                    total_amount: parseFloat(cartTotal) || 0,
                    payment_method: paymentInfo?.method || 'unknown',
                    payment_proof: paymentInfo?.paymentProof || null,
                    items: items,
                    notes: `Paiement via ${paymentInfo?.method === 'delivery' ? 'Livraison' : (paymentInfo?.method === 'mtn' ? 'MTN Money' : 'Orange Money')}`
                  };

                  console.log('Order data:', orderData);

                  const response = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData)
                  });

                  const responseText = await response.text();
                  console.log('Response status:', response.status);
                  console.log('Response text:', responseText);

                  if (!response.ok) {
                    throw new Error(`Erreur ${response.status}: ${responseText}`);
                  }

                  const result = JSON.parse(responseText);
                  
                  toast({
                    title: "✅ Commande confirmée!",
                    description: `Numéro de commande: #${result.id}`
                  });

                  // Vider le panier
                  clearCart();
                  onClose();
                } catch (error) {
                  console.error('Erreur:', error);
                  toast({
                    title: "❌ Erreur",
                    description: error.message,
                    variant: "destructive"
                  });
                } finally {
                  setIsCreatingOrder(false);
                }
              }}
              disabled={isCreatingOrder}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400"
            >
              {isCreatingOrder ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Confirmation en cours...
                </>
              ) : (
                <>✓ Confirmer la commande</>
              )}
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="w-full"
              disabled={isCreatingOrder}
            >
              Annuler
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PaymentConfirmation;
