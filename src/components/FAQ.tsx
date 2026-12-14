import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

export default function FAQ() {
  const { language } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqsEn = [
    {
      question: "What are the common tax filing deadlines?",
      answer: "For individuals, the standard filing deadline is typically July 31st of the assessment year. For businesses requiring an audit, the deadline is generally October 31st. We recommend submitting your documents at least a month in advance to avoid last-minute rush."
    },
    {
      question: "How does the advisory process work?",
      answer: "Our advisory process begins with an initial consultation to understand your financial landscape and goals. We then analyze your current standing, develop a strategic financial plan, and hold regular review sessions to ensure alignment with changing regulations and your evolving objectives."
    },
    {
      question: "What documents do I need to prepare for my tax return?",
      answer: "You should prepare your Form 16, bank statements, investment proofs for deductions under Section 80C to 80U, rental income details, capital gains statements, and any other income sources. Our advisory team provides a tailored document checklist during onboarding to guide you."
    },
    {
      question: "Do you offer virtual consultations?",
      answer: "Yes, we offer fully remote consultations via video conferencing. Our secure digital ecosystem allows you to securely share documents, sign forms, and discuss your financial strategy from anywhere in the world and at your convenience."
    },
    {
      question: "What sets your firm apart from other financial advisors?",
      answer: "With a rich legacy of trust and financial excellence, we combine deep expertise in taxation and auditing with a highly personalized approach. We don't just process numbers; we act as strategic partners focused on long-term wealth creation and risk mitigation."
    }
  ];

  const faqsHi = [
    {
      question: "टैक्स रिटर्न दाखिल करने की सामान्य अंतिम तिथि क्या है?",
      answer: "व्यक्तियों के लिए, मानक रिटर्न दाखिल करने की अंतिम तिथि आम तौर पर मूल्यांकन वर्ष की 31 जुलाई होती है। ऑडिट की आवश्यकता वाले व्यवसायों के लिए, अंतिम तिथि आम तौर पर 31 अक्टूबर होती है। हम अंतिम समय की भीड़ से बचने के लिए कम से कम एक महीने पहले आपके दस्तावेज जमा करने की सलाह देते हैं।"
    },
    {
      question: "सलाहकार प्रक्रिया कैसे काम करती है?",
      answer: "हमारी सलाहकार प्रक्रिया आपके वित्तीय परिदृश्य और लक्ष्यों को समझने के लिए शुरुआती परामर्श से शुरू होती है। फिर हम आपकी वर्तमान स्थिति का विश्लेषण करते हैं, एक रणनीतिक वित्तीय योजना विकसित करते हैं, और बदलते नियमों के साथ संरेखण सुनिश्चित करने के लिए नियमित समीक्षा सत्र आयोजित करते हैं।"
    },
    {
      question: "टैक्स रिटर्न दाखिल करने के लिए कौन से दस्तावेज तैयार रखने चाहिए?",
      answer: "आपको अपना फॉर्म 16, बैंक स्टेटमेंट, धारा 80सी से 80यू के तहत कटौती के लिए निवेश प्रमाण, किराये की आय का विवरण, पूंजीगत लाभ विवरण और किसी भी अन्य आय स्रोतों को तैयार रखना चाहिए। हमारी सलाहकार टीम ऑनबोर्डिंग के दौरान आपका मार्गदर्शन करने के लिए एक विस्तृत चेकलिस्ट प्रदान करती है।"
    },
    {
      question: "क्या आप ऑनलाइन या डिजिटल परामर्श की सुविधा उपलब्ध कराते हैं?",
      answer: "हाँ, हम वीडियो कॉन्फ्रेंसिंग के माध्यम से पूरी तरह से दूरस्थ (रिमोट) परामर्श प्रदान करते हैं। हमारा सुरक्षित डिजिटल इकोसिस्टम आपको सुरक्षित रूप से दस्तावेज साझा करने, फ़ॉर्म हस्ताक्षरित करने और कहीं से भी चर्चा करने की अनुमति देता है।"
    },
    {
      question: "आपकी फर्म अन्य वित्तीय सलाहकारों से अलग क्यों है?",
      answer: "विश्वास और वित्तीय उत्कृष्टता की एक समृद्ध विरासत के साथ, हम कराधान और ऑडिटिंग में गहन विशेषज्ञता को व्यक्तिगत मार्गदर्शन दृष्टिकोण के साथ जोड़ते हैं। हम केवल संख्याओं का मिलान नहीं करते, बल्कि रणनीतिक विकास में सहायता करते हैं।"
    }
  ];

  const faqs = language === 'en' ? faqsEn : faqsHi;

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const sectionVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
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
      id="faq" 
      className="py-24 bg-[#F3F1EA] dark:bg-[#17332A] border-t border-[#17332A]/10 dark:border-[#F3F1EA]/10 transition-colors duration-300"
      variants={sectionVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <motion.div variants={itemVariants} className="lg:col-span-5">
            <h2 className="inline-block text-[10px] tracking-[0.3em] font-bold uppercase bg-[#85D334]/25 text-[#17332A] dark:bg-[#85D334]/15 dark:text-[#85D334] px-3 py-1 rounded-sm mb-4">
              {language === 'en' ? 'Common Questions' : 'सामान्य प्रश्न'}
            </h2>
            <h3 className="text-4xl md:text-6xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] leading-[0.9] mb-8">
              {language === 'en' ? 'Frequently Asked Questions' : 'अक्सर पूछे जाने वाले सवाल'}
            </h3>
            <p className="text-sm text-[#17332A]/70 dark:text-[#F3F1EA]/75 leading-relaxed font-mono mb-8">
              {language === 'en' 
                ? 'Find answers to the most common questions about our taxation, auditing, and financial advisory services. If you need further clarification, please reach out to us.' 
                : 'कराधान, लेखापरीक्षा और वित्तीय सलाहकार सेवाओं के बारे में सबसे आम सवालों के जवाब यहाँ पाएँ। यदि आपको और जानकारी चाहिए, तो हमसे संपर्क करें।'}
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="lg:col-span-7">
            <div className="border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15">
              {faqs.map((faq, index) => (
                <div key={index} className="border-b border-[#17332A]/15 dark:border-[#F3F1EA]/15">
                  <button
                    className="w-full py-8 flex items-center justify-between text-left focus:outline-none group cursor-pointer"
                    onClick={() => toggleAccordion(index)}
                  >
                    <span className="text-xl font-bold uppercase tracking-wider pr-8 text-[#17332A] dark:text-[#F3F1EA] group-hover:text-[#17332A]/75 dark:group-hover:text-[#85D334] transition-colors">
                      {faq.question}
                    </span>
                    <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center border border-[#17332A]/20 dark:border-[#85D334]/40 rounded-full text-[#17332A] dark:text-[#85D334] group-hover:bg-[#17332A] dark:group-hover:bg-[#85D334] group-hover:text-[#85D334] dark:group-hover:text-[#17332A] transition-colors duration-300">
                      {openIndex === index ? <Minus size={16} /> : <Plus size={16} />}
                    </span>
                  </button>
                  <AnimatePresence>
                    {openIndex === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.21, 0.47, 0.32, 0.98] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-8 text-sm text-[#17332A]/75 dark:text-[#F3F1EA]/75 leading-relaxed font-mono">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
