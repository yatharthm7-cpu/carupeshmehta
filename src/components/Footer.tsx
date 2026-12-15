import React from 'react';
import { motion } from 'motion/react';
import { Check, Linkedin } from 'lucide-react';
import { Link } from '../RouterContext';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <motion.footer 
      className="bg-[#17332A] dark:bg-[#0F231D] text-[#F3F1EA] pt-20 pb-12 border-t border-[#85D334]/25"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-20 border-b border-[#F3F1EA]/15 pb-16">
          <div className="md:col-span-5">
            <h3 className="text-xl font-medium text-[#F3F1EA] mb-6">Services Required By The Management</h3>
            <ul className="space-y-4 text-sm text-[#F3F1EA]/80 font-light">
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Formation of Organization and Business Set-up</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Project financing</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Accounting services</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Internal Audit</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>GST Compliance Review</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Business Development Planning</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Consulting / advising / guidance</span>
              </li>
            </ul>
          </div>
          
          <div className="md:col-span-5">
            <h3 className="text-xl font-medium text-[#F3F1EA] mb-6">Services Required Under Statutory Obligations</h3>
            <ul className="space-y-4 text-sm text-[#F3F1EA]/80 font-light">
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Audit</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Income tax including international taxation and TDS</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>GST related services</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Handling Scrutiny Assessments, Surveys &amp; Search Proceedings</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Handling Appellate Proceedings up to Tribunal (ITAT &amp; GSTAT)</span>
              </li>
              <li className="flex items-start">
                <Check className="text-[#85D334] w-5 h-5 mr-3 shrink-0" />
                <span>Handling GSTAT Appeal Work for Central and State GST Both in various States</span>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xl font-medium text-[#F3F1EA] mb-6">Follow Us</h3>
            <div className="flex gap-3">
              <a href="https://in.linkedin.com/in/ca-rupesh-mehta-8608a2137" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="bg-[#F3F1EA] text-[#17332A] p-2 hover:bg-[#85D334] hover:text-[#17332A] transition-colors h-fit inline-block rounded-sm">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="https://wa.me/917567898090" target="_blank" rel="noopener noreferrer" title="WhatsApp: +91 75678 98090" aria-label="WhatsApp" className="bg-[#F3F1EA] text-[#17332A] p-2 hover:bg-[#85D334] hover:text-[#17332A] transition-colors h-fit inline-block rounded-sm">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 mb-14">
          <div className="md:col-span-12 lg:col-span-6">
            <Link to="/" className="flex items-center gap-4 mb-6 w-fit group">
              <img 
                src="/ca-india-logo.png" 
                alt="CA India - Rupesh Mehta & Associates" 
                className="h-14 md:h-16 w-auto object-contain"
              />
            </Link>
            <p className="text-[#F3F1EA]/75 font-serif italic leading-relaxed max-w-lg text-base">
              Providing professional accounting, taxation, auditing, and business set-up services with a focus on statutory compliance, integrity, and methodical guidance.
            </p>
          </div>
          
          <div className="md:col-span-6 lg:col-span-3">
            <h4 className="text-[#85D334] font-bold mb-6 uppercase text-[10px] tracking-[0.2em]">Quick Links</h4>
            <ul className="space-y-4 text-[10px] tracking-[0.2em] uppercase font-bold">
              <li><Link to="/" className="hover:text-[#85D334] transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#85D334] transition-colors">About Firm</Link></li>
              <li><Link to="/services" className="hover:text-[#85D334] transition-colors">Our Services</Link></li>
              <li><Link to="/articleship" className="hover:text-[#85D334] transition-colors">Articleship</Link></li>
              <li><Link to="/faq" className="hover:text-[#85D334] transition-colors">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-[#85D334] transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div className="md:col-span-6 lg:col-span-3">
            <h4 className="text-[#85D334] font-bold mb-6 uppercase text-[10px] tracking-[0.2em]">Services</h4>
            <ul className="space-y-4 text-[10px] tracking-[0.2em] uppercase font-bold">
              <li><Link to="/services" className="hover:text-[#85D334] transition-colors">Taxation &amp; Compliance</Link></li>
              <li><Link to="/services" className="hover:text-[#85D334] transition-colors">Appellate &amp; GSTAT Work</Link></li>
              <li><Link to="/services" className="hover:text-[#85D334] transition-colors">Auditing</Link></li>
              <li><Link to="/services" className="hover:text-[#85D334] transition-colors">Business Set-up &amp; Advisory</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[#F3F1EA]/15 space-y-4">
          <p className="text-[11px] font-mono text-[#F3F1EA]/60 leading-relaxed">
            Disclaimer: In accordance with the ICAI Website Guidelines and the 13th Edition of the ICAI Code of Ethics (2026), this website operates on a pull-model basis for providing factual information upon user request. Exclusive Chartered Accountancy services (including statutory audit and attestation) remain strictly pull-only and are not solicited or advertised.
          </p>
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#F3F1EA]/60">
              &copy; {currentYear} CA Rupesh Mehta &amp; Associates. All rights reserved.
            </p>
            <div className="flex gap-8 text-[10px] tracking-[0.2em] uppercase font-bold text-[#F3F1EA]/60">
              <a href="#" className="hover:text-[#85D334] transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-[#85D334] transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
