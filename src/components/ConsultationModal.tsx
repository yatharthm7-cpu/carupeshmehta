import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, User, Mail, Phone, Briefcase, CheckCircle2, Send } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface BookingForm {
  name: string;
  service: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  website: string; // Anti-bot honeypot
}

const initialForm: BookingForm = {
  name: '',
  service: '',
  email: '',
  phone: '',
  date: '',
  time: '',
  website: '',
};

export default function ConsultationModal({ isOpen, onClose }: ConsultationModalProps) {
  const { language, t } = useLanguage();
  const [form, setForm] = useState<BookingForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const serviceOptions = [
    t('taxationTitle'),
    t('corpAdvisoryTitle'),
    t('appellateTitle'),
    t('auditingTitle'),
    t('businessSetupTitle'),
    t('strategicTitle'),
    language === 'en' ? 'Other Advisory Inquiry' : 'अन्य सलाहकार पूछताछ',
  ];

  const handleChange = (field: keyof BookingForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          date: form.date,
          time: form.time,
          serviceType: form.service,
          website: form.website,
        }),
      });

      if (response.status === 429) {
        setErrorMsg(
          language === 'en'
            ? 'Too many booking attempts. Please wait a few minutes or reach us via WhatsApp.'
            : 'बहुत अधिक प्रयास किए गए हैं। कृपया कुछ मिनट प्रतीक्षा करें या व्हाट्सएप पर संपर्क करें।'
        );
        return;
      }

      if (response.status === 400) {
        const data = await response.json().catch(() => ({}));
        setErrorMsg(
          (Array.isArray(data.details) && data.details[0]) ||
            (language === 'en' ? 'Please check the form fields and try again.' : 'कृपया फॉर्म विवरण जांचें और पुनः प्रयास करें।')
        );
        return;
      }

      setSubmitted(true);
    } catch {
      // Static hosting without an active API endpoint still completes with WhatsApp/Email handoff
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setErrorMsg('');
    setForm(initialForm);
    onClose();
  };

  const summaryText = `Consultation Booking Request\nName: ${form.name}\nService: ${form.service}\nEmail: ${form.email}\nPhone: ${form.phone}\nPreferred Date: ${form.date}\nPreferred Time: ${form.time}`;
  const mailtoHref = `mailto:admin@carupeshmehta.com?subject=${encodeURIComponent(`Consultation Request: ${form.service}`)}&body=${encodeURIComponent(summaryText)}`;
  const whatsappHref = `https://wa.me/917567898090?text=${encodeURIComponent(summaryText)}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consultation-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleResetAndClose}
            className="absolute inset-0 bg-[#0F231D]/80 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA] border border-[#17332A]/20 dark:border-[#85D334]/35 rounded-xl shadow-2xl p-6 sm:p-8 z-10"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={handleResetAndClose}
              aria-label="Close consultation modal"
              className="absolute top-4 right-4 p-2 rounded-full bg-[#E9E6DC] dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 text-[#17332A] dark:text-[#F3F1EA] hover:border-[#85D334] hover:text-[#17332A] dark:hover:text-[#85D334] transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Header */}
            <div className="mb-6 pr-8">
              <span className="inline-block text-[10px] tracking-[0.25em] uppercase font-bold bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A] px-3 py-1 rounded-full mb-3">
                {language === 'en' ? 'Appointment Desk' : 'परामर्श बुकिंग'}
              </span>
              <h3
                id="consultation-modal-title"
                className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-[#17332A] dark:text-[#F3F1EA]"
              >
                {t('bookConsultation')}
              </h3>
              <p className="text-sm text-[#17332A]/75 dark:text-[#F3F1EA]/75 mt-1">
                {language === 'en'
                  ? 'Fill in your details below and choose a preferred date and time.'
                  : 'नीचे अपना विवरण भरें और पसंदीदा तारीख व समय चुनें।'}
              </p>
            </div>

            {submitted ? (
              <div className="space-y-6">
                <div className="bg-[#17332A] dark:bg-[#0F231D] text-[#F3F1EA] border border-[#85D334]/40 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle2 className="w-6 h-6 text-[#85D334] shrink-0" />
                    <h4 className="text-lg font-bold uppercase tracking-wider">
                      {language === 'en' ? 'Consultation Request Ready' : 'परामर्श अनुरोध तैयार है'}
                    </h4>
                  </div>
                  <div className="space-y-2 text-xs font-mono text-[#F3F1EA]/85">
                    <p><span className="text-[#85D334] uppercase">Name:</span> {form.name}</p>
                    <p><span className="text-[#85D334] uppercase">Service:</span> {form.service}</p>
                    <p><span className="text-[#85D334] uppercase">Email:</span> {form.email}</p>
                    <p><span className="text-[#85D334] uppercase">Phone:</span> {form.phone}</p>
                    <p><span className="text-[#85D334] uppercase">Date & Time:</span> {form.date} at {form.time}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#85D334] hover:bg-[#74BE29] text-[#17332A] text-[10px] tracking-[0.18em] font-black uppercase rounded-sm transition-colors"
                  >
                    <Send size={13} />
                    {language === 'en' ? 'Confirm via WhatsApp' : 'व्हाट्सएप पर भेजें'}
                  </a>
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#17332A] hover:bg-[#21473B] dark:bg-[#0F231D] dark:hover:bg-[#21473B] text-[#F3F1EA] border border-[#17332A] dark:border-[#85D334]/40 text-[10px] tracking-[0.18em] font-bold uppercase rounded-sm transition-colors"
                  >
                    <Mail size={13} />
                    {language === 'en' ? 'Send via Email' : 'ईमेल से भेजें'}
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full py-3 text-[10px] tracking-[0.2em] uppercase font-bold text-[#17332A]/70 dark:text-[#F3F1EA]/70 hover:text-[#17332A] dark:hover:text-[#85D334] transition-colors cursor-pointer"
                >
                  {language === 'en' ? 'Close' : 'बंद करें'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Invisible anti-bot honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="consult-website">Website</label>
                  <input
                    id="consult-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => handleChange('website', e.target.value)}
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-sm bg-[#17332A] text-[#85D334] border border-[#85D334]/40 text-xs font-mono">
                    {errorMsg}
                  </div>
                )}

                {/* Name */}
                <div>
                  <label htmlFor="consult-name" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                    {language === 'en' ? 'Full Name' : 'पूरा नाम'}
                  </label>
                  <div className="relative">
                    <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                    <input
                      id="consult-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder={language === 'en' ? 'Enter your full name' : 'अपना पूरा नाम लिखें'}
                      className="w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border border-[#17332A]/20 dark:border-[#F3F1EA]/20 focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] placeholder:text-[#17332A]/45 dark:placeholder:text-[#F3F1EA]/45 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Service */}
                <div>
                  <label htmlFor="consult-service" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                    {language === 'en' ? 'Select Service' : 'सेवा चुनें'}
                  </label>
                  <div className="relative">
                    <Briefcase size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334] pointer-events-none" />
                    <select
                      id="consult-service"
                      required
                      value={form.service}
                      onChange={(e) => handleChange('service', e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border border-[#17332A]/20 dark:border-[#F3F1EA]/20 focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] focus:outline-none transition-colors"
                    >
                      <option value="">{language === 'en' ? 'Choose a service...' : 'एक सेवा चुनें...'}</option>
                      {serviceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Email & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="consult-email" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                      {language === 'en' ? 'Email Address' : 'ईमेल पता'}
                    </label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                      <input
                        id="consult-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        placeholder="name@example.com"
                        className="w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border border-[#17332A]/20 dark:border-[#F3F1EA]/20 focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] placeholder:text-[#17332A]/45 dark:placeholder:text-[#F3F1EA]/45 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="consult-phone" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                      {language === 'en' ? 'Phone Number' : 'फ़ोन नंबर'}
                    </label>
                    <div className="relative">
                      <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                      <input
                        id="consult-phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border border-[#17332A]/20 dark:border-[#F3F1EA]/20 focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] placeholder:text-[#17332A]/45 dark:placeholder:text-[#F3F1EA]/45 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="consult-date" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                      {language === 'en' ? 'Preferred Date' : 'पसंदीदा तारीख'}
                    </label>
                    <div className="relative">
                      <Calendar size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334] pointer-events-none" />
                      <input
                        id="consult-date"
                        type="date"
                        required
                        value={form.date}
                        onChange={(e) => handleChange('date', e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border border-[#17332A]/20 dark:border-[#F3F1EA]/20 focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="consult-time" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                      {language === 'en' ? 'Preferred Time' : 'पसंदीदा समय'}
                    </label>
                    <div className="relative">
                      <Clock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334] pointer-events-none" />
                      <input
                        id="consult-time"
                        type="time"
                        required
                        value={form.time}
                        onChange={(e) => handleChange('time', e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border border-[#17332A]/20 dark:border-[#F3F1EA]/20 focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 py-4 bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] text-xs tracking-[0.2em] font-black uppercase rounded-sm transition-all duration-300 cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? (language === 'en' ? 'Submitting...' : 'भेजा जा रहा है...')
                    : (language === 'en' ? 'Confirm Consultation' : 'परामर्श की पुष्टि करें')}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
