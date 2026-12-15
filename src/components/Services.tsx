import React from 'react';
import { motion } from 'motion/react';
import { FileText, TrendingUp, Building2, Briefcase, Calculator, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function Services() {
  const { t } = useLanguage();

  const services = [
    {
      icon: <FileText className="w-8 h-8" />,
      title: t('taxationTitle'),
      description: t('taxationDesc')
    },
    {
      icon: <ShieldCheck className="w-8 h-8" />,
      title: t('corpAdvisoryTitle'),
      description: t('corpAdvisoryDesc')
    },
    {
      icon: <Briefcase className="w-8 h-8" />,
      title: t('appellateTitle'),
      description: t('appellateDesc')
    },
    {
      icon: <Calculator className="w-8 h-8" />,
      title: t('auditingTitle'),
      description: t('auditingDesc')
    },
    {
      icon: <Building2 className="w-8 h-8" />,
      title: t('businessSetupTitle'),
      description: t('businessSetupDesc')
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: t('strategicTitle'),
      description: t('strategicDesc')
    }
  ];

  const headerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] } 
    }
  };

  const gridVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.3 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] } 
    }
  };

  return (
    <motion.section 
      id="services" 
      className="py-24 bg-[#17332A] dark:bg-[#0F231D] text-[#F3F1EA]"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-20"
          variants={headerVariants}
        >
          <motion.h2 variants={itemVariants} className="text-[10px] tracking-[0.3em] font-bold uppercase text-[#85D334] mb-6">{t('servicesHeading')}</motion.h2>
          <motion.h3 variants={itemVariants} className="text-5xl md:text-7xl font-black tracking-tighter uppercase text-[#F3F1EA] mb-8 leading-[0.9]">{t('servicesTitle')}</motion.h3>
          <motion.p variants={itemVariants} className="text-xl md:text-2xl leading-snug font-serif italic text-[#F3F1EA]/75">
            {t('servicesSub')}
          </motion.p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-[#F3F1EA]/15"
          variants={gridVariants}
        >
          {services.map((service, index) => (
            <motion.div
              key={index}
              variants={cardVariants}
              className="p-10 border-r border-b border-[#F3F1EA]/15 hover:bg-[#F3F1EA] hover:text-[#17332A] transition-colors duration-300 group flex flex-col h-full"
            >
              <div className="mb-8 text-[#85D334] group-hover:text-[#17332A] transition-colors">
                {service.icon}
              </div>
              <h4 className="text-lg font-bold uppercase tracking-wider mb-4">{service.title}</h4>
              <p className="text-sm text-[#F3F1EA]/70 group-hover:text-[#17332A]/75 leading-relaxed mb-8 flex-grow">
                {service.description}
              </p>
              <a href="#contact" className="inline-flex items-center text-[10px] tracking-[0.2em] font-bold uppercase text-[#85D334] group-hover:text-[#17332A] transition-colors mt-auto whitespace-nowrap">
                {t('learnMore')} <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </a>
            </motion.div>
          ))}
        </motion.div>

        <p className="mt-10 text-center text-[11px] font-mono text-[#F3F1EA]/65 max-w-3xl mx-auto leading-relaxed">
          Per the ICAI 13th Edition Code of Ethics (2026), statutory audit and attestation services are offered strictly on a pull-model basis upon client request; non-exclusive management and advisory information is presented for general informational purposes only.
        </p>
      </div>
    </motion.section>
  );
}
