import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'hi';

export interface TranslationDictionary {
  // Navigation
  home: string;
  about: string;
  services: string;
  articleship: string;
  faq: string;
  contact: string;
  bookConsultation: string;
  languageSelect: string;

  // Hero
  acceptingClients: string;
  heroHeadline: string;
  heroSubheadline: string;
  scheduleConsultation: string;
  exploreServices: string;
  professional: string;
  experienceYears: string;
  clientSatisfaction: string;

  // About
  aboutHeading: string;
  aboutTitle: string;
  aboutText1: string;
  aboutText2: string;
  clientsServedCount: string;
  clientsServedLabel: string;
  yearsOfExperienceLabel: string;
  valueIntegrity: string;
  valuePrecision: string;
  valueCommitment: string;
  valueAccountability: string;

  // Services
  servicesHeading: string;
  servicesTitle: string;
  servicesSub: string;
  learnMore: string;
  taxationTitle: string;
  taxationDesc: string;
  corpAdvisoryTitle: string;
  corpAdvisoryDesc: string;
  appellateTitle: string;
  appellateDesc: string;
  auditingTitle: string;
  auditingDesc: string;
  businessSetupTitle: string;
  businessSetupDesc: string;
  strategicTitle: string;
  strategicDesc: string;

  // Contact
  getInTouch: string;
  contactHeadline: string;
  contactSub: string;
  contactNameLabel: string;
  contactEmailLabel: string;
  contactPhoneLabel: string;
  contactServiceLabel: string;
  contactMessageLabel: string;
  contactSubmitBtn: string;
  contactOfficeTitle: string;
  contactOfficeLoc: string;
  contactEmailTitle: string;
  contactPhoneTitle: string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    home: 'Home',
    about: 'About',
    services: 'Services',
    articleship: 'Articleship',
    faq: 'FAQ',
    contact: 'Contact',
    bookConsultation: 'Book Consultation',
    languageSelect: 'Language',

    // Hero
    acceptingClients: 'Practicing Chartered Accountants • Est. 1999',
    heroHeadline: 'Financial & Tax Guidance You Can Trust.',
    heroSubheadline: 'Accounting, taxation, auditing, and advisory services structured for businesses and individuals.',
    scheduleConsultation: 'Schedule a Consultation',
    exploreServices: 'Explore Services',
    professional: 'Professional',
    experienceYears: 'Of Experience',
    clientSatisfaction: 'Client Satisfaction',

    // About
    aboutHeading: 'Our Profile',
    aboutTitle: 'A Legacy of Trust & Financial Excellence',
    aboutText1: 'Based in Ahmedabad, Gujarat, CA Rupesh Mehta brings over 28 years of specialized experience in taxation, corporate advisory, and strategic business advisory.',
    aboutText2: 'As the founder of Rupesh Mehta & Associates, practicing since 1999, his firm goes beyond conventional accounting to serve as a robust statutory and strategic partner. They provide expert guidance in direct and indirect taxation, audit, and complex assessment representation before key tax authorities.',
    clientsServedCount: '3200+',
    clientsServedLabel: 'Clients Served Till Date',
    yearsOfExperienceLabel: 'Years of Experience',
    valueIntegrity: 'Integrity',
    valuePrecision: 'Precision',
    valueCommitment: 'Commitment',
    valueAccountability: 'Accountability',

    // Services
    servicesHeading: 'Our Expertise',
    servicesTitle: 'Comprehensive Financial Services',
    servicesSub: 'Delivering tailored solutions that simplify complex financial challenges and drive sustainable growth.',
    learnMore: 'Learn more',
    taxationTitle: 'Taxation & Compliance',
    taxationDesc: 'Comprehensive tax planning, GST compliance reviews, and proactive statutory compliance tracking.',
    corpAdvisoryTitle: 'Corporate Advisory',
    corpAdvisoryDesc: 'Providing strategic financial guidance, compliance advisory, and growth solutions for corporates.',
    appellateTitle: 'Appellate & GSTAT Work',
    appellateDesc: 'Expert representation before ITAT and Commissioner Appeals, plus handling GSTAT Appeal Work for both Central and State GST across various states.',
    auditingTitle: 'Auditing',
    auditingDesc: 'Rigorous internal audits, specialized information system audits, and corporate risk management.',
    businessSetupTitle: 'Business Set-up',
    businessSetupDesc: 'Initial business structuring, formation of organizations, and project financing solutions.',
    strategicTitle: 'Strategic Business Advisory',
    strategicDesc: 'Business development planning, capital structuring, and strategic business advisory tailored for growing enterprises.',

    // Contact
    getInTouch: 'Get in touch',
    contactHeadline: 'Let\'s Discuss Your Financial Future',
    contactSub: 'Reach out for tailored corporate advice, statutory auditing queries, or personal tax filings.',
    contactNameLabel: 'Your Name',
    contactEmailLabel: 'Email Address',
    contactPhoneLabel: 'Phone Number',
    contactServiceLabel: 'Interest Area',
    contactMessageLabel: 'Brief Inquiry Description',
    contactSubmitBtn: 'Initiate Direct Channel',
    contactOfficeTitle: 'Our Headquarters',
    contactOfficeLoc: 'Ahmedabad, Gujarat, India',
    contactEmailTitle: 'Electronic Mail',
    contactPhoneTitle: 'Direct Consult Line',
  },
  hi: {
    // Navigation
    home: 'होम',
    about: 'परिचय',
    services: 'सेवाएं',
    articleship: 'आर्टिकलशिप',
    faq: 'सवाल-जवाब',
    contact: 'संपर्क',
    bookConsultation: 'परामर्श बुक करें',
    languageSelect: 'भाषा',

    // Hero
    acceptingClients: 'प्रैक्टिसिंग चार्टर्ड अकाउंटेंट्स • स्थापित 1999',
    heroHeadline: 'विश्वसनीय वित्तीय एवं कर मार्गदर्शन।',
    heroSubheadline: 'व्यवसायों और व्यक्तियों के लिए व्यवस्थित लेखांकन, कराधान, ऑडिट और सलाहकार सेवाएं।',
    scheduleConsultation: 'परामर्श का समय लें',
    exploreServices: 'हमारी सेवाएं देखें',
    professional: 'पेशेवर सीए',
    experienceYears: 'वर्षों का अनुभव',
    clientSatisfaction: 'ग्राहक संतुष्टि दर',

    // About
    aboutHeading: 'हमारा प्रोफाइल',
    aboutTitle: 'विश्वास और वित्तीय उत्कृष्टता की एक विरासत',
    aboutText1: 'अहमदाबाद, गुजरात में स्थित, सीए रुपेश मेहता कराधान, कॉर्पोरेट सलाहकार और रणनीतिक व्यावसायिक सलाहकार में 28 से अधिक वर्षों का विशिष्ट अनुभव रखते हैं।',
    aboutText2: '1999 से प्रैक्टिस कर रहे रुपेश मेहता एंड एसोसिएट्स के संस्थापक के रूप में, उनकी फर्म पारंपरिक लेखांकन से आगे बढ़कर एक मजबूत वैधानिक और रणनीतिक भागीदार के रूप में कार्य करती है। वे प्रत्यक्ष और अप्रत्यक्ष कराधान, ऑडिट और कर अधिकारियों के समक्ष प्रतिनिधित्व में विशेषज्ञ मार्गदर्शन प्रदान करते हैं।',
    clientsServedCount: '3200+',
    clientsServedLabel: 'अब तक सेवा प्राप्त ग्राहक',
    yearsOfExperienceLabel: 'वर्षों का अनुभव',
    valueIntegrity: 'ईमानदारी',
    valuePrecision: 'परिशुद्धता (शुद्धता)',
    valueCommitment: 'प्रतिबद्धता',
    valueAccountability: 'जवाबदेही',

    // Services
    servicesHeading: 'हमारी विशेषज्ञता',
    servicesTitle: 'व्यापक वित्तीय सेवाएं',
    servicesSub: 'अनुकूलित समाधान प्रदान करना जो जटिल वित्तीय चुनौतियों को सरल बनाते हैं और सतत विकास प्रदान करते हैं।',
    learnMore: 'और जानें',
    taxationTitle: 'कराधान और अनुपालन',
    taxationDesc: 'व्यापक कर योजना, जीएसटी अनुपालन समीक्षा और सक्रिय वैधानिक अनुपालन ट्रैकिंग।',
    corpAdvisoryTitle: 'कॉर्पोरेट सलाहकार',
    corpAdvisoryDesc: 'कॉर्पोरेट्स के लिए रणनीतिक वित्तीय मार्गदर्शन, अनुपालन सलाहकार और विकास समाधान प्रदान करना।',
    appellateTitle: 'अपीलीय एवं GSTAT कार्य',
    appellateDesc: 'आईटीएटी और कमिश्नर अपील्स के समक्ष विशेषज्ञ प्रतिनिधित्व, तथा विभिन्न राज्यों में सेंट्रल और स्टेट जीएसटी दोनों के लिए GSTAT अपील कार्य।',
    auditingTitle: 'लेखापरीक्षा (ऑडिटिंग)',
    auditingDesc: 'सख्त आंतरिक ऑडिट, विशेष सूचना प्रणाली ऑडिट और ऑडिट जोखिम प्रबंधन।',
    businessSetupTitle: 'व्यापार स्थापना',
    businessSetupDesc: 'प्रारंभिक व्यावसायिक संरचना, संगठनों का गठन और परियोजना वित्तपोषण समाधान।',
    strategicTitle: 'रणनीतिक व्यावसायिक सलाहकार',
    strategicDesc: 'बढ़ते उद्यमों के लिए व्यवसाय विकास योजना, पूंजी संरचना और रणनीतिक व्यावसायिक सलाहकार सेवाएं।',

    // Contact
    getInTouch: 'संपर्क करें',
    contactHeadline: 'आइए आपके वित्तीय भविष्य पर चर्चा करें',
    contactSub: 'अनुकूलित कॉर्पोरेट सलाह, वैधानिक ऑडिट प्रश्नों या व्यक्तिगत कर फाइलिंग के लिए संपर्क करें।',
    contactNameLabel: 'आपका नाम',
    contactEmailLabel: 'ईमेल पता',
    contactPhoneLabel: 'फ़ोन नंबर',
    contactServiceLabel: 'रूचि का क्षेत्र',
    contactMessageLabel: 'संक्षिप्त विवरण',
    contactSubmitBtn: 'सीधा संवाद शुरू करें',
    contactOfficeTitle: 'हमारा मुख्यालय',
    contactOfficeLoc: 'अहमदाबाद, गुजरात, भारत',
    contactEmailTitle: 'इलेक्ट्रॉनिक मेल',
    contactPhoneTitle: 'सीधी परामर्श लाइन',
  }
};

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('language');
      if (stored === 'hi' || stored === 'en') return stored as Language;
    }
    return 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', lang);
    }
  };

  const t = (key: string): string => {
    const dictionary = translations[language];
    return dictionary[key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
