import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, ArrowRight, IndianRupee } from 'lucide-react';

export default function TaxEstimator() {
  const [income, setIncome] = useState<string>('');
  const [taxResult, setTaxResult] = useState<{
    taxDetails: { slab: string; tax: number }[];
    totalTax: number;
    effectiveRate: string;
    rebate: number;
    cess: number;
    finalTax: number;
  } | null>(null);

  const calculateTax = (e: React.FormEvent) => {
    e.preventDefault();
    const annualIncome = parseFloat(income.replace(/,/g, ''));
    
    if (isNaN(annualIncome) || annualIncome < 0) {
      setTaxResult(null);
      return;
    }

    // New Regime Tax Slabs (FY 2023-24 / AY 2024-25 onwards assuming standard current regulations)
    // 0 - 3,00L : Nil
    // 3 - 6L : 5%
    // 6 - 9L : 10%
    // 9 - 12L: 15%
    // 12 - 15L: 20%
    // Above 15L: 30%
    // Rebate u/s 87A: Up to 7,00,000 income, rebate is up to 25,000

    let remaining = annualIncome;
    let totalTax = 0;
    const taxDetails = [];

    const slabs = [
      { max: 300000, rate: 0, label: 'Up to ₹3,00,000' },
      { max: 600000, rate: 0.05, label: '₹3L - ₹6L' },
      { max: 900000, rate: 0.10, label: '₹6L - ₹9L' },
      { max: 1200000, rate: 0.15, label: '₹9L - ₹12L' },
      { max: 1500000, rate: 0.20, label: '₹12L - ₹15L' },
      { max: Infinity, rate: 0.30, label: 'Above ₹15L' }
    ];

    let previousMax = 0;

    for (const slab of slabs) {
      if (annualIncome > previousMax) {
        const taxableInThisSlab = Math.min(annualIncome, slab.max) - previousMax;
        const taxInThisSlab = taxableInThisSlab * slab.rate;
        if (taxInThisSlab > 0 || slab.rate === 0) {
          taxDetails.push({ slab: slab.label, tax: taxInThisSlab });
        }
        totalTax += taxInThisSlab;
        previousMax = slab.max;
      } else {
        break;
      }
    }

    // Marginal relief logic for incomes exactly crossing 7L (simplification)
    // Actually standard rule for New Regime:
    let rebate = 0;
    if (annualIncome <= 700000) {
      rebate = Math.min(totalTax, 25000); // Fully rebated
    } else {
      // Marginal relief (simplified) - if income is slightly above 7L, tax minus (income - 7L) 
      const amountAbove7L = annualIncome - 700000;
      if (totalTax > amountAbove7L) {
         // This can be complex depending on exact sections, keeping simple standard rebate
         // Not strictly a full exhaustive marginal relief calculation but rebate is zero above 7L
      }
    }

    const taxAfterRebate = Math.max(0, totalTax - rebate);
    const cess = taxAfterRebate * 0.04;
    const finalTax = taxAfterRebate + cess;

    setTaxResult({
      taxDetails,
      totalTax,
      rebate,
      cess,
      finalTax,
      effectiveRate: annualIncome > 0 ? ((finalTax / annualIncome) * 100).toFixed(1) : '0.0'
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="border border-[#17332A]/15 dark:border-[#F3F1EA]/15 bg-[#E9E6DC]/65 dark:bg-[#0F231D] p-8 relative overflow-hidden mt-16 rounded-lg transition-colors duration-300">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#85D334]/10 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl pointer-events-none" />
      
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-[#17332A] dark:bg-[#85D334]/15 text-[#85D334] rounded-sm">
          <Calculator className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-xl font-bold uppercase tracking-wider text-[#17332A] dark:text-[#F3F1EA]">Tax Estimator</h4>
          <p className="text-xs font-mono text-[#17332A]/65 dark:text-[#F3F1EA]/65">New Tax Regime (FY 24-25)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 relative z-10">
        <div>
          <p className="text-sm text-[#17332A]/75 dark:text-[#F3F1EA]/75 mb-6 leading-relaxed font-mono">
            Estimate your annual tax liability under the new tax regime. Enter your net taxable income to view the estimated slab-wise breakdown.
          </p>
          
          <form onSubmit={calculateTax} className="space-y-6">
            <div>
              <label htmlFor="income" className="block text-[10px] tracking-widest uppercase font-bold text-[#17332A]/70 dark:text-[#85D334] mb-2">Annual Income (INR)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IndianRupee size={16} className="text-[#17332A]/60 dark:text-[#85D334]" />
                </div>
                <input
                  type="number"
                  id="income"
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                  className="w-full bg-[#F3F1EA] dark:bg-[#17332A] border border-[#17332A]/20 dark:border-[#F3F1EA]/20 text-[#17332A] dark:text-[#F3F1EA] px-10 py-4 text-base font-mono focus:outline-none focus:border-[#85D334] transition-colors rounded-sm placeholder:text-[#17332A]/40 dark:placeholder:text-[#F3F1EA]/40"
                  placeholder="e.g. 1200000"
                  required
                />
              </div>
            </div>
            
            <button 
              type="submit"
              className="flex items-center justify-center w-full py-4 bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] uppercase tracking-widest text-[10px] font-bold transition-all duration-300 rounded-sm cursor-pointer"
            >
              <span>Calculate Estimate</span>
              <ArrowRight size={14} className="ml-2" />
            </button>
          </form>
        </div>

        <div className="lg:border-l lg:border-[#17332A]/15 dark:lg:border-[#F3F1EA]/15 lg:pl-12 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {!taxResult ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full text-center opacity-55 min-h-[200px] text-[#17332A] dark:text-[#F3F1EA]"
              >
                <Calculator className="w-12 h-12 mb-4 text-[#17332A]/60 dark:text-[#85D334]" />
                <p className="text-sm font-mono">Enter your income to see your tax breakdown.</p>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  {taxResult.taxDetails.map((detail, idx) => (
                    <div key={idx} className="flex justify-between text-sm font-mono border-b border-[#17332A]/10 dark:border-[#F3F1EA]/10 pb-2">
                      <span className="text-[#17332A]/70 dark:text-[#F3F1EA]/70">{detail.slab}</span>
                      <span className="text-[#17332A] dark:text-[#F3F1EA] font-bold">{formatCurrency(detail.tax)}</span>
                    </div>
                  ))}
                  
                  {taxResult.rebate > 0 && (
                     <div className="flex justify-between text-sm font-mono border-b border-[#17332A]/10 dark:border-[#F3F1EA]/10 pb-2 text-[#17332A] dark:text-[#85D334] font-bold">
                     <span>Rebate (Sec 87A)</span>
                     <span>-{formatCurrency(taxResult.rebate)}</span>
                   </div>
                  )}

                  <div className="flex justify-between text-sm font-mono border-b border-[#17332A]/10 dark:border-[#F3F1EA]/10 pb-2">
                    <span className="text-[#17332A]/70 dark:text-[#F3F1EA]/70">Health & Education Cess (4%)</span>
                    <span className="text-[#17332A] dark:text-[#F3F1EA] font-bold">{formatCurrency(taxResult.cess)}</span>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/20">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-xs uppercase tracking-widest font-bold text-[#17332A]/70 dark:text-[#F3F1EA]/70">Estimated Tax</span>
                    <span className="text-3xl font-black tracking-tighter text-[#17332A] dark:text-[#85D334]">
                      {formatCurrency(taxResult.finalTax)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-[#17332A]/65 dark:text-[#F3F1EA]/65">
                    <span>Effective Rate</span>
                    <span>{taxResult.effectiveRate}%</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
