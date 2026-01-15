import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, Copy, Download, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useConfig } from '@/context/ConfigContext';
import { useToast } from '@/components/ui/use-toast';
import { getCurrencySymbol } from '@/lib/utils';
import jsPDF from 'jspdf';

const WhatsAppCheckout = ({ isOpen, onClose }) => {
  const { cartItems, getCartTotal } = useCart();
  const { config } = useConfig();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const currencySymbol = getCurrencySymbol(config?.currency_code || 'XAF');

  // Use WhatsApp number from config, fallback to env variable
  const whatsappNumber = config?.whatsapp_number || import.meta.env.VITE_WHATSAPP_NUMBER || '1234567890';

  // Helper function to safely format the total
  const getFormattedTotal = () => {
    const total = parseFloat(getCartTotal()) || 0;
    return total.toFixed(2);
  };

  const formatCartMessage = () => {
    let message = '🛍️ *Résumé de Commande*\n';
    message += '━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
    
    cartItems.forEach((item, index) => {
      const price = parseFloat(item.product.price) || 0;
      message += `*${index + 1}. ${item.product.name}*\n`;
      message += `   📦 Quantité: ${item.quantity}\n`;
      message += `   💰 Prix unitaire: ${price.toFixed(2)} ${currencySymbol}\n`;
      message += `   ✓ Sous-total: ${(price * item.quantity).toFixed(2)} ${currencySymbol}\n\n`;
    });

    message += '━━━━━━━━━━━━━━━━━━━━━━━━\n';
    message += `*📊 TOTAL: ${getFormattedTotal()} ${currencySymbol}*\n`;
    message += '━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
    message += 'Veuillez confirmer votre commande.';
    
    return message;
  };

  const handleWhatsApp = () => {
    if (!whatsappNumber || whatsappNumber === '1234567890') {
      toast({
        title: "⚠️ Configuration manquante",
        description: "Veuillez d'abord configurer votre numéro WhatsApp dans les paramètres.",
        variant: "destructive"
      });
      return;
    }
    const message = encodeURIComponent(formatCartMessage());
    const url = `https://wa.me/${whatsappNumber}?text=${message}`;
    window.open(url, '_blank');
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(formatCartMessage());
      setCopied(true);
      toast({
        title: "Copié!",
        description: "Le résumé de votre commande a été copié dans le presse-papiers",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de copier le texte",
        variant: "destructive"
      });
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(156, 99, 81); // #9C6351
    doc.text('Boutique Élégance', 20, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Résumé de commande', 20, 30);
    doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 20, 37);
    
    // Line separator
    doc.setDrawColor(156, 99, 81);
    doc.line(20, 42, 190, 42);
    
    // Cart items
    let yPos = 52;
    doc.setFontSize(10);
    
    cartItems.forEach((item, index) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      
      doc.setFont('helvetica', 'bold');
      doc.text(`${index + 1}. ${item.product.name}`, 20, yPos);
      yPos += 7;
      
      doc.setFont('helvetica', 'normal');
      doc.text(`Quantité: ${item.quantity}`, 25, yPos);
      yPos += 5;
      const price = parseFloat(item.product.price) || 0;
      doc.text(`Prix unitaire: ${price.toFixed(2)} ${currencySymbol}`, 25, yPos);
      yPos += 5;
      doc.text(`Sous-total: ${(price * item.quantity).toFixed(2)} ${currencySymbol}`, 25, yPos);
      yPos += 10;
    });
    
    // Total
    yPos += 5;
    doc.line(20, yPos, 190, yPos);
    yPos += 10;
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(156, 99, 81);
    doc.text(`Total: ${getFormattedTotal()} ${currencySymbol}`, 20, yPos);
    
    // Save
    doc.save(`commande-${Date.now()}.pdf`);
    
    toast({
      title: "PDF téléchargé",
      description: "Votre reçu a été téléchargé avec succès",
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#25D366] to-[#128C7E] p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold">Finaliser la commande</h2>
              </div>
              <motion.button
                whileHover={{ rotate: 90 }}
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </motion.button>
            </div>
            <p className="text-sm text-white/80">Vérifiez votre commande avant d'envoyer</p>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Résumé de votre commande
            </h3>

            {/* Cart Items */}
            <div className="space-y-4 mb-6">
              {cartItems.map((item, index) => (
                <div
                  key={item.product.id}
                  className="flex items-center gap-4 p-4 bg-[#F0EEE8] rounded-lg"
                >
                  <img
                    src={item.product.image_url}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">
                      {item.product.name}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Quantité: {item.quantity} × {(parseFloat(item.product.price) || 0).toFixed(2)} {currencySymbol}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#9C6351]">
                      {((parseFloat(item.product.price) || 0) * item.quantity).toFixed(2)} {currencySymbol}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="border-t border-gray-200 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-[#9C6351]">
                  {getFormattedTotal()} {currencySymbol}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  onClick={handleWhatsApp}
                  className="w-full bg-[#25D366] hover:bg-[#20BA5A] text-white font-semibold py-6 text-lg shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <MessageCircle className="w-6 h-6 mr-2" />
                  Envoyer via WhatsApp
                </Button>
              </motion.div>

              <div className="grid grid-cols-2 gap-3">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    onClick={handleCopyText}
                    variant="outline"
                    className="w-full py-6 border-2 border-[#9C6351] text-[#9C6351] hover:bg-[#9C6351] hover:text-white transition-all duration-300"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5 mr-2" />
                        Copié!
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5 mr-2" />
                        Copier
                      </>
                    )}
                  </Button>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    onClick={handleDownloadPDF}
                    variant="outline"
                    className="w-full py-6 border-2 border-[#9C6351] text-[#9C6351] hover:bg-[#9C6351] hover:text-white transition-all duration-300"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    PDF
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default WhatsAppCheckout;