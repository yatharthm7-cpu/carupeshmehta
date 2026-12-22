import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, User, Mail, Phone, Briefcase, CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useSiteContent, DEFAULT_CONSULTATION_SERVICES } from '../SiteContentContext';
import {
  CONSULTATION_TIME_SLOTS,
  getTodayDateString,
  validateAppointmentDate,
  isStrictEmail,
  isStrictPersonName,
  formatDateInputDDMMYYYY,
  formatISOToDDMMYYYY,
  parseDateToISO,
} from '../../lib/holidays';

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
  const { content } = useSiteContent();
  const fc = content.forms;
  const isEn = language === 'en';
  const todayStr = useMemo(() => getTodayDateString(), []);

  const [form, setForm] = useState<BookingForm>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [deliveredToSheet, setDeliveredToSheet] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) handleResetAndClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Editable in /admin → Forms. The Hindi page shows translations only while the list is unchanged.
  const servicesUnchanged =
    fc.consultationServices.length === DEFAULT_CONSULTATION_SERVICES.length &&
    fc.consultationServices.every((s, i) => s === DEFAULT_CONSULTATION_SERVICES[i]);
  const serviceOptions =
    isEn || !servicesUnchanged
      ? fc.consultationServices.filter((s) => s.trim() !== '')
      : [t('taxationTitle'), t('appellateTitle'), t('auditingTitle'), t('businessSetupTitle'), 'अन्य सलाहकार पूछताछ'];

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleChange = (field: keyof BookingForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);
  };

  const handleDateChange = (rawValue: string) => {
    const formatted = formatDateInputDDMMYYYY(rawValue);
    setForm((prev) => ({ ...prev, date: formatted }));
    if (formatted.length < 10) {
      clearFieldError('date');
      return;
    }
    const dateError = validateAppointmentDate(formatted);
    if (dateError) {
      setFieldErrors((prev) => ({ ...prev, date: dateError }));
    } else {
      clearFieldError('date');
    }
  };

  const handleNativeDatePick = (isoValue: string) => {
    if (!isoValue) return;
    const dmy = formatISOToDDMMYYYY(isoValue);
    setForm((prev) => ({ ...prev, date: dmy }));
    const dateError = validateAppointmentDate(dmy);
    if (dateError) {
      setFieldErrors((prev) => ({ ...prev, date: dateError }));
    } else {
      clearFieldError('date');
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!isStrictPersonName(form.name)) {
      errors.name =
        language === 'en'
          ? 'Please enter a valid full name (letters only, no numbers).'
          : 'कृपया सही पूरा नाम लिखें (केवल अक्षर, संख्या नहीं)।';
    }
    if (!form.service) {
      errors.service = language === 'en' ? 'Please select a service.' : 'कृपया एक सेवा चुनें।';
    }
    if (!isStrictEmail(form.email)) {
      errors.email =
        language === 'en'
          ? 'Please enter a valid email address (e.g. name@gmail.com — no phone numbers).'
          : 'कृपया मान्य ईमेल पता दर्ज करें (जैसे name@gmail.com)।';
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      errors.phone =
        language === 'en'
          ? 'Phone number must be exactly 10 digits.'
          : 'फ़ोन नंबर ठीक 10 अंकों का होना चाहिए।';
    }
    if (!form.date) {
      errors.date = language === 'en' ? 'Please select a preferred date.' : 'कृपया पसंदीदा तारीख चुनें।';
    } else {
      const dateErr = validateAppointmentDate(form.date);
      if (dateErr) errors.date = dateErr;
    }
    if (!form.time) {
      errors.time =
        language === 'en'
          ? 'Please select a time slot between 11:00 AM and 6:00 PM.'
          : 'कृपया सुबह 11:00 से शाम 6:00 के बीच समय चुनें।';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          date: form.date,
          time: form.time,
          serviceType: form.service,
          website: form.website,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 429) {
        setErrorMsg(
          language === 'en'
            ? 'Too many booking attempts. Please wait a few minutes or reach us via WhatsApp.'
            : 'बहुत अधिक प्रयास किए गए हैं। कृपया कुछ मिनट प्रतीक्षा करें या व्हाट्सएप पर संपर्क करें।'
        );
        return;
      }

      if (!response.ok) {
        setErrorMsg(
          (Array.isArray(data.details) && data.details[0]) ||
            data.error ||
            (language === 'en' ? 'Unable to submit booking. Please try again.' : 'बुकिंग सबमिट करने में असमर्थ। कृपया पुनः प्रयास करें।')
        );
        return;
      }

      setDeliveredToSheet(Boolean(data.delivered));
      setSubmitted(true);
    } catch {
      setErrorMsg(
        language === 'en'
          ? 'Network error while submitting. Please check your connection and try again.'
          : 'नेटवर्क त्रुटि। कृपया अपना कनेक्शन जांचें और पुनः प्रयास करें।'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setDeliveredToSheet(false);
    setErrorMsg('');
    setFieldErrors({});
    setForm(initialForm);
    onClose();
  };

  const selectedTimeLabel =
    CONSULTATION_TIME_SLOTS.find((slot) => slot.value === form.time)?.label || form.time;

  const summaryText = `Consultation Booking Request\nName: ${form.name}\nService: ${form.service}\nEmail: ${form.email}\nPhone: ${form.phone}\nPreferred Date: ${form.date}\nPreferred Time: ${selectedTimeLabel}`;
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
                {isEn ? fc.consultationBadge : 'परामर्श बुकिंग'}
              </span>
              <h3
                id="consultation-modal-title"
                className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-[#17332A] dark:text-[#F3F1EA]"
              >
                {isEn ? fc.consultationTitle : t('bookConsultation')}
              </h3>
              <p className="text-sm text-[#17332A]/75 dark:text-[#F3F1EA]/75 mt-1">
                {isEn
                  ? fc.consultationHoursNote
                  : 'सोमवार – शनिवार, सुबह 11:00 से शाम 6:00 बजे तक (रविवार व सार्वजनिक अवकाश पर बंद)।'}
              </p>
            </div>

            {submitted ? (
              <div className="space-y-6">
                <div className="bg-[#17332A] dark:bg-[#0F231D] text-[#F3F1EA] border border-[#85D334]/40 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle2 className="w-6 h-6 text-[#85D334] shrink-0" />
                    <h4 className="text-lg font-bold uppercase tracking-wider">
                      {deliveredToSheet
                        ? (isEn ? fc.consultationSuccessTitle : 'परामर्श सफलतापूर्वक बुक हुआ')
                        : (language === 'en' ? 'Consultation Request Ready' : 'परामर्श अनुरोध तैयार है')}
                    </h4>
                  </div>
                  <div className="space-y-2 text-xs font-mono text-[#F3F1EA]/85">
                    <p><span className="text-[#85D334] uppercase">Name:</span> {form.name}</p>
                    <p><span className="text-[#85D334] uppercase">Service:</span> {form.service}</p>
                    <p><span className="text-[#85D334] uppercase">Email:</span> {form.email}</p>
                    <p><span className="text-[#85D334] uppercase">Phone:</span> {form.phone}</p>
                    <p><span className="text-[#85D334] uppercase">Date & Time:</span> {form.date} at {selectedTimeLabel}</p>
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
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                  <div className="p-3 rounded-sm bg-[#17332A] text-[#85D334] border border-[#85D334]/40 text-xs font-mono flex items-start gap-2">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Name (letters only, blocks digits) */}
                <div>
                  <label htmlFor="consult-name" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                    {language === 'en' ? 'Full Name' : 'पूरा नाम'} *
                  </label>
                  <div className="relative">
                    <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                    <input
                      id="consult-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value.replace(/[0-9]/g, ''))}
                      placeholder={language === 'en' ? 'Enter your full name' : 'अपना पूरा नाम लिखें'}
                      className={`w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border ${fieldErrors.name ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'} focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] placeholder:text-[#17332A]/45 dark:placeholder:text-[#F3F1EA]/45 focus:outline-none transition-colors`}
                    />
                  </div>
                  {fieldErrors.name && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{fieldErrors.name}</p>}
                </div>

                {/* Service */}
                <div>
                  <label htmlFor="consult-service" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                    {language === 'en' ? 'Select Service' : 'सेवा चुनें'} *
                  </label>
                  <div className="relative">
                    <Briefcase size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334] pointer-events-none" />
                    <select
                      id="consult-service"
                      required
                      value={form.service}
                      onChange={(e) => handleChange('service', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border ${fieldErrors.service ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'} focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] focus:outline-none transition-colors`}
                    >
                      <option value="">{language === 'en' ? 'Choose a service...' : 'एक सेवा चुनें...'}</option>
                      {serviceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                  {fieldErrors.service && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{fieldErrors.service}</p>}
                </div>

                {/* Email & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="consult-email" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                      {language === 'en' ? 'Email Address' : 'ईमेल पता'} *
                    </label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                      <input
                        id="consult-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => handleChange('email', e.target.value.replace(/\s/g, ''))}
                        placeholder="name@gmail.com"
                        className={`w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border ${fieldErrors.email ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'} focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] placeholder:text-[#17332A]/45 dark:placeholder:text-[#F3F1EA]/45 focus:outline-none transition-colors`}
                      />
                    </div>
                    {fieldErrors.email && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{fieldErrors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="consult-phone" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                      {language === 'en' ? 'Phone (10 Digits)' : 'फ़ोन (10 अंक)'} *
                    </label>
                    <div className="relative">
                      <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                      <input
                        id="consult-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        required
                        value={form.phone}
                        onChange={(e) => handleChange('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="9876543210"
                        className={`w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border ${fieldErrors.phone ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'} focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] placeholder:text-[#17332A]/45 dark:placeholder:text-[#F3F1EA]/45 focus:outline-none transition-colors`}
                      />
                    </div>
                    {fieldErrors.phone && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{fieldErrors.phone}</p>}
                  </div>
                </div>

                {/* Date (Mon-Sat, No Sundays / Public Holidays) & Time (11 AM - 6 PM) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="consult-date" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                      {language === 'en' ? 'Preferred Date (DD/MM/YYYY)' : 'पसंदीदा तारीख (DD/MM/YYYY)'} *
                    </label>
                    <div className="relative">
                      <Calendar size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334] pointer-events-none" />
                      <input
                        id="consult-date"
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        required
                        placeholder="DD/MM/YYYY"
                        value={form.date}
                        onChange={(e) => handleDateChange(e.target.value)}
                        className={`w-full pl-10 pr-10 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border ${fieldErrors.date ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'} focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] placeholder:text-[#17332A]/45 dark:placeholder:text-[#F3F1EA]/45 focus:outline-none transition-colors`}
                      />
                      <label
                        title="Open calendar"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#17332A]/65 dark:text-[#85D334] hover:text-[#17332A] cursor-pointer"
                      >
                        <Calendar size={15} />
                        <input
                          type="date"
                          min={todayStr}
                          value={parseDateToISO(form.date) || ''}
                          onChange={(e) => handleNativeDatePick(e.target.value)}
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                          aria-label="Pick preferred date from calendar"
                        />
                      </label>
                    </div>
                    {fieldErrors.date && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{fieldErrors.date}</p>}
                  </div>

                  <div>
                    <label htmlFor="consult-time" className="block text-[10px] tracking-[0.2em] font-bold uppercase text-[#17332A]/80 dark:text-[#85D334] mb-1.5">
                      {language === 'en' ? 'Time (11 AM – 6 PM)' : 'समय (सुबह 11 – शाम 6)'} *
                    </label>
                    <div className="relative">
                      <Clock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334] pointer-events-none" />
                      <select
                        id="consult-time"
                        required
                        value={form.time}
                        onChange={(e) => handleChange('time', e.target.value)}
                        className={`w-full pl-10 pr-4 py-3 bg-[#E9E6DC]/70 dark:bg-[#0F231D] border ${fieldErrors.time ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'} focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] focus:outline-none transition-colors`}
                      >
                        <option value="">{language === 'en' ? 'Select time slot...' : 'समय चुनें...'}</option>
                        {CONSULTATION_TIME_SLOTS.map((slot) => (
                          <option key={slot.value} value={slot.value}>
                            {slot.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {fieldErrors.time && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{fieldErrors.time}</p>}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting || Boolean(fieldErrors.date)}
                  className="w-full mt-2 py-4 bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] text-xs tracking-[0.2em] font-black uppercase rounded-sm transition-all duration-300 cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? (language === 'en' ? 'Submitting...' : 'भेजा जा रहा है...')
                    : (isEn ? fc.consultationSubmitLabel : 'परामर्श की पुष्टि करें')}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
