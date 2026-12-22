import React, { useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { LanguageProvider } from './LanguageContext';
import { SiteContentProvider } from './SiteContentContext';
import { RouterProvider, useRouter, type AppRoute } from './RouterContext';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Articleship from './components/Articleship';
import FAQ from './components/FAQ';
import Contact from './components/Contact';
import Footer from './components/Footer';
import WhatsAppWidget from './components/WhatsAppWidget';
import ConsultationModal from './components/ConsultationModal';
import AdminPanel from './components/AdminPanel';
import ErrorBoundary from './components/ErrorBoundary';
import DisclaimerGate from './components/DisclaimerGate';

const Safe: React.FC<{ children: React.ReactNode }> = ({ children }) => <ErrorBoundary>{children}</ErrorBoundary>;

const PAGE_TITLES: Record<AppRoute, string> = {
  '/': 'CA Rupesh Mehta & Associates | Chartered Accountants',
  '/about': 'About Us | CA Rupesh Mehta & Associates',
  '/services': 'Services | CA Rupesh Mehta & Associates',
  '/articleship': 'Articleship & Internships | CA Rupesh Mehta & Associates',
  '/faq': 'FAQ | CA Rupesh Mehta & Associates',
  '/contact': 'Contact Us | CA Rupesh Mehta & Associates',
  '/admin': 'Admin Portal | CA Rupesh Mehta & Associates',
};

function AppShell() {
  const { currentPath } = useRouter();
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    document.title = PAGE_TITLES[currentPath] || PAGE_TITLES['/'];
  }, [currentPath]);

  const renderPage = () => {
    switch (currentPath) {
      case '/about':
        return <Safe><About /></Safe>;
      case '/services':
        return <Safe><Services onOpenConsultation={() => setIsConsultationOpen(true)} /></Safe>;
      case '/articleship':
        return <Safe><Articleship /></Safe>;
      case '/faq':
        return <Safe><FAQ /></Safe>;
      case '/contact':
        return <Safe><Contact /></Safe>;
      case '/admin':
        return <Safe><AdminPanel /></Safe>;
      case '/':
      default:
        return (
          <div className="divide-y divide-[#17332A]/12 dark:divide-[#F3F1EA]/12">
            <Safe><Hero onOpenConsultation={() => setIsConsultationOpen(true)} /></Safe>
            <Safe><About /></Safe>
            <Safe><Services onOpenConsultation={() => setIsConsultationOpen(true)} /></Safe>
            <Safe><Articleship /></Safe>
            <Safe><FAQ /></Safe>
            <Safe><Contact /></Safe>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA] font-sans transition-colors duration-300">
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-[#85D334] origin-left z-[100]"
        style={{ scaleX }}
      />
      <Safe><Navigation onOpenConsultation={() => setIsConsultationOpen(true)} /></Safe>
      <main className="flex-grow" key={currentPath}>
        {renderPage()}
      </main>
      <Safe><Footer /></Safe>
      <Safe><WhatsAppWidget /></Safe>
      <ConsultationModal
        isOpen={isConsultationOpen}
        onClose={() => setIsConsultationOpen(false)}
      />
      {currentPath !== '/admin' && <DisclaimerGate />}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <SiteContentProvider>
        <RouterProvider>
          <AppShell />
        </RouterProvider>
      </SiteContentProvider>
    </LanguageProvider>
  );
}
