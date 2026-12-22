import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useSiteContent } from '../SiteContentContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

export default function Contact() {
  const { t, language } = useLanguage();
  const { content } = useSiteContent();
  const c = content.contact;
  const telHref = `tel:${c.directLine.replace(/[^+\d]/g, '')}`;
  const [formState, setFormState] = useState({ state: 'idle' });
  const [activeTab, setActiveTab] = useState<'message' | 'schedule'>('message');
  const [emailCopied, setEmailCopied] = useState(false);

  // mailto: only works when a mail app is set up (often not on desktop Chrome),
  // so also offer Gmail web compose and copy-to-clipboard.
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(c.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = c.email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2000);
  };

  const messageSchema = z.object({
    name: z.string().min(2, { message: language === 'en' ? 'Name must be at least 2 characters.' : 'नाम कम से कम २ अक्षरों का होना चाहिए।' }),
    email: z.string().email({ message: language === 'en' ? 'Please enter a valid email address.' : 'कृपया एक मान्य ईमेल पता दर्ज करें।' }),
    subject: z.string().min(3, { message: language === 'en' ? 'Subject must be at least 3 characters.' : 'विषय कम से कम ३ अक्षरों का होना चाहिए।' }),
    message: z.string().min(10, { message: language === 'en' ? 'Message must be at least 10 characters.' : 'विवरण कम से कम १० अक्षरों का होना चाहिए।' })
  });
  
  type MessageFormValues = z.infer<typeof messageSchema>;

  const scheduleSchema = z.object({
    name: z.string().min(2, { message: language === 'en' ? 'Name must be at least 2 characters.' : 'नाम कम से कम २ अक्षरों का होना चाहिए।' }),
    email: z.string().email({ message: language === 'en' ? 'Please enter a valid email address.' : 'कृपया एक मान्य ईमेल पता दर्ज करें।' }),
    date: z.string().min(1, { message: language === 'en' ? 'Please select a preferred date.' : 'कृपया पसंदीदा तारीख चुनें।' }),
    time: z.string().min(1, { message: language === 'en' ? 'Please select a preferred time.' : 'कृपया पसंदीदा समय चुनें।' }),
    serviceType: z.string().min(1, { message: language === 'en' ? 'Please select a service interest.' : 'कृपया रुचि का क्षेत्र चुनें।' })
  });

  type ScheduleFormValues = z.infer<typeof scheduleSchema>;

  const {
    register: registerMessage,
    handleSubmit: handleMessageSubmit,
    formState: { errors: messageErrors },
    reset: resetMessage
  } = useForm<MessageFormValues>({
    resolver: zodResolver(messageSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: ''
    }
  });

  const {
    register: registerSchedule,
    handleSubmit: handleScheduleSubmit,
    formState: { errors: scheduleErrors },
    reset: resetSchedule
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      date: '',
      time: '',
      serviceType: ''
    }
  });

  const onMessageSubmit = async (data: MessageFormValues) => {
    setFormState({ state: 'loading' });
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setFormState({ state: 'success' });
        resetMessage();
      } else {
        setFormState({ state: 'idle' });
        alert(language === 'en' ? 'Failed to send message.' : 'संदेश भेजने में विफल।');
      }
    } catch (error) {
      setFormState({ state: 'idle' });
      alert(language === 'en' ? 'An error occurred.' : 'एक त्रुटि हुई।');
    }
  };

  const onScheduleSubmit = async (data: ScheduleFormValues) => {
    setFormState({ state: 'loading' });
    try {
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setFormState({ state: 'schedule-success' });
        resetSchedule();
      } else {
        setFormState({ state: 'idle' });
        alert(language === 'en' ? 'Failed to schedule appointment.' : 'नियुक्ति समय निर्धारित करने में विफल।');
      }
    } catch (error) {
      setFormState({ state: 'idle' });
      alert(language === 'en' ? 'An error occurred.' : 'एक त्रुटि हुई।');
    }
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
      id="contact" 
      className="pt-36 pb-24 min-h-[75vh] bg-[#F3F1EA] dark:bg-[#17332A] transition-colors duration-300"
      variants={sectionVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="lg:grid lg:grid-cols-12 gap-16 items-start border border-[#17332A]/15 dark:border-[#85D334]/25 bg-[#17332A] dark:bg-[#0F231D] mb-8">
          
          <motion.div 
            variants={itemVariants}
            className="lg:col-span-12 bg-[#17332A] dark:bg-[#0F231D] text-[#F3F1EA] p-12 xl:p-16 h-full flex flex-col items-center text-center"
          >
            <h3 className="text-5xl font-black tracking-tighter uppercase text-[#F3F1EA] mb-8">{language === 'en' ? c.heading : t('getInTouch')}</h3>
            <p className="text-lg font-serif italic text-[#F3F1EA]/75 mb-12 max-w-2xl mx-auto">
              {language === 'en' ? c.subtitle : t('contactSub')}
            </p>

            <div className="space-y-10 w-full max-w-2xl mx-auto flex-grow flex flex-col items-center">
              <div className="flex flex-col items-center gap-2 border-b border-[#F3F1EA]/15 pb-6 w-full">
                <h4 className="text-[10px] tracking-widest uppercase text-[#85D334] font-bold mb-2">
                  {language === 'en' ? 'Office Address' : 'कार्यालय का पता'}
                </h4>
                <p className="text-sm text-[#F3F1EA]/85 leading-relaxed font-mono">
                  {c.addressLines.map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < c.addressLines.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </p>
              </div>
              
              <div className="flex flex-col items-center gap-2 border-b border-[#F3F1EA]/15 pb-6 w-full">
                <h4 className="text-[10px] tracking-widest uppercase text-[#85D334] font-bold mb-2">
                  {language === 'en' ? 'Direct Line' : 'सीधी लाइन'}
                </h4>
                <a
                  href={telHref}
                  className="text-sm text-[#F3F1EA]/85 hover:text-[#85D334] underline decoration-[#85D334]/40 underline-offset-4 transition-colors font-mono"
                >
                  {c.directLine}
                </a>
              </div>

              <div className="flex flex-col items-center gap-2 border-b border-[#F3F1EA]/15 pb-6 w-full">
                <h4 className="text-[10px] tracking-widest uppercase text-[#85D334] font-bold mb-2">
                  WhatsApp & Mobile
                </h4>
                <a href={`https://wa.me/${c.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="text-sm text-[#85D334] hover:text-[#F3F1EA] font-mono group transition-colors flex flex-col items-center gap-2">
                  {c.whatsappDisplay}
                  <span className="text-[9px] bg-[#85D334] text-[#17332A] font-black tracking-wider px-3 py-1 rounded-full uppercase transition-all group-hover:bg-[#74BE29]">
                    {language === 'en' ? 'Chat Now' : 'चैट करें'}
                  </span>
                </a>
              </div>

              <div className="flex flex-col items-center gap-2 border-b border-[#F3F1EA]/15 pb-6 w-full">
                <h4 className="text-[10px] tracking-widest uppercase text-[#85D334] font-bold mb-2">
                  {language === 'en' ? 'Digital Inquiry' : 'डिजिटल पूछताछ'}
                </h4>
                <a
                  href={`mailto:${c.email}`}
                  className="text-sm text-[#F3F1EA]/85 hover:text-[#85D334] underline decoration-[#85D334]/40 underline-offset-4 transition-colors font-mono py-1"
                >
                  {c.email}
                </a>
                <div className="flex flex-wrap justify-center gap-2 mt-2">
                  <a
                    href={`mailto:${c.email}`}
                    className="text-[9px] bg-[#85D334] text-[#17332A] font-black tracking-wider px-3 py-1.5 rounded-full uppercase hover:bg-[#74BE29] transition-colors"
                  >
                    {language === 'en' ? 'Mail App' : 'मेल ऐप'}
                  </a>
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(c.email)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[9px] bg-[#85D334] text-[#17332A] font-black tracking-wider px-3 py-1.5 rounded-full uppercase hover:bg-[#74BE29] transition-colors"
                  >
                    Gmail
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="text-[9px] border border-[#85D334] text-[#85D334] font-black tracking-wider px-3 py-1.5 rounded-full uppercase hover:bg-[#85D334] hover:text-[#17332A] transition-colors cursor-pointer"
                  >
                    {emailCopied
                      ? (language === 'en' ? 'Copied' : 'कॉपी हो गया')
                      : (language === 'en' ? 'Copy Email' : 'ईमेल कॉपी करें')}
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-center gap-2 w-full">
                <h4 className="text-[10px] tracking-widest uppercase text-[#85D334] font-bold mb-2">
                  {language === 'en' ? 'Working Hours' : 'कार्य समय'}
                </h4>
                <p className="text-sm text-[#F3F1EA]/85 font-mono">{c.workingHours}</p>
                <p className="text-[10px] tracking-widest mt-1 text-[#F3F1EA]/55 font-mono">
                  {language === 'en' ? c.closedNote : 'रविवार को बंद है'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div 
          variants={itemVariants}
          className="w-full h-[400px] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 bg-[#E9E6DC] dark:bg-[#0F231D] p-2"
        >
          <iframe 
            src="https://maps.google.com/maps?q=Solitaire%20Corporate%20Park,%20Near%20YMCA%20Club,%20S.G.%20Highway,%20Ahmedabad&t=&z=15&ie=UTF8&iwloc=&output=embed" 
            className="w-full h-full grayscale hover:grayscale-0 transition-all duration-500" 
            style={{ border: 0 }} 
            allowFullScreen={false} 
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </motion.div>
      </div>
    </motion.section>
  );
}
