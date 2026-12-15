import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, TrendingUp, Building2, Briefcase, Calculator, ShieldCheck, X, CheckCircle2, Calendar } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

interface ServicesProps {
  onOpenConsultation: () => void;
}

interface ServiceItem {
  icon: React.ReactNode;
  title: string;
  description: string;
  category: string;
  details: string[];
  note: string;
}

export default function Services({ onOpenConsultation }: ServicesProps) {
  const { t } = useLanguage();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedService) setSelectedService(null);
    };
    if (selectedService) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedService]);

  const services: ServiceItem[] = [
    {
      icon: <FileText className="w-8 h-8" />,
      title: t('taxationTitle'),
      description: t('taxationDesc'),
      category: 'Direct & Indirect Taxation',
      details: [
        'Income Tax compliance, return filings, TDS, and International Taxation',
        'GST registration, periodic filings, reconciliations, and GST Compliance Review',
        'Handling Scrutiny Assessments, Surveys & Search Proceedings before tax authorities',
        'Proactive statutory tax compliance and regulatory advisory',
      ],
      note: 'Statutory taxation and representation details are provided on a pull-model basis upon user request.',
    },
    {
      icon: <ShieldCheck className="w-8 h-8" />,
      title: t('corpAdvisoryTitle'),
      description: t('corpAdvisoryDesc'),
      category: 'Corporate & Regulatory',
      details: [
        'Corporate governance, statutory filings, and Companies Act compliance',
        'Advisory on capital structure, restructurings, and compliance frameworks',
        'Ongoing consulting, advising, and guidance for management teams',
        'Regulatory coordination and statutory documentation review',
      ],
      note: 'Non-exclusive corporate advisory information presented for general reference.',
    },
    {
      icon: <Briefcase className="w-8 h-8" />,
      title: t('appellateTitle'),
      description: t('appellateDesc'),
      category: 'Litigation & Tribunal Representation',
      details: [
        'Handling GSTAT Appeal Work for both Central and State GST across various states',
        'Handling Appellate Proceedings up to Tribunal (ITAT & GSTAT)',
        'Representation before Commissioner (Appeals) for complex direct & indirect tax disputes',
        'Drafting of legal submissions, grounds of appeal, and paper books for Scrutiny, Survey & Search matters',
      ],
      note: 'Representation services are provided strictly on a pull-model basis upon client engagement.',
    },
    {
      icon: <Calculator className="w-8 h-8" />,
      title: t('auditingTitle'),
      description: t('auditingDesc'),
      category: 'Audit & Assurance',
      details: [
        'Statutory Audits under the Companies Act and other applicable statutes',
        'Tax Audits under Section 44AB of the Income Tax Act',
        'Internal Audits focused on financial controls and operational compliance',
        'Accounting services and financial statement review aligned with Accounting Standards',
      ],
      note: 'Per the ICAI 13th Edition Code of Ethics (2026), statutory audit and attestation services remain strictly pull-only.',
    },
    {
      icon: <Building2 className="w-8 h-8" />,
      title: t('businessSetupTitle'),
      description: t('businessSetupDesc'),
      category: 'Formation & Structuring',
      details: [
        'Formation of organizations (Private Limited, LLP, Partnership, Proprietorship)',
        'End-to-end business set-up, statutory registrations, and initial compliance setup',
        'Project financing advisory, CMA data preparation, and financial projections',
        'Structuring guidance tailored to operational and tax efficiency',
      ],
      note: 'Structured setup support for new ventures and expanding businesses.',
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: t('strategicTitle'),
      description: t('strategicDesc'),
      category: 'Management & Business Advisory',
      details: [
        'Business Development Planning for sustainable enterprise growth',
        'Strategic business advisory for operational scaling and capital allocation',
        'Management consulting, financial modeling, and cash-flow planning',
        'Long-term succession, structuring, and business continuity guidance',
      ],
      note: 'Non-exclusive strategic business advisory presented for informational purposes.',
    },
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
              <button
                type="button"
                onClick={() => setSelectedService(service)}
                className="inline-flex items-center text-[10px] tracking-[0.2em] font-bold uppercase text-[#85D334] group-hover:text-[#17332A] transition-colors mt-auto whitespace-nowrap w-fit cursor-pointer"
              >
                {t('learnMore')} <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </motion.div>
          ))}
        </motion.div>

        <p className="mt-10 text-center text-[11px] font-mono text-[#F3F1EA]/65 max-w-3xl mx-auto leading-relaxed">
          Per the ICAI 13th Edition Code of Ethics (2026), statutory audit and attestation services are offered strictly on a pull-model basis upon client request; non-exclusive management and advisory information is presented for general informational purposes only.
        </p>
      </div>

      {/* Service Detail Pull-Model Modal */}
      <AnimatePresence>
        {selectedService && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-detail-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedService(null)}
              className="absolute inset-0 bg-[#0F231D]/85 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA] border border-[#17332A]/20 dark:border-[#85D334]/35 rounded-xl shadow-2xl p-6 sm:p-8 z-10"
            >
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
                className="absolute top-4 right-4 p-2 rounded-full bg-[#E9E6DC] dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 text-[#17332A] dark:text-[#F3F1EA] hover:border-[#85D334] transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              <span className="inline-block text-[10px] tracking-[0.22em] uppercase font-bold bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A] px-3 py-1 rounded-full mb-4">
                {selectedService.category}
              </span>

              <div className="flex items-center gap-3 mb-4 pr-8">
                <div className="p-2.5 rounded-md bg-[#17332A] text-[#85D334] shrink-0">
                  {selectedService.icon}
                </div>
                <h4 id="service-detail-title" className="text-2xl font-black uppercase tracking-tight">
                  {selectedService.title}
                </h4>
              </div>

              <p className="text-sm text-[#17332A]/80 dark:text-[#F3F1EA]/80 leading-relaxed mb-6">
                {selectedService.description}
              </p>

              <div className="space-y-3 mb-6 p-5 rounded-lg bg-[#E9E6DC]/65 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15">
                <h5 className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#17332A]/70 dark:text-[#85D334] mb-2">
                  Key Areas Covered
                </h5>
                {selectedService.details.map((point, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#85D334] bg-[#17332A] dark:bg-transparent rounded-full shrink-0 mt-0.5" />
                    <span className="text-sm leading-relaxed text-[#17332A]/85 dark:text-[#F3F1EA]/85">{point}</span>
                  </div>
                ))}
              </div>

              <p className="text-[11px] font-mono text-[#17332A]/60 dark:text-[#F3F1EA]/60 mb-6 leading-relaxed">
                {selectedService.note}
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedService(null);
                    onOpenConsultation();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] text-[10px] tracking-[0.2em] font-black uppercase rounded-sm transition-colors cursor-pointer"
                >
                  <Calendar size={14} />
                  {t('bookConsultation')}
                </button>
                <a
                  href="#contact"
                  onClick={() => setSelectedService(null)}
                  className="inline-flex items-center justify-center py-3.5 px-5 border border-[#17332A]/25 dark:border-[#F3F1EA]/25 text-[#17332A] dark:text-[#F3F1EA] hover:border-[#85D334] text-[10px] tracking-[0.2em] font-bold uppercase rounded-sm transition-colors"
                >
                  Contact Office
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
