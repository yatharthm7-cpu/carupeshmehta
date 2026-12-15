import React from 'react';
import { motion } from 'motion/react';
import { Target, Shield, Zap, Award } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function About() {
  const { t } = useLanguage();

  const values = [
    {
      icon: <Shield className="w-6 h-6" />,
      title: t('valueIntegrity'),
      description: "We adhere to ICAI ethical standards and professional independence in all engagements."
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: t('valuePrecision'),
      description: "Methodical attention to detail in financial reporting, taxation, and statutory compliance."
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: t('valueCommitment'),
      description: "Timely professional guidance aligned with evolving tax laws and regulatory frameworks."
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: t('valueAccountability'),
      description: "Dedicated to delivering reliable accounting, audit, and compliance support to our clients."
    }
  ];

  const leftVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const rightVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.3 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] } 
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95, filter: 'blur(5px)' },
    visible: { 
      opacity: 1, 
      scale: 1, 
      filter: 'blur(0px)',
      transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] } 
    }
  };

  return (
    <motion.section 
      id="about" 
      className="py-24 bg-[#F3F1EA] dark:bg-[#17332A] border-t border-[#17332A]/10 dark:border-[#F3F1EA]/10 transition-colors duration-300"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="lg:grid lg:grid-cols-2 gap-16 items-center">
          <motion.div variants={leftVariants}>
            <motion.h2 variants={itemVariants} className="inline-block text-[10px] tracking-[0.3em] font-bold uppercase bg-[#85D334]/25 text-[#17332A] dark:bg-[#85D334]/15 dark:text-[#85D334] px-3 py-1 rounded-sm mb-4">{t('aboutHeading')}</motion.h2>
            <motion.h3 variants={itemVariants} className="text-4xl md:text-6xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] mb-8 leading-[0.9]">
              {t('aboutTitle')}
            </motion.h3>
            <motion.p variants={itemVariants} className="text-xl md:text-2xl leading-snug font-serif italic text-[#17332A]/80 dark:text-[#F3F1EA]/85 mb-6 col-span-2">
              {t('aboutText1')}
            </motion.p>
            <motion.p variants={itemVariants} className="text-sm text-[#17332A]/70 dark:text-[#F3F1EA]/70 mb-10 leading-relaxed max-w-lg col-span-2">
              {t('aboutText2')}
            </motion.p>
            
            <motion.div variants={itemVariants} className="grid grid-cols-2 gap-12 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15 pt-10 col-span-2">
              <div className="space-y-2">
                <p className="text-5xl font-light tracking-tighter text-[#17332A] dark:text-[#F3F1EA]">3200<span className="text-xl align-top font-bold text-[#85D334]">+</span></p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#17332A]/65 dark:text-[#F3F1EA]/65">{t('clientsServedLabel')}</p>
              </div>
              <div className="space-y-2 border-l border-[#17332A]/15 dark:border-[#F3F1EA]/15 pl-12">
                <p className="text-5xl font-light tracking-tighter text-[#17332A] dark:text-[#F3F1EA]">28<span className="text-xl align-top font-bold text-[#85D334]">+</span></p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#17332A]/65 dark:text-[#F3F1EA]/65">{t('yearsOfExperienceLabel')}</p>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            variants={rightVariants}
            className="mt-16 lg:mt-0 grid grid-cols-1 sm:grid-cols-2 gap-8"
          >
            {values.map((value, index) => (
              <motion.div variants={cardVariants} key={index} className="p-8 bg-[#E9E6DC]/60 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334] hover:bg-[#17332A] dark:hover:bg-[#21473B] hover:text-[#F3F1EA] hover:shadow-xl hover:shadow-[#17332A]/15 transition-all duration-300 group rounded-lg">
                <div className="mb-8 w-12 h-12 rounded-md bg-[#17332A] dark:bg-[#85D334]/15 text-[#85D334] group-hover:bg-[#85D334] group-hover:text-[#17332A] flex items-center justify-center transition-colors">
                  {value.icon}
                </div>
                <h4 className="text-lg font-bold uppercase tracking-wider text-[#17332A] dark:text-[#F3F1EA] group-hover:text-[#F3F1EA] mb-2">{value.title}</h4>
                <p className="text-sm text-[#17332A]/70 dark:text-[#F3F1EA]/70 group-hover:text-[#F3F1EA]/85 transition-colors leading-relaxed">{value.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
