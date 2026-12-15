import React from 'react';
import { motion } from 'motion/react';
import {
  Target,
  Shield,
  Zap,
  Award,
  BookOpen,
  Scale,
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
  Store,
  Wrench,
  Monitor,
  ArrowLeftRight,
  Plane,
  Briefcase,
  BellRing,
  Shirt,
  Sprout,
  Boxes,
  Cog,
  Building2,
} from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useSiteContent } from '../SiteContentContext';

function getIndustryIcon(name: string): React.ReactNode {
  const key = name.toLowerCase();
  if (key.includes('agricultur')) return <Sprout className="w-4 h-4" />;
  if (key.includes('ceramic')) return <Boxes className="w-4 h-4" />;
  if (key.includes('chemical')) return <FlaskConical className="w-4 h-4" />;
  if (key.includes('e-commerce') || key.includes('ecommerce')) return <ShoppingCart className="w-4 h-4" />;
  if (key.includes('electronic')) return <Cpu className="w-4 h-4" />;
  if (key.includes('financial') || key.includes('bank')) return <Landmark className="w-4 h-4" />;
  if (key.includes('fmcg') || key.includes('consumer')) return <Package className="w-4 h-4" />;
  if (key.includes('food')) return <Utensils className="w-4 h-4" />;
  if (key.includes('health')) return <HeartPulse className="w-4 h-4" />;
  if (key.includes('heavy') || key.includes('capital goods')) return <Cog className="w-4 h-4" />;
  if (key.includes('hotel') || key.includes('hospitality')) return <Hotel className="w-4 h-4" />;
  if (key.includes('jewel') || key.includes('gem')) return <Gem className="w-4 h-4" />;
  if (key.includes('logistic') || key.includes('supply')) return <Truck className="w-4 h-4" />;
  if (key.includes('manufactur')) return <Factory className="w-4 h-4" />;
  if (key.includes('media') || key.includes('broadcast')) return <Tv className="w-4 h-4" />;
  if (key.includes('non-profit') || key.includes('ngo')) return <HandHeart className="w-4 h-4" />;
  if (key.includes('pharma') || key.includes('life science')) return <Pill className="w-4 h-4" />;
  if (key.includes('plastic') || key.includes('polymer')) return <Layers className="w-4 h-4" />;
  if (key.includes('power') || key.includes('energy')) return <Zap className="w-4 h-4" />;
  if (key.includes('real estate')) return <Home className="w-4 h-4" />;
  if (key.includes('retail')) return <Store className="w-4 h-4" />;
  if (key.includes('service')) return <Briefcase className="w-4 h-4" />;
  if (key.includes('steel') || key.includes('metal')) return <Wrench className="w-4 h-4" />;
  if (key.includes('tech') || key.includes('it ')) return <Monitor className="w-4 h-4" />;
  if (key.includes('textile')) return <Shirt className="w-4 h-4" />;
  if (key.includes('trading')) return <ArrowLeftRight className="w-4 h-4" />;
  if (key.includes('travel') || key.includes('tourism')) return <Plane className="w-4 h-4" />;
  return <Building2 className="w-4 h-4" />;
}

const VALUE_ICONS = [
  <Shield className="w-6 h-6" />,
  <Target className="w-6 h-6" />,
  <Zap className="w-6 h-6" />,
  <Award className="w-6 h-6" />,
];

const KNOWLEDGE_ICONS = [
  <BookOpen className="w-5 h-5" />,
  <Scale className="w-5 h-5" />,
  <Laptop className="w-5 h-5" />,
  <BellRing className="w-5 h-5" />,
];

export default function About() {
  const { t, language } = useLanguage();
  const { content } = useSiteContent();
  const a = content.about;

  const leftVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const rightVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.3 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95, filter: 'blur(5px)' },
    visible: {
      opacity: 1,
      scale: 1,
      filter: 'blur(0px)',
      transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] },
    },
  };

  return (
    <motion.section
      id="about"
      className="pt-36 pb-24 min-h-[75vh] bg-[#F3F1EA] dark:bg-[#17332A] transition-colors duration-300"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-100px' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="lg:grid lg:grid-cols-2 gap-16 items-center">
          <motion.div variants={leftVariants}>
            <motion.h2
              variants={itemVariants}
              className="inline-block text-[10px] tracking-[0.3em] font-bold uppercase bg-[#85D334]/25 text-[#17332A] dark:bg-[#85D334]/15 dark:text-[#85D334] px-3 py-1 rounded-sm mb-4"
            >
              {language === 'en' ? a.heading : t('aboutHeading')}
            </motion.h2>
            <motion.h3
              variants={itemVariants}
              className="text-4xl md:text-6xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] mb-8 leading-[0.9]"
            >
              {language === 'en' ? a.title : t('aboutTitle')}
            </motion.h3>
            <motion.p
              variants={itemVariants}
              className="text-xl md:text-2xl leading-snug font-serif italic text-[#17332A]/80 dark:text-[#F3F1EA]/85 mb-6 col-span-2"
            >
              {language === 'en' ? a.bio1 : t('aboutText1')}
            </motion.p>
            <motion.p
              variants={itemVariants}
              className="text-sm text-[#17332A]/70 dark:text-[#F3F1EA]/70 mb-10 leading-relaxed max-w-lg col-span-2"
            >
              {language === 'en' ? a.bio2 : t('aboutText2')}
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-2 gap-12 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15 pt-10 col-span-2"
            >
              <div className="space-y-2">
                <p className="text-5xl font-light tracking-tighter text-[#17332A] dark:text-[#F3F1EA]">
                  {a.clientsCount}
                  <span className="text-xl align-top font-bold text-[#85D334]">+</span>
                </p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#17332A]/65 dark:text-[#F3F1EA]/65">
                  {language === 'en' ? a.clientsLabel : t('clientsServedLabel')}
                </p>
              </div>
              <div className="space-y-2 border-l border-[#17332A]/15 dark:border-[#F3F1EA]/15 pl-12">
                <p className="text-5xl font-light tracking-tighter text-[#17332A] dark:text-[#F3F1EA]">
                  {a.yearsCount}
                  <span className="text-xl align-top font-bold text-[#85D334]">+</span>
                </p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#17332A]/65 dark:text-[#F3F1EA]/65">
                  {language === 'en' ? a.yearsLabel : t('yearsOfExperienceLabel')}
                </p>
              </div>
            </motion.div>
          </motion.div>

          <motion.div variants={rightVariants} className="mt-16 lg:mt-0 grid grid-cols-1 sm:grid-cols-2 gap-8">
            {a.values.map((value, index) => (
              <motion.div
                variants={cardVariants}
                key={index}
                className="p-8 bg-[#E9E6DC]/60 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334] hover:bg-[#17332A] dark:hover:bg-[#21473B] hover:text-[#F3F1EA] hover:shadow-xl hover:shadow-[#17332A]/15 transition-all duration-300 group rounded-lg"
              >
                <div className="mb-8 w-12 h-12 rounded-md bg-[#17332A] dark:bg-[#85D334]/15 text-[#85D334] group-hover:bg-[#85D334] group-hover:text-[#17332A] flex items-center justify-center transition-colors">
                  {VALUE_ICONS[index % VALUE_ICONS.length]}
                </div>
                <h4 className="text-lg font-bold uppercase tracking-wider text-[#17332A] dark:text-[#F3F1EA] group-hover:text-[#F3F1EA] mb-2">
                  {value.title}
                </h4>
                <p className="text-sm text-[#17332A]/70 dark:text-[#F3F1EA]/70 group-hover:text-[#F3F1EA]/85 transition-colors leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Continuous Professional Development / How We Update Our Knowledge */}
        <motion.div variants={leftVariants} className="mt-24 pt-16 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15">
          <div className="max-w-3xl mb-12">
            <motion.span
              variants={itemVariants}
              className="inline-block text-[10px] tracking-[0.3em] font-bold uppercase bg-[#85D334]/25 text-[#17332A] dark:bg-[#85D334]/15 dark:text-[#85D334] px-3 py-1 rounded-sm mb-4"
            >
              {language === 'en' ? a.knowledgeBadge : 'सतत व्यावसायिक विकास'}
            </motion.span>
            <motion.h3
              variants={itemVariants}
              className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] mb-4 leading-[0.95]"
            >
              {language === 'en' ? a.knowledgeHeading : 'हम अपने ज्ञान और कौशल को कैसे अद्यतन रखते हैं'}
            </motion.h3>
            <motion.p
              variants={itemVariants}
              className="text-sm md:text-base text-[#17332A]/75 dark:text-[#F3F1EA]/75 leading-relaxed"
            >
              {a.knowledgeIntro}
            </motion.p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {a.knowledgePillars.map((pillar, idx) => (
              <motion.div
                key={idx}
                variants={cardVariants}
                className="p-7 rounded-lg bg-[#E9E6DC]/60 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334] transition-all duration-300 flex flex-col"
              >
                <div className="w-10 h-10 rounded-md bg-[#17332A] dark:bg-[#85D334]/15 text-[#85D334] flex items-center justify-center mb-5 shrink-0">
                  {KNOWLEDGE_ICONS[idx % KNOWLEDGE_ICONS.length]}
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
        <motion.div variants={leftVariants} className="mt-24 pt-16 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15">
          <div className="max-w-3xl mb-12">
            <motion.span
              variants={itemVariants}
              className="inline-block text-[10px] tracking-[0.3em] font-bold uppercase bg-[#85D334]/25 text-[#17332A] dark:bg-[#85D334]/15 dark:text-[#85D334] px-3 py-1 rounded-sm mb-4"
            >
              {language === 'en' ? a.industriesBadge : 'क्षेत्रीय अनुभव'}
            </motion.span>
            <motion.h3
              variants={itemVariants}
              className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] mb-4 leading-[0.95]"
            >
              {language === 'en' ? a.industriesHeading : 'जिन उद्योगों को हमने सेवा दी है'}
            </motion.h3>
            <motion.p
              variants={itemVariants}
              className="text-sm md:text-base text-[#17332A]/75 dark:text-[#F3F1EA]/75 leading-relaxed"
            >
              {a.industriesIntro}
            </motion.p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {a.industries.map((industry, idx) => (
              <motion.div
                key={`${industry}-${idx}`}
                variants={cardVariants}
                className="flex items-center gap-3.5 px-5 py-4 rounded-lg bg-[#E9E6DC]/60 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334] transition-colors duration-200"
              >
                <div className="w-8 h-8 rounded-md bg-[#17332A] dark:bg-[#85D334]/15 text-[#85D334] flex items-center justify-center shrink-0">
                  {getIndustryIcon(industry)}
                </div>
                <span className="text-sm font-semibold text-[#17332A] dark:text-[#F3F1EA]">
                  {industry}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
