'use client';

import React from 'react';
import Header from './Header';
import Footer from './Footer';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const [isResponsive, setIsResponsive] = React.useState(0);

  React.useEffect(() => {
    setIsResponsive(window.innerWidth);
    const handleResize = () => setIsResponsive(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile      = isResponsive <= 768;
  const isSmallMobile = isResponsive <= 480;

  const layoutStyles: Record<string, React.CSSProperties> = {
    layout: {
      display      : 'flex',
      flexDirection: 'column',
      minHeight    : '100vh',
    },
    layoutMain: {
      flex     : 1,
      maxWidth : '1200px',
      margin   : '0 auto',
      padding  : isMobile ? (isSmallMobile ? '0.75rem' : '1rem') : '2rem',
      width    : '100%',
    },
  };

  return (
    <div style={layoutStyles.layout}>
      <Header />
      <main style={layoutStyles.layoutMain}>
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
