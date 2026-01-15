import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Save, AlertCircle, CheckCircle, LogOut, Settings, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import { configService } from '@/lib/localdb';

const AdminSettings = () => {
  const { toast } = useToast();
  const { user, logout } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [config, setConfig] = useState({
    store_name: '',
    store_description: '',
    store_logo_url: '',
    whatsapp_number: '',
    momo_number: '',
    orange_number: '',
    paypal_email: '',
    primary_color: '#2BC0E4',
    secondary_color: '#EAECC6',
    background_color: '#FAFAFA',
    text_color: '#1F2937',
    currency_code: 'XAF',
    contact_email: '',
    contact_phone: '',
    address: '',
    instagram_url: '',
    facebook_url: '',
    twitter_url: ''
  });

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setIsLoading(true);
      const data = await configService.getConfig();
      setConfig(data);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger la configuration',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleColorChange = (e) => {
    const { name, value } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      // Préparer les données en vérifiant les valeurs vides
      const configToSave = { ...config };
      
      // Envoyer la configuration
      await configService.updateConfig(configToSave);
      
      toast({
        title: 'Succès',
        description: 'Configuration mise à jour avec succès',
      });
    } catch (error) {
      console.error('Error saving config:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de sauvegarder la configuration: ' + (error.message || 'erreur inconnue'),
        variant: 'destructive'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Vérifier le type de fichier
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast({
        title: "Erreur",
        description: "Seules les images JPEG, PNG et WebP sont autorisées",
        variant: "destructive"
      });
      return;
    }

    // Vérifier la taille
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erreur",
        description: "L'image ne doit pas dépasser 5 MB",
        variant: "destructive"
      });
      return;
    }

    setIsUploadingLogo(true);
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
      const logoUrl = `http://localhost:5000${data.imageUrl}`;
      
      setConfig(prev => ({
        ...prev,
        store_logo_url: logoUrl
      }));

      toast({
        title: "Succès",
        description: "Logo uploadé avec succès"
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsUploadingLogo(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Chargement...</p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Configuration - Admin</title>
      </Helmet>

      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Configuration</h1>
              <p className="text-sm text-gray-500">Personnalisez votre boutique</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/admin/dashboard">
              <Button variant="ghost">Tableau de bord</Button>
            </Link>
            <Link to="/">
              <Button variant="ghost">Voir le site</Button>
            </Link>
            <Button variant="outline" onClick={logout} className="text-red-600 hover:text-red-700 hover:bg-red-50">
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <div className="min-h-screen bg-gray-50 pt-20 pb-12">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Configuration du Site
            </h2>
            <p className="text-gray-600">
              Personnalisez votre boutique et configurez vos paramètres de paiement
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Store Information */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-lg shadow-md p-6"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Informations de la Boutique
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom de la boutique
                    </label>
                    <input
                      type="text"
                      name="store_name"
                      value={config.store_name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Boutique Élégance"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description de la boutique
                    </label>
                    <textarea
                      name="store_description"
                      value={config.store_description || ''}
                      onChange={handleChange}
                      rows="3"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Décrivez votre boutique..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Logo de la boutique
                    </label>
                    <div 
                      className="relative aspect-video rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer hover:border-gray-400 hover:bg-gray-100 transition-colors"
                      onClick={() => {
                        document.getElementById('logo-input').click();
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.add('border-blue-400', 'bg-blue-50');
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50');
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50');
                        const file = e.dataTransfer.files?.[0];
                        if (file) {
                          const input = document.getElementById('logo-input');
                          const dataTransfer = new DataTransfer();
                          dataTransfer.items.add(file);
                          input.files = dataTransfer.files;
                          handleLogoUpload({ target: { files: dataTransfer.files } });
                        }
                      }}
                    >
                      {config.store_logo_url ? (
                        <div className="w-full h-full relative">
                          <img 
                            src={config.store_logo_url} 
                            alt="Logo Preview" 
                            className="w-full h-full object-contain p-4"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.parentElement.classList.add('bg-red-50');
                            }}
                          />
                          <div className="absolute inset-0 bg-black/0 hover:bg-black/10 flex items-center justify-center transition-colors">
                            <span className="text-white text-xs bg-black/50 px-2 py-1 rounded opacity-0 hover:opacity-100">Changer</span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center text-gray-400 p-4">
                          <Upload className="w-8 h-8 mx-auto mb-2" />
                          <span className="text-sm font-medium">Déposez le logo ici</span>
                          <span className="text-xs text-gray-500 block mt-1">ou cliquez pour explorer</span>
                        </div>
                      )}
                    </div>
                    <input 
                      id="logo-input"
                      type="file" 
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleLogoUpload}
                      disabled={isUploadingLogo}
                      className="hidden"
                    />
                    <button 
                      type="button"
                      onClick={() => document.getElementById('logo-input').click()}
                      disabled={isUploadingLogo}
                      className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {isUploadingLogo ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Upload en cours...
                        </>
                      ) : (
                        <>
                          <Upload className="mr-2 h-4 w-4" />
                          Sélectionner un logo
                        </>
                      )}
                    </button>
                    <p className="text-xs text-gray-500 mt-2">Max 5 MB • JPEG, PNG, WebP</p>
                  </div>
                </div>
              </motion.div>

              {/* Payment Methods */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-lg shadow-md p-6"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Paramètres de Paiement
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Numéro WhatsApp
                    </label>
                    <input
                      type="tel"
                      name="whatsapp_number"
                      value={config.whatsapp_number || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+237 6 xx xx xx xx"
                    />
                    <p className="text-xs text-gray-500 mt-1">Format: +code pays numéro</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Numéro MTN Money
                    </label>
                    <input
                      type="tel"
                      name="momo_number"
                      value={config.momo_number || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+237 6 xx xx xx xx"
                    />
                    <p className="text-xs text-gray-500 mt-1">Numéro de dépôt MTN</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Numéro Orange Money
                    </label>
                    <input
                      type="tel"
                      name="orange_number"
                      value={config.orange_number || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+237 6 xx xx xx xx"
                    />
                    <p className="text-xs text-gray-500 mt-1">Numéro de dépôt Orange</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email PayPal
                    </label>
                    <input
                      type="email"
                      name="paypal_email"
                      value={config.paypal_email || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="votre@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Code devise (ISO 4217)
                    </label>
                    <select
                      name="currency_code"
                      value={config.currency_code}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="XAF">XAF - Franc CFA (CEMAC)</option>
                      <option value="EUR">EUR - Euro (€)</option>
                      <option value="USD">USD - Dollar américain ($)</option>
                      <option value="GBP">GBP - Livre sterling (£)</option>
                      <option value="JPY">JPY - Yen japonais (¥)</option>
                      <option value="CAD">CAD - Dollar canadien (C$)</option>
                      <option value="AUD">AUD - Dollar australien (A$)</option>
                      <option value="CHF">CHF - Franc suisse</option>
                      <option value="CNY">CNY - Yuan chinois (¥)</option>
                      <option value="INR">INR - Roupie indienne (₹)</option>
                      <option value="MXN">MXN - Peso mexicain ($)</option>
                      <option value="BRL">BRL - Réal brésilien (R$)</option>
                      <option value="ZAR">ZAR - Rand sud-africain (R)</option>
                    </select>
                  </div>
                </div>
              </motion.div>

              {/* Color Scheme */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-lg shadow-md p-6"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Charte Graphique
                </h2>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Couleur principale
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        name="primary_color"
                        value={config.primary_color}
                        onChange={handleColorChange}
                        className="w-16 h-12 rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        name="primary_color"
                        value={config.primary_color}
                        onChange={handleChange}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Couleur secondaire
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        name="secondary_color"
                        value={config.secondary_color}
                        onChange={handleColorChange}
                        className="w-16 h-12 rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        name="secondary_color"
                        value={config.secondary_color}
                        onChange={handleChange}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Couleur de fond
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        name="background_color"
                        value={config.background_color}
                        onChange={handleColorChange}
                        className="w-16 h-12 rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        name="background_color"
                        value={config.background_color}
                        onChange={handleChange}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Couleur du texte
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        name="text_color"
                        value={config.text_color}
                        onChange={handleColorChange}
                        className="w-16 h-12 rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        name="text_color"
                        value={config.text_color}
                        onChange={handleChange}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Color Preview */}
                <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: config.background_color }}>
                  <div className="space-y-3">
                    <p style={{ color: config.text_color }} className="font-medium">
                      Aperçu du texte
                    </p>
                    <button
                      className="px-4 py-2 rounded text-white font-medium"
                      style={{ backgroundColor: config.primary_color }}
                    >
                      Bouton principal
                    </button>
                    <button
                      className="px-4 py-2 rounded text-white font-medium ml-2"
                      style={{ backgroundColor: config.secondary_color }}
                    >
                      Bouton secondaire
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Contact Information */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white rounded-lg shadow-md p-6"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Informations de Contact
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email de contact
                    </label>
                    <input
                      type="email"
                      name="contact_email"
                      value={config.contact_email || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="contact@exemple.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Téléphone de contact
                    </label>
                    <input
                      type="tel"
                      name="contact_phone"
                      value={config.contact_phone || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+237 6 xx xx xx xx"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Adresse
                    </label>
                    <textarea
                      name="address"
                      value={config.address || ''}
                      onChange={handleChange}
                      rows="2"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Votre adresse complète"
                    />
                  </div>
                </div>
              </motion.div>

              {/* Social Media */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-lg shadow-md p-6"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Réseaux Sociaux
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Instagram
                    </label>
                    <input
                      type="url"
                      name="instagram_url"
                      value={config.instagram_url || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://instagram.com/..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Facebook
                    </label>
                    <input
                      type="url"
                      name="facebook_url"
                      value={config.facebook_url || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://facebook.com/..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Twitter/X
                    </label>
                    <input
                      type="url"
                      name="twitter_url"
                      value={config.twitter_url || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://twitter.com/..."
                    />
                  </div>
                </div>
              </motion.div>

              {/* Save Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex gap-4"
              >
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 text-lg"
                >
                  <Save className="w-5 h-5 mr-2" />
                  {isSaving ? 'Sauvegarde en cours...' : 'Sauvegarder la configuration'}
                </Button>
              </motion.div>
            </div>

            {/* Sidebar - Preview */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-1"
            >
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Aperçu
                </h3>

                <div
                  className="rounded-lg p-4 text-center"
                  style={{ backgroundColor: config.background_color }}
                >
                  {config.store_logo_url && (
                    <img
                      src={config.store_logo_url}
                      alt={config.store_name}
                      className="w-16 h-16 mx-auto mb-3 rounded"
                    />
                  )}
                  <h4
                    style={{ color: config.text_color }}
                    className="text-lg font-bold mb-2"
                  >
                    {config.store_name}
                  </h4>
                  <button
                    className="w-full py-2 rounded text-white font-medium mb-2"
                    style={{ backgroundColor: config.primary_color }}
                  >
                    Bouton principal
                  </button>
                  <button
                    className="w-full py-2 rounded text-white font-medium"
                    style={{ backgroundColor: config.secondary_color }}
                  >
                    Bouton secondaire
                  </button>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-3">
                    Paramètres actifs
                  </h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="pb-3 border-b border-gray-100">
                      <p className="font-medium text-gray-700">Boutique</p>
                      <p className="text-xs">🏪 {config.store_name || 'Non défini'}</p>
                      {config.store_description && (
                        <p className="text-xs mt-1 italic">{config.store_description.substring(0, 50)}...</p>
                      )}
                    </div>

                    <div className="pb-3 border-b border-gray-100">
                      <p className="font-medium text-gray-700">Paiement</p>
                      <p className="text-xs">📱 WhatsApp: {config.whatsapp_number || 'Non configuré'}</p>
                      <p className="text-xs">🟠 MTN Money: {config.momo_number || 'Non configuré'}</p>
                      <p className="text-xs">🟠 Orange Money: {config.orange_number || 'Non configuré'}</p>
                      <p className="text-xs">💳 PayPal: {config.paypal_email || 'Non configuré'}</p>
                    </div>

                    <div className="pb-3 border-b border-gray-100">
                      <p className="font-medium text-gray-700">Localisation</p>
                      <p className="text-xs">💱 Devise: {config.currency_code}</p>
                      <p className="text-xs">📍 Adresse: {config.address ? config.address.substring(0, 30) + '...' : 'Non définie'}</p>
                    </div>

                    <div className="pb-3 border-b border-gray-100">
                      <p className="font-medium text-gray-700">Contact</p>
                      <p className="text-xs">✉️ Email: {config.contact_email || 'Non défini'}</p>
                      <p className="text-xs">📞 Tél: {config.contact_phone || 'Non défini'}</p>
                    </div>

                    <div>
                      <p className="font-medium text-gray-700">Réseaux Sociaux</p>
                      <p className="text-xs">📸 Instagram: {config.instagram_url ? 'Configuré' : 'Non configuré'}</p>
                      <p className="text-xs">👍 Facebook: {config.facebook_url ? 'Configuré' : 'Non configuré'}</p>
                      <p className="text-xs">𝕏 Twitter: {config.twitter_url ? 'Configuré' : 'Non configuré'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSettings;
