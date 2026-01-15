import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Truck, Upload, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useConfig } from '@/context/ConfigContext';
import { getCurrencySymbol } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';
import { PAYMENT_LOGOS } from '@/lib/paymentLogos';

const PaymentOptions = ({ isOpen, onClose, onPaymentMethodSelect, cartTotal }) => {
  const { config } = useConfig();
  const { toast } = useToast();
  const currencySymbol = getCurrencySymbol(config?.currency_code || 'XAF');
  
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Use useMemo to update payment methods when config changes
  const paymentMethods = useMemo(() => {
    console.log('PaymentOptions config updated:', { mtn: config?.mtn_number, orange: config?.orange_number });
    return [
      {
        id: 'mtn',
        label: 'MTN Money',
        number: config?.mtn_number || 'Non configuré',
        icon: '📱',
        logo: PAYMENT_LOGOS.mtn,
        color: 'from-yellow-400 to-yellow-500'
      },
      {
        id: 'orange',
        label: 'Orange Money',
        number: config?.orange_number || 'Non configuré',
        icon: '📞',
        logo: PAYMENT_LOGOS.orange,
        color: 'from-orange-400 to-orange-500'
      }
    ];
  }, [config?.mtn_number, config?.orange_number]);

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type and size
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast({
        title: "Erreur",
        description: "Seules les images JPEG, PNG et WebP sont acceptées",
        variant: "destructive"
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erreur",
        description: "L'image ne doit pas dépasser 5 MB",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'upload');
      }

      const data = await response.json();
      const imageUrl = `http://localhost:5000${data.imageUrl}`;
      
      setUploadedFile({
        name: file.name,
        url: imageUrl,
        file: file
      });

      toast({
        title: "Succès",
        description: "Capture du paiement uploadée avec succès"
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirmPayment = () => {
    if (selectedMethod === 'direct' && !uploadedFile) {
      toast({
        title: "Erreur",
        description: "Veuillez uploader la capture du paiement",
        variant: "destructive"
      });
      return;
    }

    onPaymentMethodSelect({
      method: selectedMethod,
      paymentNumber: selectedMethod === 'delivery' ? null : selectedMethod === 'mtn' ? config?.mtn_number : config?.orange_number,
      paymentProof: uploadedFile?.url || null
    });

    // Reset
    setSelectedMethod(null);
    setUploadedFile(null);
    onClose();
  };

  if (!isOpen) return null;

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
          className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b border-gray-200 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Choisir le mode de paiement
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                Montant à payer: <span className="font-bold text-lg">{(parseFloat(cartTotal) || 0).toFixed(2)} {currencySymbol}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white rounded-full transition-colors"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Delivery Payment Option */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedMethod('delivery')}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selectedMethod === 'delivery'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-gray-50 hover:border-blue-300'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-white">
                  <Truck className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">
                    Paiement à la livraison
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">
                    Payez directement lors de la réception de votre commande
                  </p>
                </div>
                {selectedMethod === 'delivery' && (
                  <Check className="w-6 h-6 text-green-500" />
                )}
              </div>
            </motion.div>

            {/* Direct Payment Option */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900">
                Paiement Direct
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paymentMethods.map((method) => (
                  <motion.div
                    key={method.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`relative rounded-xl border-2 cursor-pointer transition-all overflow-hidden ${
                      selectedMethod === method.id
                        ? 'border-green-500 shadow-lg shadow-green-500/30'
                        : 'border-gray-200 hover:border-gray-300 shadow-md'
                    }`}
                  >
                    {/* Logo Background */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${method.color} opacity-10`}></div>
                    
                    {/* Content */}
                    <div className="relative p-4 space-y-3">
                      {/* Logo */}
                      <div className="h-20 flex items-center justify-center">
                        <img 
                          src={method.logo} 
                          alt={method.label}
                          className="h-full w-auto object-contain"
                        />
                      </div>
                      
                      {/* Details */}
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Numéro de paiement</p>
                        <p className="font-mono font-bold text-gray-900 text-sm">
                          {method.number}
                        </p>
                      </div>

                      {/* Checkmark */}
                      {selectedMethod === method.id && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-3 right-3 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
                        >
                          <Check className="w-4 h-4 text-white" />
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Upload Payment Proof */}
              {(selectedMethod === 'mtn' || selectedMethod === 'orange') && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-4 rounded-lg bg-amber-50 border-2 border-amber-200"
                >
                  <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Preuve de paiement
                  </h4>
                  
                  <div className="space-y-3">
                    <label className="block">
                      <div
                        className={`relative aspect-video rounded-lg border-2 border-dashed border-amber-300 bg-amber-50 flex items-center justify-center overflow-hidden cursor-pointer hover:border-amber-400 transition-colors ${
                          isUploading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                        onClick={() => !isUploading && document.getElementById('payment-proof-input').click()}
                      >
                        {uploadedFile ? (
                          <img
                            src={uploadedFile.url}
                            alt="Preuve de paiement"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center">
                            <Upload className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                            <p className="text-sm font-medium text-amber-900">
                              Cliquez pour uploader la capture du paiement
                            </p>
                            <p className="text-xs text-amber-700 mt-1">
                              JPEG, PNG ou WebP • Max 5 MB
                            </p>
                          </div>
                        )}
                      </div>
                      <input
                        id="payment-proof-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileUpload}
                        disabled={isUploading}
                        className="hidden"
                      />
                    </label>

                    {uploadedFile && (
                      <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                        <Check className="w-5 h-5 text-green-600" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-green-900">
                            {uploadedFile.name}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 p-6 border-t border-gray-200 flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              onClick={handleConfirmPayment}
              disabled={!selectedMethod}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              Confirmer le mode de paiement
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PaymentOptions;
