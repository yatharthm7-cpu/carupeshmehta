import React, { useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { LanguageProvider } from './LanguageContext';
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

export default function App() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA] font-sans transition-colors duration-300">
        <motion.div
          className="fixed top-0 left-0 right-0 h-1 bg-[#85D334] origin-left z-[100]"
          style={{ scaleX }}
        />
        <Navigation onOpenConsultation={() => setIsConsultationOpen(true)} />
        <main>
          <Hero onOpenConsultation={() => setIsConsultationOpen(true)} />
          <About />
          <Services onOpenConsultation={() => setIsConsultationOpen(true)} />
          <Articleship />
          <FAQ />
        </main>
        <Footer />
        <Contact />
        <WhatsAppWidget />
        <ConsultationModal
          isOpen={isConsultationOpen}
          onClose={() => setIsConsultationOpen(false)}
        />
      </div>
    </LanguageProvider>
  );
}

