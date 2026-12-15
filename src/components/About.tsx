import React from 'react';
import { motion } from 'motion/react';
import {
  Target,
  Shield,
  Zap,
  Award,
  BookOpen,
  Scale,
  Users,
  Laptop,
  FlaskConical,
  ShoppingCart,
  Cpu,
  Landmark,
  Package,
  Utensils,
  HeartPulse,
  Hotel,
  Layers,
  Gem,
  Truck,
  Factory,
  Tv,
  HandHeart,
  Pill,
  Home,
  Sun,
  Store,
  Wrench,
  Monitor,
  ArrowLeftRight,
  Plane,
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function About() {
  const { t, language } = useLanguage();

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

  const knowledgePillars = [
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: language === 'en' ? 'Seminars & CPE Programs' : 'सेमिनार एवं CPE कार्यक्रम',
      description:
        language === 'en'
          ? 'Active participation in ICAI Continuing Professional Education (CPE) programs, Taxmann Seminars, and regional branch study circles.'
          : 'ICAI सतत व्यावसायिक शिक्षा (CPE) कार्यक्रमों, टैक्समैन सेमिनार और क्षेत्रीय शाखा अध्ययन मंडलों में नियमित भागीदारी।',
    },
    {
      icon: <Scale className="w-5 h-5" />,
      title: language === 'en' ? 'Publications & Daily Bulletins' : 'पत्रिकाएं एवं दैनिक बुलेटिन',
      description:
        language === 'en'
          ? 'Regular updates through professional journals, tax magazines, daily association bulletins, and systematic tracking of CBDT, CBIC, ITAT & GSTAT rulings.'
          : 'व्यावसायिक जर्नल्स, कर पत्रिकाओं, संघों के दैनिक तकनीकी अपडेट्स और CBDT, CBIC, ITAT व GSTAT निर्णयों का नियमित अध्ययन।',
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: language === 'en' ? 'Team Technical Briefings' : 'टीम तकनीकी चर्चाएं',
      description:
        language === 'en'
          ? 'Periodic internal technical discussions and case-study briefings with team members and articleship trainees to maintain uniform compliance standards.'
          : 'समान अनुपालन मानकों को बनाए रखने के लिए टीम के सदस्यों और आर्टिकलशिप प्रशिक्षुओं के साथ नियमित आंतरिक तकनीकी चर्चाएं।',
    },
    {
      icon: <Laptop className="w-5 h-5" />,
      title: language === 'en' ? 'Standards & Compliance Systems' : 'मानक एवं अनुपालन प्रणालियां',
      description:
        language === 'en'
          ? 'Continuous alignment with revised Accounting & Auditing Standards, e-filing utilities, and structured digital documentation workflows.'
          : 'संशोधित लेखांकन एवं ऑडिटिंग मानकों, ई-फाइलिंग उपयोगिताओं और व्यवस्थित डिजिटल दस्तावेज़ीकरण प्रक्रियाओं का निरंतर अद्यतन।',
    },
  ];

  const industriesServed = [
    { name: 'Chemicals & Dyes', icon: <FlaskConical className="w-4 h-4" /> },
    { name: 'E-Commerce', icon: <ShoppingCart className="w-4 h-4" /> },
    { name: 'Electronic Goods', icon: <Cpu className="w-4 h-4" /> },
    { name: 'Financial Institutions', icon: <Landmark className="w-4 h-4" /> },
    { name: 'FMCG & Consumer Products', icon: <Package className="w-4 h-4" /> },
    { name: 'Food Processing', icon: <Utensils className="w-4 h-4" /> },
    { name: 'Healthcare', icon: <HeartPulse className="w-4 h-4" /> },
    { name: 'Hotels & Hospitality', icon: <Hotel className="w-4 h-4" /> },
    { name: 'Industrial Plastics & Polymers', icon: <Layers className="w-4 h-4" /> },
    { name: 'Jewellers, Gems & Jewellery', icon: <Gem className="w-4 h-4" /> },
    { name: 'Logistics & Supply Chain', icon: <Truck className="w-4 h-4" /> },
    { name: 'Manufacturing', icon: <Factory className="w-4 h-4" /> },
    { name: 'Media, Entertainment & Broadcasting', icon: <Tv className="w-4 h-4" /> },
    { name: 'Non-Profit Organizations', icon: <HandHeart className="w-4 h-4" /> },
    { name: 'Pharmaceuticals & Life Sciences', icon: <Pill className="w-4 h-4" /> },
    { name: 'Power Generation', icon: <Zap className="w-4 h-4" /> },
    { name: 'Real Estate', icon: <Home className="w-4 h-4" /> },
    { name: 'Renewable Energy (Solar & Wind)', icon: <Sun className="w-4 h-4" /> },
    { name: 'Retail', icon: <Store className="w-4 h-4" /> },
    { name: 'Steel & Metals', icon: <Wrench className="w-4 h-4" /> },
    { name: 'Technology & IT Services', icon: <Monitor className="w-4 h-4" /> },
    { name: 'Trading', icon: <ArrowLeftRight className="w-4 h-4" /> },
    { name: 'Travel & Tourism', icon: <Plane className="w-4 h-4" /> },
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
      className="pt-36 pb-24 min-h-[75vh] bg-[#F3F1EA] dark:bg-[#17332A] transition-colors duration-300"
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

        {/* Continuous Professional Development / How We Update Our Knowledge */}
        <motion.div
          variants={leftVariants}
          className="mt-24 pt-16 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15"
        >
          <div className="max-w-3xl mb-12">
            <motion.span
              variants={itemVariants}
              className="inline-block text-[10px] tracking-[0.3em] font-bold uppercase bg-[#85D334]/25 text-[#17332A] dark:bg-[#85D334]/15 dark:text-[#85D334] px-3 py-1 rounded-sm mb-4"
            >
              {language === 'en' ? 'Continuous Professional Development' : 'सतत व्यावसायिक विकास'}
            </motion.span>
            <motion.h3
              variants={itemVariants}
              className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] mb-4 leading-[0.95]"
            >
              {language === 'en' ? 'How We Update Our Knowledge & Skills' : 'हम अपने ज्ञान और कौशल को कैसे अद्यतन रखते हैं'}
            </motion.h3>
            <motion.p
              variants={itemVariants}
              className="text-sm md:text-base text-[#17332A]/75 dark:text-[#F3F1EA]/75 leading-relaxed"
            >
              {language === 'en'
                ? 'Taxation laws, accounting standards, and regulatory procedures evolve continuously. We are lifetime members of The Chamber of Income Tax Consultants Society (CITC), Bombay Chartered Accountants’ Society (BCAS), All India Federation of Tax Practitioners (AIFTP), and Chartered Accountants Association, Ahmedabad (CAAA).'
                : 'कर कानून, लेखांकन मानक और नियामक प्रक्रियाएं लगातार बदलती रहती हैं। हम The Chamber of Income Tax Consultants Society (CITC), Bombay Chartered Accountants’ Society (BCAS), All India Federation of Tax Practitioners (AIFTP), और Chartered Accountants Association, Ahmedabad (CAAA) के आजीवन सदस्य हैं।'}
            </motion.p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {knowledgePillars.map((pillar, idx) => (
              <motion.div
                key={idx}
                variants={cardVariants}
                className="p-7 rounded-lg bg-[#E9E6DC]/60 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334] transition-all duration-300 flex flex-col"
              >
                <div className="w-10 h-10 rounded-md bg-[#17332A] dark:bg-[#85D334]/15 text-[#85D334] flex items-center justify-center mb-5 shrink-0">
                  {pillar.icon}
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-[#17332A] dark:text-[#F3F1EA] mb-2.5">
                  {pillar.title}
                </h4>
                <p className="text-sm text-[#17332A]/75 dark:text-[#F3F1EA]/75 leading-relaxed">
                  {pillar.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Industries We Have Served (Alphabetical A-Z) */}
        <motion.div
          variants={leftVariants}
          className="mt-24 pt-16 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15"
        >
          <div className="max-w-3xl mb-12">
            <motion.span
              variants={itemVariants}
              className="inline-block text-[10px] tracking-[0.3em] font-bold uppercase bg-[#85D334]/25 text-[#17332A] dark:bg-[#85D334]/15 dark:text-[#85D334] px-3 py-1 rounded-sm mb-4"
            >
              {language === 'en' ? 'Sector Experience' : 'क्षेत्रीय अनुभव'}
            </motion.span>
            <motion.h3
              variants={itemVariants}
              className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] mb-4 leading-[0.95]"
            >
              {language === 'en' ? 'Industries We Have Served' : 'जिन उद्योगों को हमने सेवा दी है'}
            </motion.h3>
            <motion.p
              variants={itemVariants}
              className="text-sm md:text-base text-[#17332A]/75 dark:text-[#F3F1EA]/75 leading-relaxed"
            >
              {language === 'en'
                ? 'Over 28+ years of practice, we have handled taxation, auditing, appellate, and compliance engagements across diverse industry sectors.'
                : '28+ वर्षों के अनुभव में, हमने विभिन्न उद्योग क्षेत्रों में कराधान, ऑडिटिंग, अपीलीय और अनुपालन कार्य संभाले हैं।'}
            </motion.p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {industriesServed.map((industry) => (
              <motion.div
                key={industry.name}
                variants={cardVariants}
                className="flex items-center gap-3.5 px-5 py-4 rounded-lg bg-[#E9E6DC]/60 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334] transition-colors duration-200"
              >
                <div className="w-8 h-8 rounded-md bg-[#17332A] dark:bg-[#85D334]/15 text-[#85D334] flex items-center justify-center shrink-0">
                  {industry.icon}
                </div>
                <span className="text-sm font-semibold text-[#17332A] dark:text-[#F3F1EA]">
                  {industry.name}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
