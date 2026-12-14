import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, 
  FileText, 
  Landmark, 
  Receipt, 
  Building2, 
  KeyRound, 
  Activity, 
  FileSpreadsheet, 
  IndianRupee, 
  Search, 
  BookOpen, 
  ExternalLink, 
  Sparkles, 
  LayoutDashboard, 
  Calculator, 
  ArrowUpRight,
  Eye,
  X,
  ShieldCheck,
  Clock,
  CheckSquare,
  AlertTriangle
} from 'lucide-react';
import TaxEstimator from './TaxEstimator';

interface ResourceLink {
  name: string;
  url: string;
  icon: React.ReactNode;
  hint: string;
  summary: string;
  keyRequirements: string[];
  estimatedTime: string;
}

interface DashboardCard {
  id: string;
  category: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  primaryUrl: string;
  accentBg: string;
  borderColor: string;
  glowColor: string;
  links: ResourceLink[];
}

export default function Resources() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'estimator' | 'downloads'>('dashboard');
  const [selectedLink, setSelectedLink] = useState<ResourceLink | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'INCOME-TAX' | 'GST' | 'MCA'>('ALL');

  const dashboardCards: DashboardCard[] = [
    {
      id: 'income-tax',
      category: 'Direct Taxation',
      title: 'Income Tax Portal',
      icon: <Landmark className="w-8 h-8 text-[#85D334]" />,
      description: 'Manage individual and corporate direct tax assessments, file annual returns, check refund statuses, and associate PAN cards.',
      primaryUrl: 'https://www.incometax.gov.in',
      accentBg: 'bg-[#17332A]',
      borderColor: 'border-[#17332A]/15 hover:border-[#85D334]',
      glowColor: 'bg-[#85D334]/10',
      links: [
        { 
          name: 'Income Tax e-Filing Portal', 
          url: 'https://eportal.incometax.gov.in/iec/foservices/#/login', 
          icon: <KeyRound size={14} />, 
          hint: 'Secure profile authentication',
          summary: 'The main secure gateway to submit electronic files, upload Income Tax Returns (ITR), check active notifications, respond to outstanding demands, or inspect historic filings.',
          keyRequirements: ['PAN / Aadhaar Number', 'Current Password credentials', 'OTP on Aadhaar-linked registered mobile phone'],
          estimatedTime: '5-15 mins'
        },
        { 
          name: 'Track Refund & ITR Process Status', 
          url: 'https://tin.tin.nsdl.com/oltas/refundstatusform.html', 
          icon: <Activity size={14} />, 
          hint: 'Direct verification search',
          summary: 'Securely inspects processing stages of submitted ITR filings. Verifies if refunds are completed, currently pending, or blocked due to mismatched bank credentials.',
          keyRequirements: ['Permanent Account Number (PAN)', 'Relevant Assessment Year (AY)', 'Assessee signature authorization'],
          estimatedTime: '2 mins'
        },
        { 
          name: 'Link Aadhaar card with PAN', 
          url: 'https://eportal.incometax.gov.in/iec/foservices/#/pre-login/bl-link-aadhaar', 
          icon: <FileSpreadsheet size={14} />, 
          hint: 'Mandatory matching process',
          summary: 'Enables taxpayers to bind UIDAI Aadhaar credentials with CBDT PAN profiles. This is a mandatory compliance requirement to prevent PAN inoperability.',
          keyRequirements: ['PAN Card details', 'Aadhaar Card UID', 'Identical full name spelling on both cards'],
          estimatedTime: '5 mins'
        },
        { 
          name: 'e-Pay Tax Online (Challan)', 
          url: 'https://eportal.incometax.gov.in/iec/foservices/#/pre-login/epay-tax', 
          icon: <IndianRupee size={14} />, 
          hint: 'Fast electronic remittance',
          summary: 'The immediate electronic remittance gate to clear Self-Assessment Taxes, Advance Taxes, TDS on properties, and periodic regular assessments with various partnered banks.',
          keyRequirements: ['Active PAN/TAN credentials', 'Netbanking access or Debit/Credit card', 'Registered mobile for authorization'],
          estimatedTime: '5-10 mins'
        },
        { 
          name: 'Verify Taxpayer PAN details', 
          url: 'https://eportal.incometax.gov.in/iec/foservices/#/pre-login/verify-your-pan', 
          icon: <Search size={14} />, 
          hint: 'Instant active credential validation',
          summary: 'Quick utility allowing enterprises to check validation parameters of any PAN in real-time. Confirms current categorization and active state of registration.',
          keyRequirements: ['PAN details of assessee', 'Full Name matching register', 'Date of Birth (DOB) or Incorporation'],
          estimatedTime: '1 min'
        },
      ]
    },
    {
      id: 'gst',
      category: 'Indirect Taxation',
      title: 'GST Common Portal',
      icon: <Receipt className="w-8 h-8 text-[#85D334]" />,
      description: 'Centralized registry for GST returns, monthly payments, e-way bills generation, and fast e-invoice registration compliance.',
      primaryUrl: 'https://www.gst.gov.in',
      accentBg: 'bg-[#17332A]',
      borderColor: 'border-[#17332A]/15 hover:border-[#85D334]',
      glowColor: 'bg-[#85D334]/10',
      links: [
        { 
          name: 'GST Common Portal Login', 
          url: 'https://services.gst.gov.in/services/login', 
          icon: <KeyRound size={14} />, 
          hint: 'Interactive taxpayer account dashboard',
          summary: 'Centralized portal to file monthly / quarterly GSTR-1, GSTR-3B registers, claim valid Input Tax Credits (ITC), monitor electronic ledgers, and satisfy tax compliance.',
          keyRequirements: ['GST Username & Password', 'Authenticated digital signature (DSC) for entities', 'Active OTP access'],
          estimatedTime: '10-20 mins'
        },
        { 
          name: 'E-Way Bill Integration System', 
          url: 'https://ewaybillgst.gov.in', 
          icon: <Sparkles size={14} />, 
          hint: 'B2B cargo movement transit permission',
          summary: 'Mandatory standard documentation to authorize cargo and goods transport crossing federal or inter-state borders whose invoice parameters exceed threshold constraints.',
          keyRequirements: ['GSTIN of Consignor/Consignee', 'HSN commodity codes', 'Cargo vehicle numbers / transporter ID'],
          estimatedTime: '5-10 mins'
        },
        { 
          name: 'Government E-Invoicing Portal', 
          url: 'https://einvoice1.gst.gov.in', 
          icon: <FileText size={14} />, 
          hint: 'Electronic invoice registration key',
          summary: 'Mandatory portal for eligible entities to upload transaction data, acquire unique system-generated Invoice Reference Numbers (IRN), and secure signed QR codes.',
          keyRequirements: ['Corporate API credentials or ERP mapping', 'Original schema invoice XML/JSON', 'Active GSTIN logins'],
          estimatedTime: '5 mins'
        },
        { 
          name: 'Verify GSTIN Taxpayer Search', 
          url: 'https://services.gst.gov.in/services/searchtp', 
          icon: <Search size={14} />, 
          hint: 'Confirm corporate tax registration',
          summary: 'Allows quick inspection of any business registration within India using their GSTIN. Directly fetches public corporate name and active filing logs.',
          keyRequirements: ['Valid GSTIN Number', 'Completing standard CAPTCHA verification'],
          estimatedTime: '1 min'
        },
        { 
          name: 'CBIC Acts & Rule Circulars', 
          url: 'https://cbic-gst.gov.in', 
          icon: <BookOpen size={14} />, 
          hint: 'Latest gazette regulatory database',
          summary: 'Access the direct reference library maintained by Indirect Tax and Customs commissioners. Catalogs official rates, notifications, legal clarifications, and circular schedules.',
          keyRequirements: ['Search parameters (Notification No., Year, Act)'],
          estimatedTime: '2-5 mins'
        },
      ]
    },
    {
      id: 'mca',
      category: 'Corporate Statutory Affairs',
      title: 'Ministry of Corporate Affairs',
      icon: <Building2 className="w-8 h-8 text-[#85D334]" />,
      description: 'Check registered company or LLP active master-data lists, test proposed company names, and complete director filings.',
      primaryUrl: 'https://www.mca.gov.in',
      accentBg: 'bg-[#17332A]',
      borderColor: 'border-[#17332A]/15 hover:border-[#85D334]',
      glowColor: 'bg-[#85D334]/10',
      links: [
        { 
          name: 'Company & LLP Master Data Check', 
          url: 'https://www.mca.gov.in/content/mca/global/en/home.html', 
          icon: <Search size={14} />, 
          hint: 'Universal legal entity master status',
          summary: 'View public records of registered companies and LLPs, including registered address, authorized capital, status of operations, and dynamic list of outstanding charges/debentures.',
          keyRequirements: ['Company Name or Corporate Identity Number (CIN)'],
          estimatedTime: '2 mins'
        },
        { 
          name: 'MCA V3 e-Filing Dashboard login', 
          url: 'https://www.mca.gov.in/mcafoportal/login.html', 
          icon: <KeyRound size={14} />, 
          hint: 'Submit corporate statutory reports',
          summary: 'Access the newly redesigned V3 corporate filing infrastructure. Mandatory to upload digital forms, complete DIR-3 KYC parameters, and record updates of corporate changes.',
          keyRequirements: ['MCA user login credentials', 'Registered digital signature certificate (DSC)', 'Related director identification numbers (DIN)'],
          estimatedTime: '10-30 mins'
        },
        { 
          name: 'Search Company Name Search', 
          url: 'https://www.mca.gov.in/content/mca/global/en/mca/services/company-services/check-company-name.html', 
          icon: <FileSpreadsheet size={14} />, 
          hint: 'Evaluate availability criteria',
          summary: 'Inspect public databases to establish whether a newly conceived company or LLP title is structurally unique and avoids legal trademark infringements.',
          keyRequirements: ['Proposed company prefix name', 'Intended corporate industry specifications / Class'],
          estimatedTime: '3 mins'
        },
        { 
          name: 'Check Director DIN Details', 
          url: 'https://www.mca.gov.in/content/mca/global/en/mca/services/din-services/view-director-details.html', 
          icon: <Activity size={14} />, 
          hint: 'Identify signature authority records',
          summary: 'Allows direct verification of Director Identification Numbers (DIN). Highlights current executive roles, historic resignations, and general active company listings.',
          keyRequirements: ['Director Identification Number (DIN)', 'Valid MCA auth parameters'],
          estimatedTime: '2 mins'
        },
        { 
          name: 'Public Document Inspections', 
          url: 'https://www.mca.gov.in/content/mca/global/en/home.html', 
          icon: <FileText size={14} />, 
          hint: 'Review Balance Sheets and statutory submissions',
          summary: 'The public transparency repository enabling users to pay nominal government fees to directly download annual financial reports, incorporation briefs, and balance sheets of any registered firm.',
          keyRequirements: ['Target Company CIN/LLPIN', 'Payment gateway instruments for nominal fee clearings'],
          estimatedTime: '5 mins'
        },
      ]
    }
  ];

  const filteredCards = dashboardCards
    .map(card => {
      const matchesCategory = 
        filterCategory === 'ALL' || 
        (filterCategory === 'INCOME-TAX' && card.id === 'income-tax') ||
        (filterCategory === 'GST' && card.id === 'gst') ||
        (filterCategory === 'MCA' && card.id === 'mca');

      if (!matchesCategory) return null;

      const matchedLinks = card.links.filter(link => {
        const textToMatch = `${link.name} ${link.hint} ${link.summary} ${link.keyRequirements.join(' ')}`.toLowerCase();
        return textToMatch.includes(searchQuery.toLowerCase());
      });

      const cardTitleMatch = card.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             card.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             card.description.toLowerCase().includes(searchQuery.toLowerCase());

      const finalLinks = searchQuery ? matchedLinks : card.links;

      if (searchQuery && !cardTitleMatch && matchedLinks.length === 0) {
        return null;
      }

      return {
        ...card,
        links: finalLinks
      };
    })
    .filter((card): card is DashboardCard => card !== null);

  const resources = [
    {
      title: 'Tax Organizer 2026',
      description: 'A comprehensive checklist to help you gather all necessary documents for your annual tax return.',
      fileSize: '1.2 MB',
      type: 'PDF',
    },
    {
      title: 'Business Expense Tracker',
      description: 'Standardized template for tracking deductible business expenses throughout the financial year.',
      fileSize: '850 KB',
      type: 'PDF',
    },
    {
      title: 'KYC Document Checklist',
      description: 'Required documentation checklist for new client onboarding and KYC compliance.',
      fileSize: '450 KB',
      type: 'PDF',
    },
    {
      title: 'Estimated Tax Payment Vouchers',
      description: 'Blank vouchers for submitting quarterly estimated tax payments.',
      fileSize: '620 KB',
      type: 'PDF',
    }
  ];

  const sectionVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] } 
    }
  };

  return (
    <motion.section 
      id="resources" 
      className="py-24 bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA] border-t border-[#17332A]/10 dark:border-[#F3F1EA]/10 relative overflow-hidden transition-colors duration-300"
      variants={sectionVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
    >
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#85D334]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#85D334]/8 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        
        {/* Header Block */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-12">
          <motion.div variants={itemVariants} className="max-w-2xl">
            <span className="text-[10px] tracking-[0.3em] font-bold uppercase text-[#F3F1EA] dark:text-[#17332A] bg-[#17332A] dark:bg-[#85D334] px-3 py-1.5 rounded-sm inline-block mb-3">
              Compliance Resource Desk
            </span>
            <h2 className="text-[10px] tracking-[0.3em] font-bold uppercase text-[#17332A]/60 dark:text-[#85D334] mb-2">Centralized Utility Hub</h2>
            <h3 className="text-4xl md:text-6xl font-black tracking-tighter uppercase text-[#17332A] dark:text-[#F3F1EA] leading-[0.9]">
              Resources Center
            </h3>
            <p className="text-[#17332A]/75 dark:text-[#F3F1EA]/75 mt-4 leading-relaxed font-mono text-sm max-w-xl">
              Access the digital dashboard for primary legal and accounting gateways, perform calculations, or procure standard templates.
            </p>
          </motion.div>

          {/* Centered Segmented Navigation Bar */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-wrap gap-2 mt-8 lg:mt-0 bg-[#E9E6DC] dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 p-1 rounded-sm relative"
          >
            {[
              { id: 'dashboard', label: 'Portals Dashboard', icon: <LayoutDashboard size={13} /> },
              { id: 'estimator', label: 'Estimators & Tools', icon: <Calculator size={13} /> },
              { id: 'downloads', label: 'Client Downloads', icon: <Download size={13} /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative inline-flex items-center gap-2 px-5 py-2.5 text-[10px] tracking-wider uppercase font-bold transition-all duration-300 rounded-sm cursor-pointer ${activeTab === tab.id ? 'bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A] font-black shadow-md' : 'text-[#17332A]/70 dark:text-[#F3F1EA]/70 hover:text-[#17332A] dark:hover:text-[#F3F1EA] hover:bg-[#17332A]/5 dark:hover:bg-[#F3F1EA]/5'}`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </motion.div>
        </div>

        {/* Dynamic Display Area */}
        <div className="mt-8">
          <AnimatePresence mode="wait">
            
            {/* TAB 1: CENTRALIZED COMPLIANCE GATEWAY DASHBOARD */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-8"
              >
                {/* Information Callout */}
                <div className="bg-[#85D334]/20 dark:bg-[#0F231D] border border-[#85D334]/50 p-4 rounded-lg flex items-start gap-3.5 max-w-3xl">
                  <Eye className="text-[#17332A] dark:text-[#85D334] w-5 h-5 shrink-0 mt-0.5 animate-pulse" />
                  <p className="text-xs text-[#17332A] dark:text-[#F3F1EA]/90 font-mono leading-relaxed">
                    <strong>Interactive Summary Gate Enabled:</strong> Tap on any portal link below to reveal a safe <strong>Quick View</strong> digest summarizing access parameters, expected timelines, and mandatory legal documentation before leaving this domain.
                  </p>
                </div>

                {/* Search & Category Filter Block */}
                <div className="bg-[#E9E6DC]/70 dark:bg-[#0F231D] p-6 rounded-lg border border-[#17332A]/15 dark:border-[#F3F1EA]/15 space-y-4 max-w-3xl">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#17332A]/50 dark:text-[#85D334] w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search portals, links, tools, timelines, or requirements (e.g., OTP, PAN, GSTR)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#F3F1EA] dark:bg-[#17332A] border border-[#17332A]/20 dark:border-[#F3F1EA]/15 hover:border-[#85D334] focus:border-[#85D334] text-[#17332A] dark:text-[#F3F1EA] pl-11 pr-10 py-3.5 rounded-sm font-mono text-xs focus:outline-none transition-all placeholder:text-[#17332A]/45 dark:placeholder:text-[#F3F1EA]/45"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#17332A]/60 hover:text-[#17332A] dark:text-[#F3F1EA]/60 dark:hover:text-[#85D334] transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  
                  {/* Category Filter Badges */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[9px] font-mono tracking-wider uppercase font-bold text-[#17332A]/60 dark:text-[#F3F1EA]/60 mr-2">Filter by Group:</span>
                    {[
                      { id: 'ALL', label: 'All Gateways' },
                      { id: 'INCOME-TAX', label: 'Income Tax' },
                      { id: 'GST', label: 'GST' },
                      { id: 'MCA', label: 'MCA' }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setFilterCategory(cat.id as any)}
                        className={`px-3.5 py-1.5 text-[9px] font-mono font-bold tracking-wider uppercase border transition-all rounded cursor-pointer ${
                          filterCategory === cat.id 
                            ? 'bg-[#17332A] border-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:border-[#85D334] dark:text-[#17332A] shadow-sm' 
                            : 'bg-[#F3F1EA] dark:bg-[#17332A] border-[#17332A]/15 dark:border-[#F3F1EA]/15 text-[#17332A]/70 dark:text-[#F3F1EA]/70 hover:text-[#17332A] dark:hover:text-[#85D334] hover:border-[#85D334]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {searchQuery && (
                    <div className="text-[10px] font-mono text-[#17332A]/70 dark:text-[#F3F1EA]/70 flex items-center gap-2">
                      <span>Matching search results for: <strong>"{searchQuery}"</strong></span>
                      <span>•</span>
                      <button
                        onClick={() => setSearchQuery('')}
                        className="text-[#17332A] dark:text-[#85D334] font-bold underline cursor-pointer"
                      >
                        Reset search
                      </button>
                    </div>
                  )}
                </div>

                {filteredCards.length === 0 ? (
                  <div className="py-16 text-center border border-dashed border-[#17332A]/25 dark:border-[#F3F1EA]/25 rounded-lg max-w-3xl p-8">
                    <p className="text-[#17332A]/70 dark:text-[#F3F1EA]/70 font-mono text-sm mb-4">No matching government portal links or categories found.</p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setFilterCategory('ALL');
                      }}
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] text-[10px] uppercase tracking-widest font-bold rounded-sm transition-colors cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {filteredCards.map((card) => (
                      <div
                        key={card.id}
                        className={`relative border border-[#17332A]/15 dark:border-[#F3F1EA]/15 bg-[#E9E6DC]/65 dark:bg-[#0F231D] p-8 flex flex-col justify-between hover:border-[#85D334] transition-all duration-500 rounded-lg overflow-hidden shadow-sm hover:shadow-lg group ${card.borderColor}`}
                      >
                        {/* Ambient Accent Glow inside each Card */}
                        <div className={`absolute -right-16 -top-16 w-32 h-32 rounded-full blur-2xl pointer-events-none group-hover:scale-150 transition-all duration-500 ${card.glowColor}`} />

                        <div>
                          {/* Domain Card Header */}
                          <div className="flex items-start justify-between mb-6">
                            <div className="p-4 rounded-lg bg-[#17332A] dark:bg-[#21473B] border border-[#85D334]/25">
                              {card.icon}
                            </div>
                            <span className="text-[9px] tracking-widest font-mono uppercase bg-[#85D334]/25 dark:bg-[#85D334]/15 text-[#17332A] dark:text-[#85D334] px-2.5 py-1 rounded-full font-bold">
                              {card.category}
                            </span>
                          </div>

                          <h4 className="text-xl md:text-2xl font-black uppercase tracking-wider text-[#17332A] dark:text-[#F3F1EA] mb-3 group-hover:text-[#17332A] dark:group-hover:text-[#85D334] transition-colors">
                            {card.title}
                          </h4>
                          <p className="text-xs text-[#17332A]/70 dark:text-[#F3F1EA]/70 font-mono leading-relaxed mb-6 border-b border-[#17332A]/10 dark:border-[#F3F1EA]/10 pb-6">
                            {card.description}
                          </p>

                          {/* Interactive Clear Icon-Based Link Navigation */}
                          <div className="space-y-3.5 mb-8">
                            <p className="text-[9px] tracking-wider uppercase font-bold text-[#17332A]/55 dark:text-[#F3F1EA]/55 font-mono">
                              Gateway Navigations ({card.links.length})
                            </p>
                            {card.links.map((link, lIndex) => (
                              <button
                                key={lIndex}
                                onClick={() => setSelectedLink(link)}
                                className="w-full flex items-center justify-between p-3.5 bg-[#F3F1EA] dark:bg-[#17332A] hover:bg-[#17332A] dark:hover:bg-[#21473B] border border-[#17332A]/10 dark:border-[#F3F1EA]/10 hover:border-[#85D334] text-[#17332A] dark:text-[#F3F1EA] hover:text-[#F3F1EA] transition-all duration-200 rounded-sm group/link cursor-pointer text-left focus:outline-none focus:border-[#85D334]"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="p-1 px-1.5 bg-[#E9E6DC] dark:bg-[#0F231D] text-[#17332A] dark:text-[#85D334] border border-[#17332A]/10 dark:border-[#F3F1EA]/10 rounded-sm flex items-center justify-center group-hover/link:bg-[#85D334] group-hover/link:text-[#17332A] transition-colors">
                                    {link.icon}
                                  </div>
                                  <div className="text-left font-mono">
                                    <p className="text-[11px] font-bold tracking-tight leading-tight group-hover/link:text-[#85D334] transition-colors flex items-center gap-1.5">
                                      <span>{link.name}</span>
                                      <ExternalLink size={10} className="text-[#17332A]/50 dark:text-[#F3F1EA]/50 group-hover/link:text-[#85D334] transition-colors shrink-0" />
                                    </p>
                                    <p className="text-[8px] text-[#17332A]/60 dark:text-[#F3F1EA]/60 font-semibold uppercase tracking-wider leading-none mt-1 group-hover/link:text-[#F3F1EA]/75 transition-colors">
                                      {link.hint}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-[8px] font-bold tracking-wider font-mono text-[#17332A] uppercase opacity-0 group-hover/link:opacity-100 transition-opacity bg-[#85D334] px-1.5 py-0.5 rounded">
                                    Quick View
                                  </span>
                                  <Eye size={12} className="text-[#17332A]/50 dark:text-[#F3F1EA]/50 group-hover/link:text-[#85D334] transition-colors shrink-0" />
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Primary Central Button */}
                        <a
                          href={card.primaryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 w-full py-4 bg-[#17332A] dark:bg-[#21473B] border border-[#17332A] dark:border-[#85D334]/30 uppercase tracking-widest text-[9px] font-bold text-[#F3F1EA] group-hover:bg-[#85D334] group-hover:text-[#17332A] group-hover:border-[#85D334] transition-all duration-300 rounded-sm font-sans"
                        >
                          <span>Access Main Website</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 2: ESTIMATORS & COMPLIANCE TOOLS */}
            {activeTab === 'estimator' && (
              <motion.div
                key="estimator"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <TaxEstimator />
              </motion.div>
            )}

            {/* TAB 3: DOWNLOADABLE TEMPLATES ARCHIVE */}
            {activeTab === 'downloads' && (
              <motion.div
                key="downloads"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                {resources.map((resource, index) => (
                  <div 
                    key={index}
                    className="group border border-[#17332A]/15 dark:border-[#F3F1EA]/15 bg-[#17332A] dark:bg-[#0F231D] p-8 flex flex-col justify-between hover:border-[#85D334] transition-all duration-300 rounded-lg"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-6">
                        <div className="w-12 h-12 bg-[#21473B] flex items-center justify-center text-[#85D334] border border-[#85D334]/25 rounded-sm">
                          <FileText size={24} className="text-[#85D334]" />
                        </div>
                        <div className="flex items-center space-x-2 text-[#F3F1EA]/70 font-mono text-[10px] uppercase font-bold tracking-wider">
                          <span className="bg-[#85D334]/20 text-[#85D334] px-2 py-0.5 rounded">{resource.type}</span>
                          <span>•</span>
                          <span>{resource.fileSize}</span>
                        </div>
                      </div>
                      <h4 className="text-xl font-bold uppercase tracking-wider mb-4 text-[#F3F1EA] leading-snug group-hover:text-[#85D334] transition-colors">
                        {resource.title}
                      </h4>
                      <p className="text-xs text-[#F3F1EA]/75 leading-relaxed font-mono mb-8">
                        {resource.description}
                      </p>
                    </div>
                    <button 
                      className="flex items-center justify-center w-full py-4 border border-[#85D334]/40 uppercase tracking-widest text-[9px] font-bold text-[#F3F1EA] group-hover:bg-[#85D334] group-hover:text-[#17332A] group-hover:border-[#85D334] transition-colors duration-300 rounded-sm cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        alert(`Downloading ${resource.title}.pdf (Template Archive)`);
                      }}
                    >
                      <span className="mr-2">Download File</span>
                      <Download size={14} />
                    </button>
                  </div>
                ))}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* QUICK VIEW PORTAL OVERLAY MODAL */}
      <AnimatePresence>
        {selectedLink && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            
            {/* Backdrop Layer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLink(null)}
              className="absolute inset-0 bg-[#0F231D]/85 backdrop-blur-md cursor-zoom-out"
            />

            {/* Modal Body container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-xl bg-[#F3F1EA] dark:bg-[#17332A] border border-[#17332A]/20 dark:border-[#85D334]/35 shadow-2xl p-6 md:p-8 rounded-xl z-20 overflow-hidden text-left"
            >
              {/* Background abstract overlay inside the modal */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#85D334]/12 rounded-full blur-2xl pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => setSelectedLink(null)}
                className="absolute top-4 right-4 p-2.5 bg-[#E9E6DC] dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334] text-[#17332A] dark:text-[#F3F1EA] hover:text-[#17332A] dark:hover:text-[#85D334] transition-all rounded-full cursor-pointer focus:outline-none"
              >
                <X size={15} />
              </button>

              {/* Tag Category */}
              <div className="inline-flex items-center gap-1.5 text-[8px] font-mono tracking-widest uppercase text-[#F3F1EA] dark:text-[#17332A] font-bold bg-[#17332A] dark:bg-[#85D334] px-2.5 py-1 mb-5 rounded-full">
                <ShieldCheck size={9} className="text-[#85D334] dark:text-[#17332A]" />
                <span>Verified Government Portal Summary</span>
              </div>

              {/* Title Block */}
              <div className="flex items-start gap-4 mb-5 pb-5 border-b border-[#17332A]/15 dark:border-[#F3F1EA]/15">
                <div className="p-3 bg-[#17332A] dark:bg-[#0F231D] text-[#85D334] rounded-lg border border-[#85D334]/30 shadow-inner animate-pulse">
                  {selectedLink.icon}
                </div>
                <div>
                  <h4 className="text-xl md:text-2xl font-black uppercase tracking-wider text-[#17332A] dark:text-[#F3F1EA]">
                    {selectedLink.name}
                  </h4>
                  <p className="text-[10px] text-[#17332A]/65 dark:text-[#F3F1EA]/65 font-mono tracking-wide mt-0.5 break-all">
                    URL: <span className="text-[#17332A] dark:text-[#85D334] font-semibold">{selectedLink.url}</span>
                  </p>
                </div>
              </div>

              {/* Portal Summary */}
              <div className="space-y-4 mb-6">
                <div>
                  <h5 className="text-[10px] tracking-widest font-mono uppercase text-[#17332A]/60 dark:text-[#85D334] font-bold mb-1">
                    Compliance Scope Summary
                  </h5>
                  <p className="text-xs leading-relaxed text-[#17332A]/85 dark:text-[#F3F1EA]/85 font-mono">
                    {selectedLink.summary}
                  </p>
                </div>

                {/* Requirements Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  
                  {/* Recommended documents to prepare */}
                  <div className="bg-[#E9E6DC]/80 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 p-4 rounded">
                    <h5 className="text-[9px] tracking-widest font-mono uppercase text-[#17332A] dark:text-[#85D334] font-bold mb-2.5 flex items-center gap-1.5">
                      <CheckSquare size={11} />
                      Must Prepare Checklist
                    </h5>
                    <ul className="space-y-1.5">
                      {selectedLink.keyRequirements.map((req, rid) => (
                        <li key={rid} className="text-[10px] text-[#17332A]/80 dark:text-[#F3F1EA]/80 font-mono flex items-start gap-1.5">
                          <span className="text-[#85D334] font-bold shrink-0 mt-0.5">•</span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Estimated compliance duration */}
                  <div className="bg-[#E9E6DC]/80 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 p-4 rounded flex flex-col justify-between">
                    <div>
                      <h5 className="text-[9px] tracking-widest font-mono uppercase text-[#17332A] dark:text-[#85D334] font-bold mb-1 flex items-center gap-1.5">
                        <Clock size={11} />
                        Est. Session Duration
                      </h5>
                      <span className="text-lg font-bold font-serif italic text-[#17332A] dark:text-[#F3F1EA] block mt-1">
                        {selectedLink.estimatedTime}
                      </span>
                    </div>

                    {/* Safe verification advisory warning */}
                    <div className="flex gap-1.5 items-start text-[8px] font-mono text-[#17332A]/70 dark:text-[#F3F1EA]/70 border-t border-[#17332A]/10 dark:border-[#F3F1EA]/10 pt-2 mt-3">
                      <AlertTriangle size={9} className="text-[#17332A] dark:text-[#85D334] shrink-0 mt-0.5 animate-bounce" />
                      <span>Never share password phrases, active mobile OTPs, or bank verification keys.</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Modal Confirmation Action buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15">
                <a
                  href={selectedLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setSelectedLink(null)}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-4 bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] font-sans text-[10px] tracking-widest font-bold uppercase transition-all duration-300 rounded-sm hover:scale-[1.01] shadow-lg"
                >
                  <span>Proceed to official Portal</span>
                  <ExternalLink size={11} />
                </a>
                <button
                  onClick={() => setSelectedLink(null)}
                  className="px-6 py-4 bg-[#E9E6DC] hover:bg-[#17332A]/10 dark:bg-[#0F231D] dark:hover:bg-[#21473B] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 text-[#17332A] dark:text-[#F3F1EA] font-sans text-[10px] tracking-widest font-bold uppercase transition-colors rounded-sm cursor-pointer"
                >
                  Cancel
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
