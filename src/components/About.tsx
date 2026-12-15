import React from 'react';
import { motion } from 'motion/react';
import { Target, Shield, Zap, Award, BookOpen, Scale, Users, Laptop } from 'lucide-react';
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
      title: language === 'en' ? 'ICAI CPE, Taxmann & CAAA Seminars' : 'ICAI CPE, टैक्समैन एवं CAAA सेमिनार',
      description:
        language === 'en'
          ? 'Active participation in Continuing Professional Education (CPE) programs, Taxmann Seminars, CAAA technical sessions, and study circles organized by ICAI and regional branches.'
          : 'ICAI, टैक्समैन सेमिनार (Taxmann Seminars), CAAA तकनीकी सत्रों और क्षेत्रीय शाखाओं द्वारा आयोजित सतत व्यावसायिक शिक्षा (CPE) कार्यक्रमों में नियमित भागीदारी।',
    },
    {
      icon: <Scale className="w-5 h-5" />,
      title: language === 'en' ? 'Statutory & Case-Law Monitoring' : 'वैधानिक एवं निर्णय समीक्षा',
      description:
        language === 'en'
          ? 'Systematic tracking of Income Tax amendments, CBDT & CBIC circulars, GST Council updates, and judicial pronouncements from Tribunals (ITAT / GSTAT) and Courts.'
          : 'आयकर संशोधन, CBDT एवं CBIC परिपत्र, GST काउंसिल अपडेट और ट्रिब्यूनल (ITAT / GSTAT) तथा न्यायालयों के निर्णयों का नियमित अध्ययन।',
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: language === 'en' ? 'In-House Knowledge Sharing' : 'आंतरिक ज्ञान-साझाकरण सत्र',
      description:
        language === 'en'
          ? 'Periodic internal technical discussions and case-study briefings with team members and articleship trainees to maintain uniform compliance standards.'
          : 'समान अनुपालन मानकों को बनाए रखने के लिए टीम के सदस्यों और आर्टिकलशिप प्रशिक्षुओं के साथ नियमित आंतरिक तकनीकी चर्चाएं।',
    },
    {
      icon: <Laptop className="w-5 h-5" />,
      title: language === 'en' ? 'Updated Standards & Digital Tools' : 'अद्यतन मानक एवं डिजिटल उपकरण',
      description:
        language === 'en'
          ? 'Continuous alignment with revised Accounting & Auditing Standards, e-filing utilities, and structured digital documentation workflows.'
          : 'संशोधित लेखांकन एवं ऑडिटिंग मानकों, ई-फाइलिंग उपयोगिताओं और व्यवस्थित डिजिटल दस्तावेज़ीकरण प्रक्रियाओं का निरंतर अद्यतन।',
    },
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
                ? 'Taxation laws, accounting standards, and regulatory procedures evolve continuously. Our practice follows a disciplined knowledge-update framework so every advisory and compliance engagement reflects current law.'
                : 'कर कानून, लेखांकन मानक और नियामक प्रक्रियाएं लगातार बदलती रहती हैं। हमारी फर्म एक अनुशासित ज्ञान-अद्यतन प्रणाली का पालन करती है ताकि प्रत्येक कार्य वर्तमान कानून के अनुरूप रहे।'}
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

          {/* Lifetime Professional Memberships & Publications */}
          <motion.div
            variants={cardVariants}
            className="mt-10 p-8 md:p-10 rounded-xl bg-[#17332A] dark:bg-[#0F231D] text-[#F3F1EA] border border-[#85D334]/30"
          >
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
              <div className="lg:max-w-md">
                <span className="inline-block text-[10px] tracking-[0.25em] font-bold uppercase text-[#17332A] bg-[#85D334] px-3 py-1 rounded-sm mb-4">
                  {language === 'en' ? 'Lifetime Memberships' : 'आजीवन सदस्यता'}
                </span>
                <h4 className="text-2xl font-black uppercase tracking-tight text-[#F3F1EA] mb-3">
                  {language === 'en' ? 'Professional Associations & Journals' : 'व्यावसायिक संघ एवं पत्रिकाएं'}
                </h4>
                <p className="text-sm text-[#F3F1EA]/80 leading-relaxed">
                  {language === 'en'
                    ? 'We are proud lifetime members of leading professional bodies and continuously update ourselves through professional journals, tax magazines, and daily technical updates from these associations.'
                    : 'हम प्रमुख व्यावसायिक संस्थाओं के आजीवन सदस्य हैं और इन संघों द्वारा प्रकाशित विभिन्न पत्रिकाओं, जर्नल्स और दैनिक तकनीकी अपडेट्स के माध्यम से निरंतर अद्यतन रहते हैं।'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                {[
                  {
                    abbr: 'CITC',
                    name: 'The Chamber of Income Tax Consultants Society',
                  },
                  {
                    abbr: 'BCAS',
                    name: "Bombay Chartered Accountants' Society",
                  },
                  {
                    abbr: 'AIFTP',
                    name: 'All India Federation of Tax Practitioners',
                  },
                  {
                    abbr: 'CAAA',
                    name: 'Chartered Accountants Association, Ahmedabad',
                  },
                ].map((assoc) => (
                  <div
                    key={assoc.abbr}
                    className="p-4 rounded-lg bg-[#0F231D] dark:bg-[#17332A] border border-[#F3F1EA]/15 flex items-start gap-3"
                  >
                    <span className="text-[10px] font-black tracking-wider uppercase bg-[#85D334]/20 text-[#85D334] px-2 py-1 rounded shrink-0 mt-0.5">
                      {assoc.abbr}
                    </span>
                    <span className="text-sm text-[#F3F1EA]/90 leading-snug font-medium">
                      {assoc.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
}
