import React from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

const PublicLayout = ({ children }) => {
  return (
    <>
      <Navigation />
      {children}
      <Footer />
    </>
  );
};

export default PublicLayout;
