import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { Link } from '../RouterContext';

interface HeroProps {
  onOpenConsultation: () => void;
}

export default function Hero({ onOpenConsultation }: HeroProps) {
  const { t } = useLanguage();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] } 
    },
  };

  return (
    <section id="home" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-[#F3F1EA] dark:bg-[#17332A] transition-colors duration-300">
      {/* Background decoration */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/2 right-1/2 translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-[0.03] dark:opacity-[0.03] text-[400px] font-black hidden lg:block text-[#17332A] dark:text-[#F3F1EA]">RM</div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="lg:grid lg:grid-cols-2 lg:gap-12 items-center">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-3xl"
          >
            <motion.div variants={itemVariants} className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#F3F1EA] dark:text-[#17332A] bg-[#17332A] dark:bg-[#85D334] px-3.5 py-1.5 rounded-full w-fit mb-6 flex items-center gap-2 hover:scale-105 transition-transform duration-300">
              <span className="w-2 h-2 bg-[#85D334] dark:bg-[#17332A] rounded-full animate-ping"></span>
              {t('acceptingClients')}
            </motion.div>
            <motion.h1 variants={itemVariants} className="text-5xl sm:text-7xl lg:text-[72px] xl:text-[84px] font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] mb-8 -ml-1 sm:-ml-2 leading-[0.95]">
              {t('heroHeadline')}
            </motion.h1>
            <motion.p variants={itemVariants} className="text-xl sm:text-2xl leading-snug font-serif italic text-[#17332A]/75 dark:text-[#F3F1EA]/80 mb-10 max-w-xl">
              {t('heroSubheadline')}
            </motion.p>
            
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={onOpenConsultation}
                className="inline-flex justify-center items-center gap-2 bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] px-8 py-4 text-[10px] tracking-[0.2em] font-bold uppercase transition-all duration-300 hover:scale-105 rounded-sm cursor-pointer"
              >
                {t('scheduleConsultation')} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <Link to="/services" className="inline-flex justify-center items-center gap-2 border border-[#17332A]/35 dark:border-[#F3F1EA]/35 hover:border-[#85D334] hover:bg-[#85D334]/20 dark:hover:bg-[#85D334]/15 text-[#17332A] dark:text-[#F3F1EA] hover:text-[#17332A] dark:hover:text-[#85D334] px-8 py-4 text-[10px] tracking-[0.2em] font-bold uppercase transition-all duration-300 hover:scale-105 rounded-sm">
                {t('exploreServices')}
              </Link>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-12 flex items-center gap-10">
              <div className="space-y-1">
                <div className="text-4xl font-light tracking-tighter text-[#17332A] dark:text-[#F3F1EA]">Certified<span className="text-sm align-top ml-1 font-bold bg-[#85D334] text-[#17332A] px-1.5 py-0.5 rounded-sm">CA</span></div>
                <div className="text-[10px] tracking-widest uppercase text-[#17332A]/55 dark:text-[#F3F1EA]/60 font-bold">{t('professional')}</div>
              </div>
              <div className="space-y-1 border-l border-[#17332A]/15 dark:border-[#F3F1EA]/15 pl-10">
                <div className="text-4xl font-light tracking-tighter text-[#17332A] dark:text-[#85D334]">28<span className="text-sm align-top ml-1 font-bold text-[#17332A] dark:text-[#85D334]">+ YRS</span></div>
                <div className="text-[10px] tracking-widest uppercase text-[#17332A]/55 dark:text-[#F3F1EA]/60 font-bold">{t('experienceYears')}</div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.3, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="mt-16 lg:mt-0 relative hidden md:block"
          >
            <div className="relative aspect-[3/4] max-w-md mx-auto transition-all duration-700 border-l-2 border-b-2 border-[#17332A]/20 dark:border-[#85D334]/40 p-4">
              <img 
                src="/rupesh-mehta.jpg" 
                alt="CA Rupesh Mehta" 
                className="w-full h-full object-cover"
              />
              {/* Badge */}
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
                className="absolute -bottom-8 -left-8 bg-[#17332A] dark:bg-[#0F231D] border border-[#85D334]/40 text-[#F3F1EA] p-8 shadow-2xl"
              >
                <p className="text-5xl font-light tracking-tighter text-[#F3F1EA]">1999</p>
                <p className="text-[10px] tracking-[0.2em] uppercase font-bold mt-2 text-[#85D334]">Practicing Since</p>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Quick Page Navigation Cards on Home */}
        <div className="mt-20 pt-12 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { to: '/about' as const, title: t('about'), desc: 'Firm profile & 28+ years legacy' },
            { to: '/services' as const, title: t('services'), desc: 'Taxation, GSTAT, Audit & Setup' },
            { to: '/articleship' as const, title: t('articleship'), desc: 'Apply for CA articleship' },
            { to: '/faq' as const, title: t('faq'), desc: 'Common compliance answers' },
            { to: '/contact' as const, title: t('contact'), desc: 'Office address, phone & map' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group p-5 rounded-lg bg-[#E9E6DC]/65 dark:bg-[#0F231D] border border-[#17332A]/12 dark:border-[#F3F1EA]/12 hover:border-[#85D334] hover:bg-[#17332A] dark:hover:bg-[#21473B] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.18em] text-[#17332A] dark:text-[#F3F1EA] group-hover:text-[#85D334] transition-colors flex items-center justify-between">
                  <span>{item.title}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </h3>
                <p className="text-xs text-[#17332A]/65 dark:text-[#F3F1EA]/65 group-hover:text-[#F3F1EA]/80 mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
