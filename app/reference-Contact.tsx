 'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Phone, Mail, Navigation, Compass, CheckCircle, Copy, BadgeCheck, Info, MapPin, Clock, Building, Globe, Camera, MessageCircle } from 'lucide-react';
const bannerContactImg = '/marketing/banner-contact.webp';
const getWhatsAppUrl = (message: string) => `https://wa.me/918341488183?text=${encodeURIComponent(message)}`;
const WhatsAppIcon = MessageCircle;
const FacebookIcon = Globe;
const InstagramIcon = Camera;

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [enquiryType, setEnquiryType] = useState('Property enquiry');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [projectPref, setProjectPref] = useState('None / Not decided yet');
  const [budgetRange, setBudgetRange] = useState('Under ₹15 Lakhs');
  const [userMessage, setUserMessage] = useState('');

  const handleCopyDetails = () => {
    const textToCopy = `MS Properties Associates\nPhone: +91 83414 88183\nEmail: mspropertiesassociates@gmail.com\nOffice: H. No. 14-81/60/6B, ICRISAT Colony Phase 2, Mallikarjuna Nagar, Beeramguda, Ameenpur, Patancheruvu, Telangana 502032`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleWhatsAppSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    // Explicitly validate form just in case
    const form = document.getElementById('contact-site-form') as HTMLFormElement;
    if (form && !form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const msg = `Hello MS Properties,\n\nI would like to make an enquiry:\n• Name: ${fullName || 'N/A'}\n• Phone: ${phone || 'N/A'}\n• Email: ${email || 'N/A'}\n• Enquiry Type: ${enquiryType}\n• Preference: ${projectPref}\n• Budget Band: ${budgetRange}\n\nRequirements:\n${userMessage || 'Interested in plot layout and site visit.'}`;
    window.open(getWhatsAppUrl(msg), '_blank');
  };

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased">
      <div>
        <main className="w-full bg-surface"><div className="flex flex-col w-full">
          {/* PAGE STRIP BANNER WITH DARK TINT */}
          <section className="relative w-full py-16 lg:py-24 bg-cover bg-center bg-no-repeat overflow-hidden flex items-center" style={{ backgroundImage: `url(${bannerContactImg})` }}>
            <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/75 to-stone-950/60 backdrop-blur-[1px]" />
            <div className="relative z-10 max-w-7xl mx-auto px-margin-mobile lg:px-margin w-full flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-amber-300 font-label-caps text-xs tracking-wider uppercase mb-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Direct Advisory &amp; Field Coordination</span>
                </div>
                <h1 className="font-headline-lg text-4xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md">
                  Connect with Land Advisors
                </h1>
                <p className="font-body-lg text-lg text-stone-200 mt-3 max-w-2xl leading-relaxed font-light">
                  Direct institutional access to MAGIC SPACE Properties Associates. Schedule an escorted field inspection or discuss strategic plot acquisitions.
                </p>
              </div>
              {/* Fast Contact Micro-Bar */}
              <div className="flex flex-wrap items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 text-white shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-amber-300">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block font-label-caps text-xs uppercase text-amber-300/80">Instant Calling</span>
                    <a className="font-headline-sm text-sm font-bold text-white hover:text-amber-300 transition-colors" href="tel:+918341488183">+91 83414 88183</a>
                  </div>
                </div>
                <div className="hidden sm:block w-px h-8 bg-white/20" />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-emerald-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block font-label-caps text-xs uppercase text-amber-300/80">Verified Email</span>
                    <a className="font-body-sm text-xs font-semibold text-white hover:text-amber-300 transition-colors" href="mailto:mspropertiesassociates@gmail.com">mspropertiesassociates@gmail.com</a>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Main Work Area: Split Form & Corporate Verification Pane */}
          <section className="w-full py-space-2xl">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
                {/* Left Column: Interactive Form (Col 7) */}
                <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-lg lg:p-space-xl shadow-md">
                  <div className="flex items-center justify-between pb-space-md">
                    <div>
                      <span className="font-label-caps text-label-caps uppercase text-primary tracking-widest block">Direct Submission</span>
                      <h2 className="font-headline-md text-headline-md text-on-surface mt-1">Official Registry Desk</h2>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg bg-surface-container-low text-secondary font-label-caps text-label-caps uppercase">
                      RERA Compliant Desk
                    </div>
                  </div>
                  <form className="flex flex-col gap-space-md mt-space-sm" id="contact-site-form" onSubmit={handleWhatsAppSubmit}>
                    {/* Row 1: Name and Phone */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-label-caps text-label-caps uppercase text-on-surface" htmlFor="fullName">Full Legal Name <span className="text-primary">*</span></label>
                        <div className="relative">
                          <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full h-12 px-4 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline-variant font-body-md text-body-md shadow-sm focus:outline-none focus:bg-surface-container-low transition-all" id="fullName" placeholder="e.g. Ramesh Reddy" required type="text" />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="font-label-caps text-label-caps uppercase text-on-surface" htmlFor="phoneNumber">Phone Number <span className="text-primary">*</span></label>
                        <div className="relative">
                          <input value={phone} onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '');
                            if (val.length <= 10) setPhone(val);
                          }} maxLength={10} pattern="\d{10}" title="Please enter a valid 10-digit phone number" className="w-full h-12 px-4 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline-variant font-body-md text-body-md shadow-sm focus:outline-none focus:bg-surface-container-low transition-all" id="phoneNumber" placeholder="10-digit mobile number" required type="tel" />
                        </div>
                      </div>
                    </div>
                    {/* Row 2: Email and Enquiry Type */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-label-caps text-label-caps uppercase text-on-surface" htmlFor="emailAddress">Email Address <span className="text-red-600">*</span></label>
                        <input required value={email} onChange={(e) => setEmail(e.target.value)} pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}" title="Please enter a valid email address (e.g., name@example.com)" className="w-full h-12 px-4 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline-variant font-body-md text-body-md shadow-sm focus:outline-none focus:bg-surface-container-low transition-all" id="emailAddress" placeholder="investor@domain.com" type="email" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="font-label-caps text-label-caps uppercase text-on-surface" htmlFor="enquiryType">Enquiry Type <span className="text-primary">*</span></label>
                        <select value={enquiryType} onChange={(e) => setEnquiryType(e.target.value)} className="w-full h-12 px-4 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md shadow-sm focus:outline-none focus:bg-surface-container-low transition-all cursor-pointer" id="enquiryType">
                          <option value="Property enquiry">Property enquiry</option>
                          <option value="Site visit">Site visit</option>
                          <option value="Buying or selling assistance">Buying or selling assistance</option>
                          <option value="Upcoming projects">Upcoming projects</option>
                          <option value="General enquiry">General enquiry</option>
                        </select>
                      </div>
                    </div>
                    {/* Row 3: Preference & Budget */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-label-caps text-label-caps uppercase text-on-surface" htmlFor="projectPref">Project / Location Preference</label>
                        <select value={projectPref} onChange={(e) => setProjectPref(e.target.value)} className="w-full h-12 px-4 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md shadow-sm focus:outline-none focus:bg-surface-container-low transition-all cursor-pointer" id="projectPref">
                          <option value="None / Not decided yet">Not Decided / Flexible</option>
                          <option value="Modern City - Zaheerabad">Modern City (Zaheerabad Highway Corridor)</option>
                          <option value="Neem Rudravanam - Narayankhed">Neem Rudravanam (Narayankhed Sandalwood &amp; Farmland)</option>
                          <option value="Sangareddy District">Sangareddy District General</option>
                          <option value="Other Regional Location">Other Regional Location in Telangana</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="font-label-caps text-label-caps uppercase text-on-surface" htmlFor="budgetRange">Target Investment Band</label>
                        <select value={budgetRange} onChange={(e) => setBudgetRange(e.target.value)} className="w-full h-12 px-4 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md shadow-sm focus:outline-none focus:bg-surface-container-low transition-all cursor-pointer" id="budgetRange">
                          <option value="Under ₹15 Lakhs">Under ₹15 Lakhs</option>
                          <option value="₹15 Lakhs - ₹30 Lakhs">₹15 Lakhs – ₹30 Lakhs</option>
                          <option value="₹30 Lakhs - ₹60 Lakhs">₹30 Lakhs – ₹60 Lakhs</option>
                          <option value="₹60 Lakhs - ₹1.5 Crore">₹60 Lakhs – ₹1.5 Crore</option>
                          <option value="Institutional / Above ₹1.5 Crore">Institutional / Above ₹1.5 Crore</option>
                        </select>
                      </div>
                    </div>
                    {/* Message Area */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-caps text-label-caps uppercase text-on-surface" htmlFor="userMessage">Specific Requirements or Land Enquiries</label>
                      <textarea value={userMessage} onChange={(e) => setUserMessage(e.target.value)} className="w-full p-4 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline-variant font-body-md text-body-md shadow-sm focus:outline-none focus:bg-surface-container-low transition-all" id="userMessage" placeholder="Mention plot size, boundary specifications, passbook inquiries, or transport assistance requirements..." rows={3} />
                    </div>
                    {/* Action Controls - Single WhatsApp Redirect Button */}
                    <div className="pt-space-sm">
                      <button className="contact-whatsapp-submit w-full bg-[#25D366] hover:bg-[#20ba5a] text-white font-headline-sm text-base py-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer" type="submit">
                        <WhatsAppIcon className="w-6 h-6" />
                        <span>Send Enquiry via WhatsApp</span>
                      </button>
                    </div>
                    <p className="text-xs text-secondary leading-normal">
                      <span className="font-semibold text-on-surface">Protocol Note:</span> Clicking "Send Enquiry via WhatsApp" opens WhatsApp with your pre-filled enquiry details directed to <span className="font-mono text-emerald-700 font-semibold">+91 83414 88183</span>.
                    </p>
                  </form>
                </div>
                {/* Right Column: Corporate Headquarters, Site Rules & Map Card (Col 5) */}
                <div className="lg:col-span-5 flex flex-col gap-space-lg">
                  {/* Dark Corporate Dossier Card (Warm dark espresso) */}
                  <div className="relative overflow-hidden bg-on-background text-inverse-on-surface rounded-xl p-space-lg lg:p-space-xl shadow-xl">
                    {/* Decorative Logo Petal Motifs in Corner */}
                    <div className="absolute -right-6 -bottom-6 w-36 h-36 opacity-10 pointer-events-none">
                      <svg className="w-full h-full fill-current text-primary-fixed" viewBox="0 0 100 100">
                        <path d="M50 0 C65 25 75 35 100 50 C75 65 65 75 50 100 C35 75 25 65 0 50 C25 35 35 25 50 0 Z" />
                      </svg>
                    </div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-label-caps text-label-caps uppercase text-primary-fixed-dim tracking-widest block">Official Entity</span>
                        <h3 className="font-headline-md text-headline-md text-surface-container-lowest mt-0.5">MS Properties</h3>
                        <p className="font-body-sm text-body-sm text-surface-variant font-medium">MAGIC SPACE Properties Associates</p>
                      </div>
                      <div className="p-2 rounded-lg bg-surface-container-lowest/10 backdrop-blur-md">
                        <BadgeCheck className="text-primary-fixed-dim text-2xl" />
                      </div>
                    </div>
                    {/* Weekly Tuesday Closure Notice Banner */}
                    <div className="mt-space-md p-space-sm rounded-lg bg-primary/20 flex items-start gap-space-xs">
                      <Info className="text-primary-fixed-dim text-base mt-0.5" />
                      <div className="font-body-sm text-xs leading-relaxed">
                        <span className="font-semibold text-primary-fixed">Tuesday Office &amp; Site Closure:</span>
                        <p className="text-surface-container opacity-90">All physical property inspections and registry office desks are strictly suspended on Tuesdays for deed validation and survey audits.</p>
                      </div>
                    </div>
                    {/* Core Corporate Contact Items */}
                    <div className="mt-space-lg flex flex-col gap-space-md">
                      <div className="flex items-start gap-space-sm">
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-primary-fixed-dim">
                          <MapPin className="text-base" />
                        </div>
                        <div>
                          <span className="font-label-caps text-label-caps uppercase text-outline-variant block">Registered Head Office</span>
                          <p className="font-body-sm text-body-sm text-surface-container-lowest mt-0.5 leading-relaxed">
                            H. No. 14-81/60/6B, ICRISAT Colony Phase 2, Mallikarjuna Nagar, Beeramguda, Ameenpur, Patancheruvu, Telangana 502032, India.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-space-sm">
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-primary-fixed-dim">
                          <Clock className="text-base" />
                        </div>
                        <div>
                          <span className="font-label-caps text-label-caps uppercase text-outline-variant block">Desk Operating Hours</span>
                          <p className="font-body-sm text-body-sm text-surface-container-lowest mt-0.5 font-medium">
                            Wednesday – Monday: 10:00 AM – 7:00 PM
                          </p>
                          <p className="text-xs text-outline-variant">Standard IST (Asia/Kolkata)</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-space-sm">
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-primary-fixed-dim">
                          <Phone className="text-base" />
                        </div>
                        <div>
                          <span className="font-label-caps text-label-caps uppercase text-outline-variant block">Direct Inquiries Hotline</span>
                          <a className="contact-hotline font-headline-sm text-headline-sm text-surface-container-lowest hover:text-primary-fixed-dim transition-colors mt-0.5 block" href="tel:+918341488183">
                            +91 83414 88183
                          </a>
                        </div>
                      </div>
                    </div>
                    {/* Map Link Button */}
                    <div className="mt-space-lg pt-space-md flex flex-wrap items-center justify-between gap-space-sm">
                      <a className="contact-map-link inline-flex items-center gap-space-xs px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-surface-container-lowest text-xs font-semibold transition-all" href="https://www.google.com/maps/search/?api=1&query=H.+No.+14-81%2F60%2F6B%2C+ICRISAT+Colony+Phase+2%2C+Mallikarjuna+Nagar%2C+Beeramguda%2C+Ameenpur%2C+Patancheruvu%2C+Telangana+502032%2C+India" rel="noreferrer" target="_blank">
                        <Navigation className="text-sm text-primary-fixed-dim" />
                        Open in Google Maps
                      </a>
                      <div className="flex items-center gap-space-xs">
                        <a className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-surface-container-lowest transition-colors" href="https://www.facebook.com/share/19kXM8uVYw/" rel="noreferrer" target="_blank" title="Facebook Page">
                          <FacebookIcon className="w-4 h-4" />
                        </a>
                        <a className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-surface-container-lowest transition-colors" href="https://www.instagram.com/msproperties_ts?stkn=MWxvb2YzNGI1MWpyZQ==" rel="noreferrer" target="_blank" title="Instagram Channel">
                          <InstagramIcon className="w-4 h-4" />
                        </a>
                        <a className="w-9 h-9 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 flex items-center justify-center text-emerald-300 transition-colors" href={getWhatsAppUrl('Hello MS Properties')} rel="noreferrer" target="_blank" title="Direct WhatsApp Chat">
                          <WhatsAppIcon className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                  {/* Location Map Visual Module */}
                  <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-xs">
                        <Compass className="text-primary text-base" />
                        <span className="font-headline-sm text-xs text-on-surface uppercase tracking-wider">Ameenpur / Patancheruvu Corridor</span>
                      </div>
                      <span className="text-xs text-secondary font-mono">Pin: 502032</span>
                    </div>
                    <iframe 
                      src="https://maps.google.com/maps?q=H.%20No.%2014-81/60/6B,%20ICRISAT%20Colony%20Phase%202,%20Mallikarjuna%20Nagar,%20Beeramguda,%20Ameenpur,%20Patancheruvu,%20Telangana%20502032,%20India&t=&z=13&ie=UTF8&iwloc=&output=embed"
                      className="w-full h-48 rounded-lg shadow-inner border-0"
                      allowFullScreen={false}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="MS Properties Location"
                    />
                    <div className="flex items-center justify-between text-xs text-secondary pt-1">
                      <span>Proximity: 12 min from Mumbai NH-65 Junction</span>
                      <a className="text-tertiary font-semibold hover:underline" href="https://www.google.com/maps/search/?api=1&query=H.+No.+14-81%2F60%2F6B%2C+ICRISAT+Colony+Phase+2%2C+Mallikarjuna+Nagar%2C+Beeramguda%2C+Ameenpur%2C+Patancheruvu%2C+Telangana+502032%2C+India" rel="noreferrer" target="_blank">Get Navigation →</a>
                    </div>
                  </div>
                  {/* Site Visit Protocols Checklist */}
                  <div className="bg-surface-container-low rounded-xl p-space-md shadow-sm">
                    <h4 className="font-headline-sm text-sm text-on-surface mb-space-xs flex items-center gap-1.5">
                      <Compass className="text-base text-tertiary" />
                      What Happens During Your Field Visit?
                    </h4>
                    <ul className="flex flex-col gap-2 font-body-sm text-xs text-secondary">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="text-sm text-tertiary mt-0.5" />
                        <span><strong>Boundaries &amp; Survey Pegs:</strong> Physical boundary verification with surveyor coordinate pegs and official layout markings.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="text-sm text-tertiary mt-0.5" />
                        <span><strong>Original Document Preview:</strong> On-demand inspection of Dharani revenue records, link deeds, and DTCP/RERA layout sanctions.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="text-sm text-tertiary mt-0.5" />
                        <span><strong>Infrastructure Inspection:</strong> Road widths (33' / 40'), electricity grid tap points, water connectivity, and plantation progress.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Interactive Project Fast Jump Strip */}
          <section className="w-full bg-surface-container-lowest py-space-xl">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="flex flex-col md:flex-row items-center justify-between gap-space-md bg-surface-container-low p-space-lg rounded-xl">
                <div className="flex items-center gap-space-md">
                  <div className="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                    <Building className="text-2xl" />
                  </div>
                  <div>
                    <h4 className="font-headline-sm text-base text-on-surface">Looking for a specific flagship venture?</h4>
                    <p className="font-body-sm text-xs text-secondary mt-0.5">Directly request plot layouts for Modern City or Neem Rudravanam.</p>
                  </div>
                </div>
                <div className="flex items-center gap-space-sm w-full md:w-auto">
                  <Link className="flex-1 md:flex-none px-4 py-2.5 rounded-lg bg-surface-container-highest text-on-surface font-body-sm text-xs font-semibold hover:bg-primary hover:text-on-primary transition-colors text-center" href="/projects/modern-city">
                    Visit Modern City
                  </Link>
                  <Link className="flex-1 md:flex-none px-4 py-2.5 rounded-lg bg-surface-container-highest text-on-surface font-body-sm text-xs font-semibold hover:bg-primary hover:text-on-primary transition-colors text-center" href="/projects/neem-rudravanam">
                    Visit Neem Rudravanam
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
          {/* Inline Logic for Dynamic Fields, URL Parameter Parsing & Direct Email / Copy actions */}
        </main>
      </div>

    </div>
  );
}
