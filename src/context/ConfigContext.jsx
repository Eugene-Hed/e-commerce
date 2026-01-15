import React, { createContext, useContext, useState, useEffect } from 'react';
import { configService } from '@/lib/localdb';

const ConfigContext = createContext();

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within ConfigProvider');
  }
  return context;
};

export const ConfigProvider = ({ children }) => {
  const [config, setConfig] = useState({
    store_name: 'Boutique Élégance',
    primary_color: '#2BC0E4',
    secondary_color: '#EAECC6',
    background_color: '#FAFAFA',
    text_color: '#1F2937',
    currency_code: 'XAF'
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadConfig();
    // Recharger la config toutes les 5 secondes pour détecter les changements
    const interval = setInterval(() => {
      loadConfig();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Appliquer les couleurs aux variables CSS
  useEffect(() => {
    applyConfigStyles();
  }, [config]);

  const applyConfigStyles = () => {
    const root = document.documentElement;
    
    // Appliquer les couleurs comme variables CSS
    root.style.setProperty('--color-primary', config.primary_color || '#2BC0E4');
    root.style.setProperty('--color-secondary', config.secondary_color || '#EAECC6');
    root.style.setProperty('--color-background', config.background_color || '#FAFAFA');
    root.style.setProperty('--color-text', config.text_color || '#1F2937');
    
    // Appliquer la couleur de fond au body
    if (config.background_color) {
      document.body.style.backgroundColor = config.background_color;
    }
  };

  const loadConfig = async () => {
    try {
      const data = await configService.getConfig();
      setConfig(prevConfig => ({
        ...prevConfig,
        ...data
      }));
    } catch (error) {
      console.error('Error loading config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshConfig = async () => {
    await loadConfig();
  };

  return (
    <ConfigContext.Provider value={{ config, isLoading, refreshConfig }}>
      {children}
    </ConfigContext.Provider>
  );
};
