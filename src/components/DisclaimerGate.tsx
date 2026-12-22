import React, { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'rma-disclaimer-accepted';

function hasAccepted(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * ICAI-style entry disclaimer. Covers the whole site until the visitor ticks the
 * box and presses Proceed; acceptance is remembered for the browser session.
 */
export default function DisclaimerGate() {
  const [open, setOpen] = useState(() => !hasAccepted());
  const [agreed, setAgreed] = useState(false);
  const proceedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);

  if (!open) return null;

  const accept = () => {
    if (!agreed) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* storage unavailable: accept for this page view only */
    }
    setOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#17332A]/90 dark:bg-[#0B1A15]/95 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-title"
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA] rounded-md shadow-2xl border border-[#17332A]/10 dark:border-[#85D334]/25 overflow-hidden">
        <div className="flex items-center gap-3 px-6 sm:px-8 pt-6 pb-4 border-b border-[#17332A]/10 dark:border-[#F3F1EA]/10">
          <img src="/ca-india-logo.png" alt="CA India" className="h-10 w-auto object-contain" />
          <div className="flex flex-col border-l-2 border-[#85D334] pl-3">
            <span className="text-xs sm:text-sm font-black tracking-tight uppercase leading-tight">
              Rupesh Mehta &amp; Associates
            </span>
            <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.22em] uppercase text-[#17332A]/65 dark:text-[#85D334] mt-0.5">
              Chartered Accountants
            </span>
          </div>
        </div>

        <div className="px-6 sm:px-8 py-5 overflow-y-auto">
          <h2 id="disclaimer-title" className="text-2xl sm:text-3xl font-black tracking-tight mb-4">
            Disclaimer
          </h2>
          <div className="space-y-4 text-[15px] leading-relaxed text-[#17332A]/85 dark:text-[#F3F1EA]/85">
            <p>
              The Institute of Chartered Accountants of India does not permit advertisement or
              solicitation by Chartered Accountants in any form or manner. By accessing this
              website, carupeshmehta.com, you acknowledge and confirm that you are seeking
              information relating to Rupesh Mehta &amp; Associates on your own accord and that
              there has been no form of solicitation, advertisement or inducement by Rupesh Mehta
              &amp; Associates or its partners, associates or employees.
            </p>
            <p>
              The contents of this website, including the information on our taxation and
              compliance, appellate and GSTAT representation, audit, and business set-up and
              advisory services, are for informational purposes only and should not be
              interpreted as soliciting or advertising. No information provided on this website
              should be used or construed as a substitute for professional advice. Rupesh Mehta
              &amp; Associates shall not be liable for the consequences of any action taken by
              relying on the information provided on this website. It is recommended that readers
              take professional advice before acting on the same.
            </p>
            <p>
              The contents of this website are the intellectual property of Rupesh Mehta &amp;
              Associates.
            </p>
          </div>
        </div>

        <div className="px-6 sm:px-8 py-5 bg-[#E9E6DC] dark:bg-[#0F231D] border-t border-[#17332A]/10 dark:border-[#F3F1EA]/10">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                if (e.target.checked) proceedRef.current?.focus();
              }}
              className="mt-1 h-5 w-5 shrink-0 accent-[#17332A] dark:accent-[#85D334] cursor-pointer"
            />
            <span className="text-sm italic text-[#17332A]/80 dark:text-[#F3F1EA]/80">
              I have read and understood the above and I agree with the terms of usage of this
              website.
            </span>
          </label>
          <button
            ref={proceedRef}
            type="button"
            onClick={accept}
            disabled={!agreed}
            className="mt-4 px-8 py-3 text-xs font-bold tracking-[0.18em] uppercase rounded-sm transition-colors bg-[#17332A] text-[#F3F1EA] hover:bg-[#85D334] hover:text-[#17332A] dark:bg-[#85D334] dark:text-[#17332A] dark:hover:bg-[#74BE29] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#17332A] disabled:hover:text-[#F3F1EA] dark:disabled:hover:bg-[#85D334] dark:disabled:hover:text-[#17332A] cursor-pointer"
          >
            Proceed
          </button>
        </div>
      </div>
    </div>
  );
}
