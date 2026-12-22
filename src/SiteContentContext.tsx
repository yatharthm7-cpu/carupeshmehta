import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface EditableValueCard {
  title: string;
  description: string;
}

export interface EditableKnowledgeCard {
  title: string;
  description: string;
}

export interface EditableServiceCard {
  title: string;
  description: string;
  category: string;
  details: string[];
  note: string;
}

export interface EditableFaqItem {
  question: string;
  answer: string;
}

export interface SiteContent {
  brand: {
    firmName: string;
    subtitle: string;
    bookConsultationLabel: string;
  };
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    designation: string;
    designationLabel: string;
    experienceValue: string;
    experienceUnit: string;
    experienceLabel: string;
    sinceYear: string;
    sinceLabel: string;
  };
  about: {
    heading: string;
    title: string;
    bio1: string;
    bio2: string;
    clientsCount: string;
    clientsLabel: string;
    yearsCount: string;
    yearsLabel: string;
    values: EditableValueCard[];
    knowledgeBadge: string;
    knowledgeHeading: string;
    knowledgeIntro: string;
    knowledgePillars: EditableKnowledgeCard[];
    industriesBadge: string;
    industriesHeading: string;
    industriesIntro: string;
    industries: string[];
  };
  services: {
    heading: string;
    title: string;
    subtitle: string;
    learnMoreLabel: string;
    icaiNote: string;
    items: EditableServiceCard[];
  };
  articleship: {
    badge: string;
    heading: string;
    title: string;
    lead: string;
    description: string;
    points: string[];
    cardTitle: string;
    cardDescription: string;
    buttonLabel: string;
  };
  faq: {
    heading: string;
    title: string;
    intro: string;
    items: EditableFaqItem[];
  };
  contact: {
    heading: string;
    subtitle: string;
    addressLines: string[];
    directLine: string;
    whatsappDisplay: string;
    whatsappNumber: string;
    email: string;
    workingHours: string;
    closedNote: string;
  };
  footer: {
    managementHeading: string;
    managementServices: string[];
    statutoryHeading: string;
    statutoryServices: string[];
    description: string;
    disclaimer: string;
    copyrightName: string;
  };
  forms: {
    consultationBadge: string;
    consultationTitle: string;
    consultationHoursNote: string;
    consultationServices: string[];
    consultationSubmitLabel: string;
    consultationSuccessTitle: string;
    articleshipBadge: string;
    articleshipTitle: string;
    articleshipIntro: string;
    articleshipAreas: string[];
    articleshipVisionLongLabel: string;
    articleshipVisionMidLabel: string;
    articleshipSubmitLabel: string;
    articleshipSuccessTitle: string;
  };
}

/** Built-in consultation service list (English); the Hindi page translates these when unchanged. */
export const DEFAULT_CONSULTATION_SERVICES = [
  'Taxation & Compliance',
  'Appellate & GSTAT Work',
  'Auditing',
  'Business Set-up & Advisory',
  'Other Advisory Inquiry',
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    firmName: 'Rupesh Mehta & Associates',
    subtitle: 'Chartered Accountants',
    bookConsultationLabel: 'Book Consultation',
  },
  hero: {
    badge: 'Practicing Chartered Accountants • Est. 1999',
    headline: 'Financial & Tax Guidance You Can Trust.',
    subheadline: 'Accounting, taxation, auditing, and advisory services structured for businesses and individuals.',
    primaryCta: 'Schedule a Consultation',
    secondaryCta: 'Explore Services',
    designation: 'FCA',
    designationLabel: 'Fellow Chartered Accountant',
    experienceValue: '28',
    experienceUnit: '+ YRS',
    experienceLabel: 'Of Experience',
    sinceYear: '1999',
    sinceLabel: 'Practicing Since',
  },
  about: {
    heading: 'Our Profile',
    title: 'A Legacy of Trust & Financial Excellence',
    bio1: 'Based in Ahmedabad, Gujarat, CA Rupesh Mehta brings over 28 years of specialized experience in taxation, auditing, appellate representation, and business set-up advisory.',
    bio2: 'As the founder of Rupesh Mehta & Associates, practicing since 1999, his firm goes beyond conventional accounting to serve as a robust statutory and strategic partner. They provide expert guidance in direct and indirect taxation, audit, and complex assessment representation before key tax authorities.',
    clientsCount: '3200',
    clientsLabel: 'Clients Served Till Date',
    yearsCount: '28',
    yearsLabel: 'Years of Experience',
    values: [
      {
        title: 'Integrity',
        description: 'We adhere to ICAI ethical standards and professional independence in all engagements.',
      },
      {
        title: 'Precision',
        description: 'Methodical attention to detail in financial reporting, taxation, and statutory compliance.',
      },
      {
        title: 'Commitment',
        description: 'Timely professional guidance aligned with evolving tax laws and regulatory frameworks.',
      },
      {
        title: 'Accountability',
        description: 'Dedicated to delivering reliable accounting, audit, and compliance support to our clients.',
      },
    ],
    knowledgeBadge: 'Continuous Professional Development',
    knowledgeHeading: 'How We Update Our Knowledge & Skills',
    knowledgeIntro:
      'Taxation laws, accounting standards, and regulatory procedures evolve continuously. We are lifetime members of The Chamber of Income Tax Consultants Society (CITC), Bombay Chartered Accountants’ Society (BCAS), All India Federation of Tax Practitioners (AIFTP), and Chartered Accountants Association, Ahmedabad (CAAA).',
    knowledgePillars: [
      {
        title: 'Seminars & Taxmann Resources',
        description:
          'We regularly attend professional seminars and follow trusted Taxmann resources for the latest updates on laws, amendments, and case developments. This ongoing learning helps us bring up-to-date knowledge and practical skills to every engagement, so you can count on advice that reflects current rules and practice.',
      },
      {
        title: 'Publications & Daily Bulletins',
        description:
          'Regular updates through professional journals, tax magazines, daily association bulletins, and systematic tracking of CBDT, CBIC, ITAT & GSTAT rulings.',
      },
      {
        title: 'Specialised Compliance Software',
        description:
          'We use specialised software for regulatory and statutory compliance and filings, so your returns and submissions are accurate and on time.',
      },
      {
        title: 'AI-Based Notice Tracking',
        description:
          'Our AI-based tools also fetch notices and communications from government departments automatically. This means we catch them early and reply on time, even if you were never aware a notice had arrived. You stay protected from avoidable non-compliance, and nothing slips through the cracks.',
      },
    ],
    industriesBadge: 'Sector Experience',
    industriesHeading: 'Industries We Have Served',
    industriesIntro:
      'Over 28+ years of practice, we have handled taxation, auditing, appellate, and compliance engagements across diverse industry sectors.',
    industries: [
      'Agricultural Sector',
      'Ceramic Industries',
      'Chemicals & Dyes',
      'E-Commerce',
      'Electronic Goods',
      'Financial Institutions',
      'FMCG & Consumer Products',
      'Food Processing',
      'Healthcare',
      'Heavy Capital Goods Industry',
      'Hotels & Hospitality',
      'Jewellers, Gems & Jewellery',
      'Logistics & Supply Chain',
      'Manufacturing',
      'Media, Entertainment & Broadcasting',
      'Non-Profit Organizations',
      'Pharmaceuticals & Life Sciences',
      'Plastics & Polymers',
      'Power Generation',
      'Real Estate',
      'Retail',
      'Service Sector',
      'Steel & Metals',
      'Technology & IT Services',
      'Textile',
      'Trading',
      'Travel & Tourism',
    ],
  },
  services: {
    heading: 'Our Expertise',
    title: 'Comprehensive Financial Services',
    subtitle: 'Delivering tailored solutions that simplify complex financial challenges and drive sustainable growth.',
    learnMoreLabel: 'Learn more',
    icaiNote:
      'Per the ICAI 13th Edition Code of Ethics (2026), statutory audit and attestation services are offered strictly on a pull-model basis upon client request; non-exclusive management and advisory information is presented for general informational purposes only.',
    items: [
      {
        title: 'Taxation & Compliance',
        description: 'Comprehensive tax planning, GST compliance reviews, and proactive statutory compliance tracking.',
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
        title: 'Appellate & GSTAT Work',
        description:
          'Expert representation before ITAT and Commissioner Appeals, plus handling GSTAT Appeal Work for both Central and State GST across various states.',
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
        title: 'Auditing',
        description: 'Rigorous internal audits, specialized information system audits, and corporate risk management.',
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
        title: 'Business Set-up & Advisory',
        description:
          'Initial business structuring, formation of organizations, business development planning, and project financing solutions.',
        category: 'Formation & Advisory',
        details: [
          'Formation of organizations (Private Limited, LLP, Partnership, Proprietorship)',
          'End-to-end business set-up, statutory registrations, and initial compliance setup',
          'Business Development Planning and project financing advisory',
          'Structuring guidance and management consulting tailored to operational efficiency',
        ],
        note: 'Structured setup and advisory support for new ventures and growing businesses.',
      },
    ],
  },
  articleship: {
    badge: 'Careers & Opportunities',
    heading: 'Advance Your Career',
    title: 'Articleship & Internships',
    lead: 'Build your practical financial and regulatory foundation within a Chartered Accountancy practice spanning 28+ years.',
    description:
      "We welcome passionate individuals who are eager to absorb complex legal, auditing, tax, and consulting frameworks. Under custom and focused mentorship from our professionals, you'll acquire practical mastery across various domains of corporate finance.",
    points: [
      'Practical exposure to Direct and Indirect Taxation (Income Tax & GST)',
      'Hands-on training in Statutory Audits, Tax Audits, and Internal Audits',
      'Opportunities to attend and observe Appellate representation activities',
      'Comprehensive professional development and interactive learning environment',
    ],
    cardTitle: 'Apply for Articleship',
    cardDescription:
      'Take the first step toward becoming a stellar Chartered Accountant. Submit your details through our secure application portal.',
    buttonLabel: 'Launch Application Form',
  },
  faq: {
    heading: 'Common Questions',
    title: 'Frequently Asked Questions',
    intro:
      'Find answers to the most common questions about our taxation, auditing, and financial advisory services. If you need further clarification, please reach out to us.',
    items: [
      {
        question: 'What are the common tax filing deadlines?',
        answer:
          'For individuals, the standard filing deadline is typically July 31st of the assessment year. For businesses requiring an audit, the deadline is generally October 31st. We recommend submitting your documents at least a month in advance to avoid last-minute rush.',
      },
      {
        question: 'How does the advisory process work?',
        answer:
          'Our advisory process begins with an initial consultation to understand your financial landscape and goals. We then analyze your current standing, develop a strategic financial plan, and hold regular review sessions to ensure alignment with changing regulations and your evolving objectives.',
      },
      {
        question: 'What documents do I need to prepare for my tax return?',
        answer:
          'You should prepare your Form 16, bank statements, investment proofs for deductions under Section 80C to 80U, rental income details, capital gains statements, and any other income sources. Our advisory team provides a tailored document checklist during onboarding to guide you.',
      },
      {
        question: 'Do you offer virtual consultations?',
        answer:
          'Yes, we offer fully remote consultations via video conferencing. Our secure digital ecosystem allows you to securely share documents, sign forms, and discuss your financial strategy from anywhere in the world and at your convenience.',
      },
      {
        question: 'What sets your firm apart from other financial advisors?',
        answer:
          "With a rich legacy of trust and financial excellence, we combine deep expertise in taxation and auditing with a highly personalized approach. We don't just process numbers; we act as strategic partners focused on long-term wealth creation and risk mitigation.",
      },
    ],
  },
  contact: {
    heading: 'Get in touch',
    subtitle: 'Reach out for tailored corporate advice, statutory auditing queries, or personal tax filings.',
    addressLines: [
      'Rupesh Mehta & Associates',
      'B-1005/1006, Solitaire Corporate Park',
      'Near YMCA Club, Beside Divya Bhaskar',
      'S.G. Highway, Ahmedabad - 380015',
    ],
    directLine: '+91 79 40038090',
    whatsappDisplay: '+91 075678 98090',
    whatsappNumber: '917567898090',
    email: 'admin@carupeshmehta.com',
    workingHours: 'Mon - Sat: 10:00 AM - 6:00 PM',
    closedNote: 'Closed on Sundays',
  },
  footer: {
    managementHeading: 'Services Required By The Management',
    managementServices: [
      'Formation of Organization and Business Set-up',
      'Project financing',
      'Accounting services',
      'Internal Audit',
      'GST Compliance Review',
      'Business Development Planning',
      'Consulting / advising / guidance',
    ],
    statutoryHeading: 'Services Required Under Statutory Obligations',
    statutoryServices: [
      'Audit',
      'Income tax including international taxation and TDS',
      'GST related services',
      'Handling Scrutiny Assessments, Surveys & Search Proceedings',
      'Handling Appellate Proceedings up to Tribunal (ITAT & GSTAT)',
      'Handling GSTAT Appeal Work for Central and State GST Both in various States',
    ],
    description:
      'Providing professional accounting, taxation, auditing, and business set-up services with a focus on statutory compliance, integrity, and methodical guidance.',
    disclaimer:
      'Disclaimer: In accordance with the ICAI Website Guidelines and the 13th Edition of the ICAI Code of Ethics (2026), this website operates on a pull-model basis for providing factual information upon user request. Exclusive Chartered Accountancy services (including statutory audit and attestation) remain strictly pull-only and are not solicited or advertised.',
    copyrightName: 'CA Rupesh Mehta & Associates',
  },
  forms: {
    consultationBadge: 'Appointment Desk',
    consultationTitle: 'Book Consultation',
    consultationHoursNote: 'Mon – Sat, 11:00 AM to 6:00 PM (Closed on Sundays & Public Holidays).',
    consultationServices: DEFAULT_CONSULTATION_SERVICES,
    consultationSubmitLabel: 'Confirm Consultation',
    consultationSuccessTitle: 'Consultation Booked Successfully',
    articleshipBadge: 'Careers & Opportunities',
    articleshipTitle: 'Articleship Application Form',
    articleshipIntro: 'Fields marked with * are compulsory.',
    articleshipAreas: [
      'Accounting',
      'GST',
      'Income Tax',
      'Audit',
      'TDS',
      'International Taxation',
      'FEMA',
      'Appellate work - IT and GST',
    ],
    articleshipVisionLongLabel: 'Where do you see yourself after 15-20 years?',
    articleshipVisionMidLabel: 'Where do you see yourself in the professional career after 5-15 years?',
    articleshipSubmitLabel: 'Submit Articleship Application',
    articleshipSuccessTitle: 'Application Submitted',
  },
};

/** Drops blank entries from a list; falls back to the default when nothing is left. */
function cleanList(list: unknown, fallback: string[]): string[] {
  if (!Array.isArray(list)) return fallback;
  const cleaned = list.filter((item): item is string => typeof item === 'string' && item.trim() !== '');
  return cleaned.length ? cleaned : fallback;
}

function mergeContent(base: SiteContent, override: Partial<SiteContent> | null | undefined): SiteContent {
  if (!override || typeof override !== 'object') return base;
  return {
    brand: { ...base.brand, ...(override.brand || {}) },
    hero: { ...base.hero, ...(override.hero || {}) },
    about: {
      ...base.about,
      ...(override.about || {}),
      values: Array.isArray(override.about?.values) ? override.about.values : base.about.values,
      knowledgePillars: Array.isArray(override.about?.knowledgePillars)
        ? override.about.knowledgePillars
        : base.about.knowledgePillars,
      industries: Array.isArray(override.about?.industries)
        ? override.about.industries
        : base.about.industries,
    },
    services: {
      ...base.services,
      ...(override.services || {}),
      items: Array.isArray(override.services?.items) ? override.services.items : base.services.items,
    },
    articleship: {
      ...base.articleship,
      ...(override.articleship || {}),
      points: Array.isArray(override.articleship?.points)
        ? override.articleship.points
        : base.articleship.points,
    },
    faq: {
      ...base.faq,
      ...(override.faq || {}),
      items: Array.isArray(override.faq?.items) ? override.faq.items : base.faq.items,
    },
    contact: {
      ...base.contact,
      ...(override.contact || {}),
      addressLines: Array.isArray(override.contact?.addressLines)
        ? override.contact.addressLines
        : base.contact.addressLines,
    },
    footer: {
      ...base.footer,
      ...(override.footer || {}),
      managementServices: Array.isArray(override.footer?.managementServices)
        ? override.footer.managementServices
        : base.footer.managementServices,
      statutoryServices: Array.isArray(override.footer?.statutoryServices)
        ? override.footer.statutoryServices
        : base.footer.statutoryServices,
    },
    forms: {
      ...base.forms,
      ...(override.forms || {}),
      consultationServices: cleanList(override.forms?.consultationServices, base.forms.consultationServices),
      articleshipAreas: cleanList(override.forms?.articleshipAreas, base.forms.articleshipAreas),
    },
  };
}

interface SiteContentContextProps {
  content: SiteContent;
  isLoading: boolean;
  updateContentState: (next: SiteContent) => void;
  refreshContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextProps | undefined>(undefined);

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [isLoading, setIsLoading] = useState(true);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.content) {
          setContent(mergeContent(DEFAULT_SITE_CONTENT, data.content));
        }
      }
    } catch {
      // Fallback cleanly to built-in default content
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const updateContentState = useCallback((next: SiteContent) => {
    setContent(mergeContent(DEFAULT_SITE_CONTENT, next));
  }, []);

  return (
    <SiteContentContext.Provider value={{ content, isLoading, updateContentState, refreshContent }}>
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used within a SiteContentProvider');
  }
  return ctx;
}
