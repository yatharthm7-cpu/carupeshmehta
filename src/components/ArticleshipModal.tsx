import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  BookOpen,
  Calendar,
  Upload,
  CheckCircle2,
  FileText,
  AlertCircle,
  Send,
} from 'lucide-react';
import { isStrictEmail, isStrictPersonName } from '../../lib/holidays';

interface ArticleshipModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AREA_OPTIONS = [
  'Accounting',
  'GST',
  'Income Tax',
  'Audit',
  'TDS',
  'International Taxation',
  'FEMA',
  'Appellate work - IT and GST',
] as const;

const ACADEMIC_STATUS_OPTIONS = [
  'CA Intermediate (Both Groups Cleared)',
  'CA Intermediate (Group 1 Cleared)',
  'CA Intermediate (Group 2 Cleared)',
  'CA Intermediate (Appearing)',
  'CA Finalist',
  'B.Com / M.Com Student',
  'Graduate (Commerce / Finance)',
  'Other',
] as const;

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

function getTomorrowDateString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function ArticleshipModal({ isOpen, onClose }: ArticleshipModalProps) {
  const minJoiningDate = useMemo(() => getTomorrowDateString(), []);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [academicStatus, setAcademicStatus] = useState('');
  const [areasOfInterest, setAreasOfInterest] = useState<string[]>([]);
  const [otherInterest, setOtherInterest] = useState('');
  const [careerVision15to20, setCareerVision15to20] = useState('');
  const [careerVision5to15, setCareerVision5to15] = useState('');
  const [preferredJoiningDate, setPreferredJoiningDate] = useState('');
  const [resumeFile, setResumeFile] = useState<{
    name: string;
    mimeType: string;
    base64: string;
    sizeKb: number;
  } | null>(null);
  const [website, setWebsite] = useState(''); // Anti-bot honeypot

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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

  const toggleArea = (area: string) => {
    setAreasOfInterest((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area]
    );
    setErrors((prev) => {
      const next = { ...prev };
      delete next.areasOfInterest;
      if (area === 'Other') delete next.otherInterest;
      return next;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setResumeFile(null);
      return;
    }

    const hasValidExt = /\.(pdf|doc|docx)$/i.test(file.name);
    const hasValidMime = ALLOWED_TYPES.includes(file.type) || file.type === '';
    if (!hasValidExt || !hasValidMime) {
      setResumeFile(null);
      setErrors((prev) => ({ ...prev, resume: 'Please upload a PDF, DOC, or DOCX file only.' }));
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setResumeFile(null);
      setErrors((prev) => ({ ...prev, resume: 'Resume file size must be 2 MB or smaller.' }));
      return;
    }

    const inferredMime =
      file.type ||
      (file.name.toLowerCase().endsWith('.pdf')
        ? 'application/pdf'
        : file.name.toLowerCase().endsWith('.doc')
          ? 'application/msword'
          : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : '';
      if (!base64) {
        setErrors((prev) => ({ ...prev, resume: 'Unable to read resume file. Please try again.' }));
        return;
      }
      setResumeFile({
        name: file.name,
        mimeType: inferredMime,
        base64,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      });
      setErrors((prev) => {
        const next = { ...prev };
        delete next.resume;
        return next;
      });
    };
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!isStrictPersonName(fullName)) {
      nextErrors.fullName = 'Please enter a valid full name (letters only, no numbers).';
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      nextErrors.phone = 'Phone number must be exactly 10 digits.';
    }
    if (address.trim().length < 5) {
      nextErrors.address = 'Complete address is required.';
    }
    if (!isStrictEmail(email)) {
      nextErrors.email = 'Please enter a valid email address (e.g., name@gmail.com — no phone numbers).';
    }
    if (collegeName.trim().length < 2 || !/[A-Za-z]/.test(collegeName)) {
      nextErrors.collegeName = 'Please enter a valid College / University name.';
    }
    if (!academicStatus) {
      nextErrors.academicStatus = 'Please select your current academic status.';
    }
    if (areasOfInterest.length === 0) {
      nextErrors.areasOfInterest = 'Please select at least one Area of Interest.';
    }
    if (areasOfInterest.includes('Other') && otherInterest.trim().length < 2) {
      nextErrors.otherInterest = 'Please specify your "Other" area of interest.';
    }
    if (careerVision15to20.trim().length < 10) {
      nextErrors.careerVision15to20 = 'Please provide at least 10 characters.';
    }
    if (careerVision5to15.trim().length < 10) {
      nextErrors.careerVision5to15 = 'Please provide at least 10 characters.';
    }
    if (!preferredJoiningDate) {
      nextErrors.preferredJoiningDate = 'Preferred joining date is required.';
    } else if (preferredJoiningDate < minJoiningDate) {
      nextErrors.preferredJoiningDate = 'Preferred joining date must be a future date.';
    }
    if (!resumeFile) {
      nextErrors.resume = 'Uploading your Resume / CV is compulsory.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (!validate() || !resumeFile) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/articleship', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          email: email.trim(),
          collegeName: collegeName.trim(),
          academicStatus,
          areasOfInterest,
          otherInterest: otherInterest.trim(),
          careerVision5to15: careerVision5to15.trim(),
          careerVision15to20: careerVision15to20.trim(),
          preferredJoiningDate,
          resumeFileName: resumeFile.name,
          resumeMimeType: resumeFile.mimeType,
          resumeBase64: resumeFile.base64,
          website,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 429) {
        setServerError('Too many submission attempts. Please wait a few minutes and try again.');
        return;
      }

      if (!response.ok) {
        setServerError(
          (Array.isArray(data.details) && data.details[0]) ||
            data.error ||
            'Unable to submit application right now. Please try again.'
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setServerError('Network error while submitting. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setFullName('');
    setPhone('');
    setAddress('');
    setEmail('');
    setCollegeName('');
    setAcademicStatus('');
    setAreasOfInterest([]);
    setOtherInterest('');
    setCareerVision15to20('');
    setCareerVision5to15('');
    setPreferredJoiningDate('');
    setResumeFile(null);
    setWebsite('');
    setErrors({});
    setServerError('');
    setSubmitted(false);
    onClose();
  };

  const formattedAreas = areasOfInterest
    .map((area) => (area === 'Other' && otherInterest ? `Other: ${otherInterest}` : area))
    .join(', ');

  const summaryText = [
    'Articleship Application',
    `Full Name: ${fullName}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Address: ${address}`,
    `College / University: ${collegeName}`,
    `Current Academic Status: ${academicStatus}`,
    `Areas of Interest: ${formattedAreas}`,
    `Preferred Joining Date: ${preferredJoiningDate}`,
    `Career Vision (5-15 Years): ${careerVision5to15}`,
    `Vision (15-20 Years): ${careerVision15to20}`,
    `Resume File: ${resumeFile?.name || 'Attached'}`,
  ].join('\n');

  const mailtoHref = `mailto:admin@carupeshmehta.com?subject=${encodeURIComponent(`Articleship Application - ${fullName}`)}&body=${encodeURIComponent(summaryText)}`;
  const whatsappHref = `https://wa.me/917567898090?text=${encodeURIComponent(summaryText)}`;

  const inputBase =
    'w-full bg-[#E9E6DC]/70 dark:bg-[#0F231D] border focus:border-[#85D334] rounded-sm text-sm text-[#17332A] dark:text-[#F3F1EA] placeholder:text-[#17332A]/45 dark:placeholder:text-[#F3F1EA]/45 focus:outline-none transition-colors';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="articleship-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleResetAndClose}
            className="absolute inset-0 bg-[#0F231D]/85 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA] border border-[#17332A]/20 dark:border-[#85D334]/35 rounded-xl shadow-2xl p-6 sm:p-8 z-10"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={handleResetAndClose}
              aria-label="Close application form"
              className="absolute top-4 right-4 p-2 rounded-full bg-[#E9E6DC] dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 text-[#17332A] dark:text-[#F3F1EA] hover:border-[#85D334] dark:hover:text-[#85D334] transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Header */}
            <div className="mb-6 pr-8">
              <span className="inline-block text-[10px] tracking-[0.25em] uppercase font-bold bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A] px-3 py-1 rounded-full mb-3">
                Careers &amp; Opportunities
              </span>
              <h3
                id="articleship-modal-title"
                className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-[#17332A] dark:text-[#F3F1EA]"
              >
                Articleship Application Form
              </h3>
              <p className="text-xs text-[#17332A]/75 dark:text-[#F3F1EA]/75 mt-1">
                All fields marked with <span className="text-red-600 dark:text-[#85D334] font-bold">*</span> are compulsory.
              </p>
            </div>

            {submitted ? (
              <div className="space-y-6">
                <div className="bg-[#17332A] dark:bg-[#0F231D] text-[#F3F1EA] border border-[#85D334]/40 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle2 className="w-6 h-6 text-[#85D334] shrink-0" />
                    <h4 className="text-lg font-bold uppercase tracking-wider">
                      Application Submitted
                    </h4>
                  </div>
                  <div className="space-y-2 text-xs font-mono text-[#F3F1EA]/85">
                    <p><span className="text-[#85D334] uppercase">Name:</span> {fullName}</p>
                    <p><span className="text-[#85D334] uppercase">Phone:</span> {phone}</p>
                    <p><span className="text-[#85D334] uppercase">Email:</span> {email}</p>
                    <p><span className="text-[#85D334] uppercase">College:</span> {collegeName}</p>
                    <p><span className="text-[#85D334] uppercase">Academic Status:</span> {academicStatus}</p>
                    <p><span className="text-[#85D334] uppercase">Areas of Interest:</span> {formattedAreas}</p>
                    <p><span className="text-[#85D334] uppercase">Preferred Joining Date:</span> {preferredJoiningDate}</p>
                    <p><span className="text-[#85D334] uppercase">Resume / CV:</span> {resumeFile?.name}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#17332A] hover:bg-[#21473B] dark:bg-[#0F231D] dark:hover:bg-[#21473B] text-[#F3F1EA] border border-[#17332A] dark:border-[#85D334]/40 text-[10px] tracking-[0.18em] font-bold uppercase rounded-sm transition-colors"
                  >
                    <Mail size={13} />
                    Send Copy via Email
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#85D334] hover:bg-[#74BE29] text-[#17332A] text-[10px] tracking-[0.18em] font-black uppercase rounded-sm transition-colors"
                  >
                    <Send size={13} />
                    Share via WhatsApp
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full py-3 text-[10px] tracking-[0.2em] uppercase font-bold text-[#17332A]/70 dark:text-[#F3F1EA]/70 hover:text-[#17332A] dark:hover:text-[#85D334] transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Invisible anti-bot honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="art-website">Website</label>
                  <input
                    id="art-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {serverError && (
                  <div className="p-3.5 rounded-sm bg-[#17332A] text-[#85D334] border border-[#85D334]/40 text-xs font-mono flex items-center gap-2">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{serverError}</span>
                  </div>
                )}

                {/* Basic Info: Full Name & Phone Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="art-fullname" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                      Full Name <span className="text-red-600 dark:text-[#85D334]">*</span>
                    </label>
                    <div className="relative">
                      <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                      <input
                        id="art-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value.replace(/[0-9]/g, ''));
                          if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
                        }}
                        placeholder="Enter your full name"
                        className={`${inputBase} pl-10 pr-4 py-3 ${errors.fullName ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'}`}
                      />
                    </div>
                    {errors.fullName && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label htmlFor="art-phone" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                      Phone Number (10 Digits) <span className="text-red-600 dark:text-[#85D334]">*</span>
                    </label>
                    <div className="relative">
                      <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                      <input
                        id="art-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        required
                        value={phone}
                        onChange={(e) => {
                          const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setPhone(digitsOnly);
                          if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                        }}
                        placeholder="10-digit mobile number"
                        className={`${inputBase} pl-10 pr-4 py-3 ${errors.phone ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'}`}
                      />
                    </div>
                    {errors.phone && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.phone}</p>}
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="art-email" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                    Email Address <span className="text-red-600 dark:text-[#85D334]">*</span>
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                    <input
                      id="art-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value.replace(/\s/g, ''));
                        if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                      }}
                      placeholder="yourname@gmail.com"
                      className={`${inputBase} pl-10 pr-4 py-3 ${errors.email ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'}`}
                    />
                  </div>
                  {errors.email && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.email}</p>}
                </div>

                {/* Address */}
                <div>
                  <label htmlFor="art-address" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                    Address <span className="text-red-600 dark:text-[#85D334]">*</span>
                  </label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-3.5 top-3.5 text-[#17332A]/50 dark:text-[#85D334]" />
                    <textarea
                      id="art-address"
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (errors.address) setErrors((p) => ({ ...p, address: '' }));
                      }}
                      placeholder="Enter your residential address with city & PIN code"
                      className={`${inputBase} pl-10 pr-4 py-3 resize-none ${errors.address ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'}`}
                    />
                  </div>
                  {errors.address && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.address}</p>}
                </div>

                {/* 1. College / University Name & 2. Current Academic Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="art-college" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                      College / University Name <span className="text-red-600 dark:text-[#85D334]">*</span>
                    </label>
                    <div className="relative">
                      <GraduationCap size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334]" />
                      <input
                        id="art-college"
                        type="text"
                        required
                        value={collegeName}
                        onChange={(e) => {
                          setCollegeName(e.target.value);
                          if (errors.collegeName) setErrors((p) => ({ ...p, collegeName: '' }));
                        }}
                        placeholder="e.g. Gujarat University"
                        className={`${inputBase} pl-10 pr-4 py-3 ${errors.collegeName ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'}`}
                      />
                    </div>
                    {errors.collegeName && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.collegeName}</p>}
                  </div>

                  <div>
                    <label htmlFor="art-status" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                      Current Academic Status <span className="text-red-600 dark:text-[#85D334]">*</span>
                    </label>
                    <div className="relative">
                      <BookOpen size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334] pointer-events-none" />
                      <select
                        id="art-status"
                        required
                        value={academicStatus}
                        onChange={(e) => {
                          setAcademicStatus(e.target.value);
                          if (errors.academicStatus) setErrors((p) => ({ ...p, academicStatus: '' }));
                        }}
                        className={`${inputBase} pl-10 pr-4 py-3 ${errors.academicStatus ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'}`}
                      >
                        <option value="">Select academic status...</option>
                        {ACADEMIC_STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.academicStatus && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.academicStatus}</p>}
                  </div>
                </div>

                {/* 3. Areas of Interests (Checkboxes matching uploaded spec) */}
                <div className="p-4 rounded-lg bg-[#E9E6DC]/55 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15">
                  <span className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/90 dark:text-[#85D334] mb-3">
                    Areas of Interests <span className="text-red-600 dark:text-[#85D334]">*</span>
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {AREA_OPTIONS.map((area) => {
                      const checked = areasOfInterest.includes(area);
                      return (
                        <label
                          key={area}
                          className={`flex items-center gap-2.5 p-2.5 rounded-sm border cursor-pointer transition-colors text-sm ${
                            checked
                              ? 'bg-[#17332A] text-[#F3F1EA] border-[#17332A] dark:bg-[#21473B] dark:border-[#85D334]'
                              : 'bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA] border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArea(area)}
                            className="w-4 h-4 accent-[#85D334] rounded cursor-pointer"
                          />
                          <span>{area}</span>
                        </label>
                      );
                    })}

                    {/* Other checkbox + text input */}
                    <div
                      className={`sm:col-span-2 flex flex-col sm:flex-row sm:items-center gap-2.5 p-2.5 rounded-sm border transition-colors ${
                        areasOfInterest.includes('Other')
                          ? 'bg-[#17332A] text-[#F3F1EA] border-[#17332A] dark:bg-[#21473B] dark:border-[#85D334]'
                          : 'bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA] border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334]'
                      }`}
                    >
                      <label className="flex items-center gap-2.5 cursor-pointer text-sm shrink-0">
                        <input
                          type="checkbox"
                          checked={areasOfInterest.includes('Other')}
                          onChange={() => toggleArea('Other')}
                          className="w-4 h-4 accent-[#85D334] rounded cursor-pointer"
                        />
                        <span>Other:</span>
                      </label>
                      <input
                        type="text"
                        value={otherInterest}
                        onFocus={() => {
                          if (!areasOfInterest.includes('Other')) toggleArea('Other');
                        }}
                        onChange={(e) => {
                          if (!areasOfInterest.includes('Other')) {
                            setAreasOfInterest((prev) => [...prev, 'Other']);
                          }
                          setOtherInterest(e.target.value);
                          if (errors.otherInterest) setErrors((p) => ({ ...p, otherInterest: '' }));
                        }}
                        placeholder="Specify other area of interest..."
                        className="flex-1 bg-transparent border-b border-current/35 focus:border-[#85D334] px-1 py-1 text-sm focus:outline-none placeholder:opacity-55"
                      />
                    </div>
                  </div>
                  {errors.areasOfInterest && (
                    <p className="text-xs text-red-600 dark:text-[#85D334] mt-2 flex items-center gap-1.5">
                      <AlertCircle size={13} /> {errors.areasOfInterest}
                    </p>
                  )}
                  {errors.otherInterest && (
                    <p className="text-xs text-red-600 dark:text-[#85D334] mt-1 flex items-center gap-1.5">
                      <AlertCircle size={13} /> {errors.otherInterest}
                    </p>
                  )}
                </div>

                {/* 4. Where do you see yourself after 15-20 years? */}
                <div>
                  <label htmlFor="art-vision-15-20" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                    Where do you see yourself after 15-20 years? <span className="text-red-600 dark:text-[#85D334]">*</span>
                  </label>
                  <textarea
                    id="art-vision-15-20"
                    rows={3}
                    required
                    value={careerVision15to20}
                    onChange={(e) => {
                      setCareerVision15to20(e.target.value);
                      if (errors.careerVision15to20) setErrors((p) => ({ ...p, careerVision15to20: '' }));
                    }}
                    placeholder="Share your long-term vision (15-20 years)..."
                    className={`${inputBase} px-4 py-3 resize-none ${errors.careerVision15to20 ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'}`}
                  />
                  {errors.careerVision15to20 && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.careerVision15to20}</p>}
                </div>

                {/* 5. Where do you see yourself in the professional career after 5-15 years? */}
                <div>
                  <label htmlFor="art-vision-5-15" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                    Where do you see yourself in the professional career after 5-15 years? <span className="text-red-600 dark:text-[#85D334]">*</span>
                  </label>
                  <textarea
                    id="art-vision-5-15"
                    rows={3}
                    required
                    value={careerVision5to15}
                    onChange={(e) => {
                      setCareerVision5to15(e.target.value);
                      if (errors.careerVision5to15) setErrors((p) => ({ ...p, careerVision5to15: '' }));
                    }}
                    placeholder="Share your mid-term professional career goals (5-15 years)..."
                    className={`${inputBase} px-4 py-3 resize-none ${errors.careerVision5to15 ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'}`}
                  />
                  {errors.careerVision5to15 && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.careerVision5to15}</p>}
                </div>

                {/* 6. Preferred Joining Date (Future dates only) */}
                <div>
                  <label htmlFor="art-joining-date" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                    Preferred Joining Date (Future Date Only) <span className="text-red-600 dark:text-[#85D334]">*</span>
                  </label>
                  <div className="relative">
                    <Calendar size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334] pointer-events-none" />
                    <input
                      id="art-joining-date"
                      type="date"
                      required
                      min={minJoiningDate}
                      value={preferredJoiningDate}
                      onChange={(e) => {
                        setPreferredJoiningDate(e.target.value);
                        if (errors.preferredJoiningDate) setErrors((p) => ({ ...p, preferredJoiningDate: '' }));
                      }}
                      className={`${inputBase} pl-10 pr-4 py-3 ${errors.preferredJoiningDate ? 'border-red-500' : 'border-[#17332A]/20 dark:border-[#F3F1EA]/20'}`}
                    />
                  </div>
                  {errors.preferredJoiningDate && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.preferredJoiningDate}</p>}
                </div>

                {/* 7. Upload Resume / CV (Last Question) */}
                <div>
                  <label htmlFor="art-resume" className="block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/85 dark:text-[#85D334] mb-1.5">
                    Upload Resume / CV (PDF, DOC, DOCX — Max 2 MB) <span className="text-red-600 dark:text-[#85D334]">*</span>
                  </label>
                  <label
                    htmlFor="art-resume"
                    className={`flex flex-col items-center justify-center gap-2 p-5 rounded-lg border-2 border-dashed cursor-pointer transition-colors ${
                      errors.resume
                        ? 'border-red-500 bg-red-500/5'
                        : resumeFile
                          ? 'border-[#85D334] bg-[#85D334]/15 dark:bg-[#0F231D]'
                          : 'border-[#17332A]/25 dark:border-[#F3F1EA]/25 bg-[#E9E6DC]/55 dark:bg-[#0F231D] hover:border-[#85D334]'
                    }`}
                  >
                    {resumeFile ? (
                      <>
                        <FileText className="w-6 h-6 text-[#17332A] dark:text-[#85D334]" />
                        <span className="text-sm font-semibold text-[#17332A] dark:text-[#F3F1EA] text-center break-all">
                          {resumeFile.name} ({resumeFile.sizeKb} KB)
                        </span>
                        <span className="text-[10px] uppercase tracking-widest text-[#17332A]/65 dark:text-[#85D334]">
                          Click to replace file
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-[#17332A]/65 dark:text-[#85D334]" />
                        <span className="text-sm font-medium text-[#17332A] dark:text-[#F3F1EA]">
                          Click to upload your Resume / CV
                        </span>
                        <span className="text-[11px] text-[#17332A]/60 dark:text-[#F3F1EA]/60">
                          PDF, DOC, or DOCX up to 2 MB
                        </span>
                      </>
                    )}
                    <input
                      id="art-resume"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      required
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  {errors.resume && <p className="text-xs text-red-600 dark:text-[#85D334] mt-1">{errors.resume}</p>}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] text-xs tracking-[0.2em] font-black uppercase rounded-sm transition-all duration-300 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Submitting Application...' : 'Submit Articleship Application'}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
