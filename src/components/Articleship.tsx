import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Award, GraduationCap, ArrowRight, CheckCircle2 } from 'lucide-react';
import ArticleshipModal from './ArticleshipModal';

export default function Articleship() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const points = [
    "Practical exposure to Direct and Indirect Taxation (Income Tax & GST)",
    "Hands-on training in Statutory Audits, Tax Audits, and Internal Audits",
    "Opportunities to attend and observe Appellate representation activities",
    "Comprehensive professional development and interactive learning environment"
  ];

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
    <section id="articleship" className="py-24 bg-[#E9E6DC]/50 dark:bg-[#0F231D] border-t border-[#17332A]/10 dark:border-[#F3F1EA]/10 relative overflow-hidden transition-colors duration-300">
      {/* Decorative lime accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#85D334]/12 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#85D334]/8 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="lg:grid lg:grid-cols-12 gap-16 items-center">
          
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="lg:col-span-7"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase font-bold text-[#F3F1EA] dark:text-[#17332A] bg-[#17332A] dark:bg-[#85D334] px-3.5 py-1.5 mb-6 rounded-full">
              <GraduationCap size={14} className="text-[#85D334] dark:text-[#17332A] animate-bounce" />
              Careers & Opportunities
            </motion.div>
            
            <motion.h2 variants={itemVariants} className="text-[10px] tracking-[0.3em] font-bold uppercase text-[#17332A]/60 dark:text-[#85D334] mb-4">Advance Your Career</motion.h2>
            
            <motion.h3 variants={itemVariants} className="text-4xl md:text-6xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] mb-8 leading-[0.9]">
              Articleship & Internships
            </motion.h3>
            
            <motion.p variants={itemVariants} className="text-xl md:text-2xl leading-snug font-serif italic text-[#17332A]/85 dark:text-[#F3F1EA]/85 mb-8">
              Build your practical financial and regulatory foundation within a Chartered Accountancy practice spanning 28+ years.
            </motion.p>
            
            <motion.p variants={itemVariants} className="text-sm text-[#17332A]/70 dark:text-[#F3F1EA]/75 mb-8 leading-relaxed max-w-xl">
              We welcome passionate individuals who are eager to absorb complex legal, auditing, tax, and consulting frameworks. Under custom and focused mentorship from our professionals, you'll acquire practical mastery across various domains of corporate finance.
            </motion.p>
            
            <motion.div variants={itemVariants} className="space-y-4 mb-10">
              {points.map((point, index) => (
                <div key={index} className="flex items-start">
                  <CheckCircle2 className="text-[#85D334] bg-[#17332A] dark:bg-transparent rounded-full p-0.5 w-5 h-5 mr-3 shrink-0 mt-0.5" />
                  <span className="text-sm font-sans leading-relaxed text-[#17332A]/75 dark:text-[#F3F1EA]/80">{point}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="lg:col-span-5"
          >
            <div className="bg-[#17332A] dark:bg-[#17332A] border-2 border-[#85D334]/40 shadow-xl shadow-[#17332A]/20 p-8 md:p-12 relative rounded-2xl group overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#85D334]/15 rounded-full translate-x-10 -translate-y-10 group-hover:scale-150 transition-transform duration-700" />
              
              <Award className="w-12 h-12 text-[#85D334] mb-8 animate-pulse" />
              
              <h4 className="text-2xl font-bold uppercase tracking-wider text-[#F3F1EA] mb-4">
                Apply for Articleship
              </h4>
              
              <p className="text-sm text-[#F3F1EA]/75 mb-8 leading-relaxed">
                Take the first step toward becoming a stellar Chartered Accountant. Submit your details through our secure application portal.
              </p>
              
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex justify-center items-center w-full gap-3 bg-[#85D334] hover:bg-[#74BE29] text-[#17332A] px-8 py-5 text-xs tracking-[0.2em] font-black uppercase transition-all duration-300 hover:scale-[1.02] shadow-lg shadow-[#85D334]/20 active:scale-95 rounded-sm cursor-pointer"
              >
                Launch Application Form <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>

        </div>
      </div>

      <ArticleshipModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </section>
  );
}
