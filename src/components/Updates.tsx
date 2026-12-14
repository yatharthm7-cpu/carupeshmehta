import React from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Globe, Calendar } from 'lucide-react';

export default function Updates() {
  // Official direct government & professional portals
  const primarySources = [
    {
      name: 'Income Tax Department (Latest News)',
      url: 'https://www.incometax.gov.in/iec/foportal/latest-news',
      frequency: 'Daily Updates',
      desc: 'Official direct circulars, notifications, and press releases published by the CBDT.'
    },
    {
      name: 'CBIC GST Portal',
      url: 'https://cbic-gst.gov.in',
      frequency: 'Daily updates',
      desc: 'Central Board of Indirect Taxes and Customs notifications, circulars and GST rate updates.'
    },
    {
      name: 'Ministry of Corporate Affairs (MCA)',
      url: 'https://www.mca.gov.in',
      frequency: 'As-announced notifications',
      desc: 'Recent corporate law notifications, general circulars, and Companies Act rules/amendments.'
    },
    {
      name: 'ICAI - Accounting & Auditing Standards',
      url: 'https://icai.org/post/accounting-standards-as',
      frequency: 'Regular standard adjustments',
      desc: 'Chartered auditing rules, Standards on Auditing (SAs), and Ind AS notifications from ASB.'
    }
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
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

  return (
    <motion.section 
      id="updates" 
      className="py-24 bg-[#F3F1EA] dark:bg-[#17332A] border-t border-[#17332A]/10 dark:border-[#F3F1EA]/10 relative overflow-hidden transition-colors duration-300"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={containerVariants}
    >
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#85D334]/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        
        {/* Header Section */}
        <div className="mb-16">
          <div className="max-w-2xl">
            <motion.div 
              variants={itemVariants} 
              className="inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase font-bold text-[#F3F1EA] dark:text-[#17332A] bg-[#17332A] dark:bg-[#85D334] px-3.5 py-1.5 mb-4 rounded-full"
            >
              <Calendar size={12} className="text-[#85D334] dark:text-[#17332A] animate-pulse" />
              Primary Government Registries
            </motion.div>
            <motion.h2 variants={itemVariants} className="text-[10px] tracking-[0.3em] font-bold uppercase text-[#17332A]/60 dark:text-[#85D334] mb-2">Primary Resources</motion.h2>
            <motion.h3 variants={itemVariants} className="text-4xl md:text-6xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] leading-[0.9]">
              Official Portals
            </motion.h3>
            <motion.p variants={itemVariants} className="text-[#17332A]/70 dark:text-[#F3F1EA]/75 mt-4 leading-relaxed font-mono text-sm max-w-xl">
              Inspect verified live updates, direct notifications, and statutory compliance orders directly from official Indian government and regulatory source portals.
            </motion.p>
          </div>
        </div>

        {/* Content Area: Grid of Portals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {primarySources.map((src, idx) => (
            <motion.div 
              key={idx}
              variants={itemVariants}
              className="bg-[#E9E6DC]/65 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 p-8 shadow-sm hover:border-[#85D334] hover:shadow-lg hover:shadow-[#17332A]/10 transition-all duration-300 group rounded-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-6">
                  <div className="p-3 bg-[#17332A] dark:bg-[#85D334]/15 text-[#85D334] rounded-sm">
                    <Globe size={24} />
                  </div>
                  <span className="text-[10px] tracking-widest font-mono font-bold text-[#17332A] dark:text-[#85D334] uppercase bg-[#85D334]/25 dark:bg-[#85D334]/15 px-2.5 py-1 rounded">
                    {src.frequency}
                  </span>
                </div>
                <h4 className="text-lg font-bold uppercase tracking-wider text-[#17332A] dark:text-[#F3F1EA] mb-3 group-hover:text-[#17332A] dark:group-hover:text-[#85D334] transition-colors">
                  {src.name}
                </h4>
                <p className="text-sm text-[#17332A]/70 dark:text-[#F3F1EA]/70 font-mono leading-relaxed mb-8">
                  {src.desc}
                </p>
              </div>

              <a 
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-[#17332A]/30 dark:border-[#F3F1EA]/25 text-[#17332A] dark:text-[#F3F1EA] group-hover:bg-[#17332A] group-hover:text-[#85D334] group-hover:border-[#17332A] dark:group-hover:bg-[#85D334] dark:group-hover:text-[#17332A] dark:group-hover:border-[#85D334] font-mono text-[10px] tracking-[0.2em] font-bold uppercase px-6 py-4 transition-all duration-300 rounded-sm"
              >
                <span>Inspect official portal</span>
                <ExternalLink size={12} />
              </a>
            </motion.div>
          ))}
        </div>

      </div>
    </motion.section>
  );
}
