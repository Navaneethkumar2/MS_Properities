import Link from 'next/link';
import { Phone, ArrowRight, CalendarDays, ArrowUpRight, Building2, ChevronRight, Home as HomeIcon, Tractor, TrendingUp, Waypoints, CreditCard, BadgeCheck, Trees, Banknote, Grid2X2, Compass, Tent, Handshake, Car, LineChart, FileText, Headphones, Info, Clock, MapPin } from 'lucide-react';
const homeHeroLayoutImg = '/marketing/home-hero-layout.webp';
const neemFarmlandImg = '/marketing/neem-farmland.webp';
const neemBrindavanamImg = '/marketing/neem-brindavanam.webp';
const logoImg = '/marketing/logo.webp';
const heroBgImg = '/marketing/hero-bg.webp';
const mdPhotoImg = '/marketing/md-photo.png';
const nageswariPhotoImg = '/marketing/nageswari.jpeg';
const getWhatsAppUrl = (message: string) => `https://wa.me/918341488183?text=${encodeURIComponent(message)}`;

export default function Home() {

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased">
      <div>
  
<main className="w-full bg-surface"><div className="flex flex-col w-full">
      {/* A. EDITORIAL LIGHT HERO WITH REDUCED OVERLAY TINT */}
      <section className="relative w-full min-h-[calc(100vh-5rem)] py-space-xl lg:py-space-2xl bg-cover bg-center bg-no-repeat overflow-hidden flex items-center bg-amber-50/10" style={{ backgroundImage: `url(${heroBgImg})` }}>
        {/* Soft, crisp reduced tint overlay for maximum background photo clarity */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/45 to-transparent backdrop-blur-[0px] pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-margin-mobile lg:px-margin w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl lg:gap-space-2xl items-center">
            {/* Left Column: Headline & Action */}
            <div className="lg:col-span-12 max-w-4xl flex flex-col items-start">
              <div className="flex items-center gap-space-sm mb-space-md bg-white shadow-md border border-stone-200/80 px-4 py-1.5 rounded-full">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-label-caps text-xs uppercase tracking-widest text-red-700 font-extrabold">MS Properties · Telangana</span>
              </div>
              <h1 className="home-hero-title font-display-hero text-display-hero text-stone-900 mb-space-lg tracking-tight leading-none drop-shadow-sm">
                Your land.<br />
                <span className="italic font-display-hero text-red-700">Your next chapter.</span>
              </h1>
              <p style={{ color: '#1e293b' }} className="home-hero-description font-body-lg text-body-lg text-stone-800 max-w-2xl mb-4 leading-relaxed font-semibold drop-shadow-xs">
                Explore open plots, residential plots, agricultural land, and farmland with guidance shaped around your needs, budget, and future plans.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-space-md w-full sm:w-auto">
                <Link className="w-full sm:w-auto inline-flex items-center justify-center gap-space-xs bg-red-700 hover:bg-red-800 text-white font-body-sm text-body-sm font-bold px-space-lg py-3 rounded-xl shadow-xl shadow-red-700/20 transition-all duration-200 text-center" href="/portfolio">
                  <span>Explore Properties</span>
                  <ArrowRight className="text-base" />
                </Link>
                <a className="w-full sm:w-auto inline-flex items-center justify-center gap-space-xs bg-white hover:bg-stone-50 text-stone-900 border border-stone-300 font-body-sm text-body-sm font-bold px-space-md py-3 rounded-xl shadow-md transition-all duration-200 text-center" href={getWhatsAppUrl('Hello MS Properties, I would like to book a site visit for plot layouts in Telangana. Please share available dates and details.')} target="_blank" rel="noreferrer">
                  <CalendarDays className="text-base text-red-700" />
                  <span>Book a Site Visit</span>
                </a>
              </div>
              {/* Tightly Packed Inline Stats Row */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-6 pt-3 mt-3 border-t border-stone-400/80">
                <div className="flex flex-col pr-4 border-r border-stone-400/80">
                  <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-red-700 leading-none drop-shadow-xs">6+ Years</span>
                  <span className="text-[10px] sm:text-xs text-stone-950 font-semibold uppercase tracking-wider mt-1">Proven Excellence</span>
                </div>
                <div className="flex flex-col pr-4 border-r border-stone-400/80">
                  <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-stone-950 leading-none drop-shadow-xs">3,000+</span>
                  <span className="text-[10px] sm:text-xs text-stone-950 font-semibold uppercase tracking-wider mt-1">Happy Families</span>
                </div>
                <div className="flex flex-col pr-4 border-r border-stone-400/80">
                  <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-red-700 leading-none drop-shadow-xs">5 Lakh+</span>
                  <span className="text-[10px] sm:text-xs text-stone-950 font-semibold uppercase tracking-wider mt-1">Sq.Yds Developed</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-stone-950 leading-none drop-shadow-xs">6 Projects</span>
                  <span className="text-[10px] sm:text-xs text-stone-950 font-semibold uppercase tracking-wider mt-1">Delivered &amp; Active</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
      
      {/* MD'S MESSAGE - LIGHT EDITORIAL LUXURY SECTION */}
      <section className="w-full bg-gradient-to-b from-amber-50/50 via-white to-stone-50 py-8 lg:py-12 relative overflow-hidden border-y border-amber-200/60">
        {/* Subtle ambient spots */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-red-600/30 to-transparent" />
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-amber-200/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-100/30 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
            
            {/* Left: Message Content (Text Left) */}
            <div className="lg:col-span-7 lg:order-1 order-2 relative pr-0 lg:pr-6">
              <span className="absolute -top-16 -left-10 text-[120px] leading-none font-serif text-red-900/10 select-none pointer-events-none hidden md:block">
                &ldquo;
              </span>
              
              <div className="space-y-4 text-stone-800 font-normal leading-relaxed text-base lg:text-lg relative z-10 font-serif">
                <p>
                  <span className="text-red-700 text-3xl font-bold">I</span> believe that the opportunity to own land should be accessible to everyone. Every customer deserves the same respect, trust, and opportunity. Our vision is to make land ownership more affordable and accessible by offering quality plots at thoughtfully planned prices, helping more people take a meaningful step towards securing their future.
                </p>
                <p>
                  MS Property began with a simple vision—to make land ownership more accessible and meaningful for every customer. What started as a small step in the real estate industry has grown steadily over the past six years through trust, customer relationships, and a commitment to delivering quality opportunities at affordable prices.
                </p>
                <p>
                  From our early beginnings to where we stand today, our journey has been shaped by the belief that real estate should create genuine opportunities for people to build a more secure future. With every project, we have continued to learn, grow, and strengthen our commitment to our customers.
                </p>
                <p className="text-red-700 font-bold italic text-base mt-4 tracking-wide bg-amber-50 p-3 rounded-xl border-l-4 border-red-700">
                  Today, MS Properties stands as a testament to that vision.
                </p>
              </div>
            </div>

            {/* Right: MD Portrait Card (Photo Right) */}
            <div className="lg:col-span-5 lg:order-2 order-1 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-sm aspect-[4/5] rounded-2xl overflow-hidden shadow-xl group border-2 border-amber-300/60">
                <img 
                  src={mdPhotoImg} 
                  alt="L. Manoj Kumar Reddy" 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                />
                
                {/* Gradient Overlay for Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Text Content Down on the Card */}
                <div className="absolute bottom-0 left-0 w-full p-6 sm:p-8 flex flex-col justify-end">
                  <h2 className="font-serif text-2xl sm:text-3xl text-white mb-1.5 tracking-wide drop-shadow-md">
                    L. Manoj Kumar Reddy
                  </h2>
                  <p className="font-label-caps uppercase tracking-[0.15em] text-amber-400 text-[10px] sm:text-xs font-bold drop-shadow-sm mb-4">
                    Managing Director (MD)
                  </p>
                  
                  <div className="w-12 h-0.5 bg-gradient-to-r from-red-600 to-transparent mb-4" />
                  
                  <p className="text-stone-200 font-light text-xs sm:text-sm italic leading-relaxed drop-shadow-sm">
                    "Our journey has been shaped by the belief that real estate should create genuine opportunities."
                  </p>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </section>
      
      {/* B. LIGHT BRAND INTRODUCTION */}
      <section className="w-full bg-gradient-to-br from-stone-50 via-white to-red-50/20 py-space-2xl lg:py-space-3xl relative overflow-hidden border-b border-stone-200/80" id="philosophy-section">
        {/* Subtle radial aura accents */}
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-red-100/40 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 bottom-0 w-80 h-80 rounded-full bg-amber-100/40 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
            <div className="lg:col-span-5 flex flex-col items-start">
              <div className="inline-flex items-center gap-space-xs px-3.5 py-1.5 rounded-full bg-red-100/80 border border-red-200 mb-space-md">
                <span className="w-2 h-2 rounded-full bg-red-700" />
                <span className="font-label-caps text-label-caps uppercase tracking-wider text-red-800 font-extrabold">Foundational Philosophy</span>
              </div>
              <h2 className="font-headline-lg text-headline-lg text-stone-900 font-normal leading-tight">
                Property decisions deserve clarity.
              </h2>
              {/* Logo Badge */}
              <div className="mt-space-xl p-space-md rounded-xl bg-white border border-stone-200 shadow-md w-full max-w-sm">
                <div className="flex items-center gap-space-md">
                  <img src={logoImg} alt="Direct Field Intelligence" className="w-12 h-12 shrink-0 object-contain rounded-lg animate-tick-tock" />
                  <div>
                    <p className="font-body-sm text-body-sm font-bold text-stone-900">Direct Field Intelligence</p>
                    <p className="font-body-sm text-body-sm text-stone-600 text-xs font-medium">Accurate demarcation · On-ground updates</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-7 flex flex-col justify-between h-full pt-2 lg:pt-6">
              <p className="font-body-lg text-body-lg text-stone-700 leading-relaxed mb-space-xl font-normal">
                We help individuals, families, and investors explore property opportunities that fit their requirements and long-term plans. From understanding your needs to arranging site visits and offering documentation guidance, our focus is clear information and personal assistance.
              </p>
              <div className="pt-space-lg flex flex-wrap items-center gap-space-lg border-t border-stone-200/80">
                <Link className="inline-flex items-center gap-space-xs text-red-700 hover:text-red-900 font-body-sm text-body-sm font-bold underline underline-offset-8 transition-colors" href="/about">
                  <span>About MS Properties</span>
                  <ArrowRight className="text-base" />
                </Link>
                <span className="text-stone-300 hidden sm:inline">|</span>
                <span className="font-body-sm text-body-sm text-stone-600 text-xs font-medium">Serving Hyderabad · Sangareddy · Zaheerabad · Medak · Narayankhed</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS & IMPACT SECTION */}
      <section className="w-full bg-gradient-to-r from-red-800 via-red-700 to-red-900 text-white py-10 lg:py-12 border-y border-red-900 shadow-xl relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 text-center">
            <div className="p-4 sm:p-5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform shadow-md">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-black text-amber-300 font-numeric-metric mb-1 drop-shadow">6+ Years</span>
              <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white">Industry Excellence</span>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform shadow-md">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-black text-white font-numeric-metric mb-1 drop-shadow">3,000+</span>
              <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white">Happy Families</span>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform shadow-md">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-black text-amber-300 font-numeric-metric mb-1 drop-shadow">5 Lakh+</span>
              <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white">Sq.Yds Developed</span>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform shadow-md">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-black text-white font-numeric-metric mb-1 drop-shadow">6 Projects</span>
              <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white">Completed &amp; Active</span>
            </div>
          </div>
        </div>
      </section>
      {/* C. LIGHT PROPERTY EXPLORATION & FEATURED BROCHURE PROJECTS */}
      <section className="w-full bg-surface-container-low py-space-2xl lg:py-space-3xl" id="featured-projects">
        <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-2xl gap-space-md">
            <div>
              <span className="font-label-caps text-label-caps uppercase tracking-widest text-primary font-bold block mb-1">Land Categories</span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface">Find a property that fits your plans.</h2>
            </div>
            <Link className="inline-flex items-center gap-space-xs text-primary hover:text-on-surface font-body-sm text-body-sm font-semibold transition-colors" href="/portfolio">
              <span>Explore Properties</span>
              <ArrowUpRight className="text-base" />
            </Link>
          </div>
          {/* 4 Core Categories Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-space-md mb-space-2xl">
            {/* Category 1 */}
            <Link className="group bg-surface-container-lowest p-2.5 sm:p-space-lg rounded-xl sm:rounded-2xl border border-surface-container/60 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col" href="/projects/modern-city">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                <div className="w-7 h-7 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-red-50 flex items-center justify-center text-red-800 shrink-0 group-hover:bg-red-800 group-hover:text-white transition-colors">
                  <Compass className="text-sm sm:text-2xl" />
                </div>
                <span className="text-[9px] sm:text-xs font-mono font-semibold tracking-wider text-stone-500 uppercase">01 · PLOTS</span>
              </div>
              <h3 className="font-headline-sm text-xs sm:text-lg font-bold text-on-surface mb-1 leading-snug">Open Plots for Sale</h3>
              <p className="font-body-sm text-[10px] sm:text-sm text-on-surface-variant leading-tight sm:leading-relaxed line-clamp-3">Direct access to plotted layouts in active municipal corridors.</p>
            </Link>
            {/* Category 2 */}
            <Link className="group bg-surface-container-lowest p-2.5 sm:p-space-lg rounded-xl sm:rounded-2xl border border-surface-container/60 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col" href="/projects/modern-city">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                <div className="w-7 h-7 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-red-50 flex items-center justify-center text-red-800 shrink-0 group-hover:bg-red-800 group-hover:text-white transition-colors">
                  <Tent className="text-sm sm:text-2xl" />
                </div>
                <span className="text-[9px] sm:text-xs font-mono font-semibold tracking-wider text-stone-500 uppercase">02 · RESIDENTIAL</span>
              </div>
              <h3 className="font-headline-sm text-xs sm:text-lg font-bold text-on-surface mb-1 leading-snug">Residential Plot Sales</h3>
              <p className="font-body-sm text-[10px] sm:text-sm text-on-surface-variant leading-tight sm:leading-relaxed line-clamp-3">DTCP plots planned for immediate gated family living.</p>
            </Link>
            {/* Category 3 */}
            <Link className="group bg-surface-container-lowest p-2.5 sm:p-space-lg rounded-xl sm:rounded-2xl border border-surface-container/60 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col" href="/projects/neem-rudravanam">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                <div className="w-7 h-7 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-red-50 flex items-center justify-center text-red-800 shrink-0 group-hover:bg-red-800 group-hover:text-white transition-colors">
                  <Tractor className="text-sm sm:text-2xl" />
                </div>
                <span className="text-[9px] sm:text-xs font-mono font-semibold tracking-wider text-stone-500 uppercase">03 · FARMLAND</span>
              </div>
              <h3 className="font-headline-sm text-xs sm:text-lg font-bold text-on-surface mb-1 leading-snug">Agricultural Farmland</h3>
              <p className="font-body-sm text-[10px] sm:text-sm text-on-surface-variant leading-tight sm:leading-relaxed line-clamp-3">Gunta-level parcels &amp; Nilgiri agroforestry estates.</p>
            </Link>
            {/* Category 4 */}
            <Link className="group bg-surface-container-lowest p-2.5 sm:p-space-lg rounded-xl sm:rounded-2xl border border-surface-container/60 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col" href="/portfolio">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                <div className="w-7 h-7 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-red-50 flex items-center justify-center text-red-800 shrink-0 group-hover:bg-red-800 group-hover:text-white transition-colors">
                  <TrendingUp className="text-sm sm:text-2xl" />
                </div>
                <span className="text-[9px] sm:text-xs font-mono font-semibold tracking-wider text-stone-500 uppercase">04 · INVESTMENT</span>
              </div>
              <h3 className="font-headline-sm text-xs sm:text-lg font-bold text-on-surface mb-1 leading-snug">Real Estate Investment</h3>
              <p className="font-body-sm text-[10px] sm:text-sm text-on-surface-variant leading-tight sm:leading-relaxed line-clamp-3">High-growth corridor analysis near highway nodes &amp; SEZs.</p>
            </Link>
          </div>
          {/* Authentic Brochure Featured Projects (Modern City, Neem Rudravanam & Neem Brindavanam) */}
          <div className="mt-space-xl" id="signature-ventures">
            <div className="flex items-center gap-space-sm mb-space-lg">
              <span className="w-3 h-3 rounded-sm bg-primary" />
              <h3 className="font-headline-md text-headline-md text-on-surface">Explore Projects</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {/* Card 1: Modern City (Deep Red / Maroon) */}
              <div className="group relative w-full rounded-[2.5rem] overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col h-full border border-stone-200/40 hover:-translate-y-1.5">
                <div className="relative w-full h-[280px] shrink-0 overflow-hidden">
                  <img
                    src={homeHeroLayoutImg}
                    alt="Modern City"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute top-4 right-4 z-10">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider shadow-lg backdrop-blur-md bg-emerald-600/95 text-white border border-emerald-400/30">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                      DTCP APPROVED LAYOUT
                    </span>
                  </div>
                </div>
                <div className="bg-[#7A1C24] p-6 flex flex-col flex-1 justify-between text-center text-white">
                  <div className="flex flex-col items-center justify-center my-auto py-2">
                    <span className="font-label-caps text-[11px] font-extrabold uppercase tracking-widest text-amber-300 mb-1.5 opacity-90">
                      NIMZ @ ZAHEERABAD
                    </span>
                    <h3 className="font-headline-lg text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight uppercase">
                      MODERN CITY
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-200 mt-2.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                      <span className="truncate max-w-[240px]">Zaheerabad NH-65 Corridor</span>
                    </div>
                  </div>
                  <div className="w-full pt-4 mt-3 border-t border-white/15 flex items-center justify-between gap-3">
                    <div className="text-left">
                      <span className="text-[10px] font-black uppercase text-amber-300 tracking-wider block">Starting At</span>
                      <span className="text-sm font-extrabold text-white">From ₹4,500 / sq.yd</span>
                    </div>
                    <Link
                      href="/projects/modern-city"
                      title="View Project Details"
                      className="w-11 h-11 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 flex items-center justify-center shadow-lg hover:scale-110 transition-all duration-200 group-hover:bg-amber-300"
                    >
                      <svg className="w-5 h-5 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Card 2: Neem Rudravanam (Warm Burnt Orange) */}
              <div className="group relative w-full rounded-[2.5rem] overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col h-full border border-stone-200/40 hover:-translate-y-1.5">
                <div className="relative w-full h-[280px] shrink-0 overflow-hidden">
                  <img
                    src={neemFarmlandImg}
                    alt="Neem Rudravanam"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute top-4 right-4 z-10">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider shadow-lg backdrop-blur-md bg-emerald-600/95 text-white border border-emerald-400/30">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                      NILGIRI WHITE WOOD FARMS
                    </span>
                  </div>
                </div>
                <div className="bg-[#C2410C] p-6 flex flex-col flex-1 justify-between text-center text-white">
                  <div className="flex flex-col items-center justify-center my-auto py-2">
                    <span className="font-label-caps text-[11px] font-extrabold uppercase tracking-widest text-amber-200 mb-1.5 opacity-90">
                      NILGIRI WHITE WOOD FARMS - NARAYANKHED
                    </span>
                    <h3 className="font-headline-lg text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight uppercase">
                      NEEM RUDRAVANAM
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-100 mt-2.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-amber-200" />
                      <span className="truncate max-w-[240px]">Narayankhed Farmlands</span>
                    </div>
                  </div>
                  <div className="w-full pt-4 mt-3 border-t border-white/15 flex items-center justify-between gap-3">
                    <div className="text-left">
                      <span className="text-[10px] font-black uppercase text-amber-200 tracking-wider block">Starting At</span>
                      <span className="text-sm font-extrabold text-white">From ₹1,000 / sq.yd</span>
                    </div>
                    <Link
                      href="/projects/neem-rudravanam"
                      title="View Project Details"
                      className="w-11 h-11 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 flex items-center justify-center shadow-lg hover:scale-110 transition-all duration-200 group-hover:bg-amber-300"
                    >
                      <svg className="w-5 h-5 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Card 3: Neem Brindavanam (Rich Ochre Gold) */}
              <div className="group relative w-full rounded-[2.5rem] overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col h-full border border-stone-200/40 hover:-translate-y-1.5">
                <div className="relative w-full h-[280px] shrink-0 overflow-hidden">
                  <img
                    src={neemBrindavanamImg}
                    alt="Neem Brindavanam"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute top-4 right-4 z-10">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider shadow-lg backdrop-blur-md bg-stone-900/95 text-white border border-white/20">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      COMPLETED
                    </span>
                  </div>
                </div>
                <div className="bg-[#9C7516] p-6 flex flex-col flex-1 justify-between text-center text-white">
                  <div className="flex flex-col items-center justify-center my-auto py-2">
                    <span className="font-label-caps text-[11px] font-extrabold uppercase tracking-widest text-amber-200 mb-1.5 opacity-90">
                      MANAGED FARMLAND &amp; PLANTATION
                    </span>
                    <h3 className="font-headline-lg text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight uppercase">
                      NEEM BRINDAVANAM
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-200 mt-2.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-amber-200" />
                      <span className="truncate max-w-[240px]">Sangareddy District</span>
                    </div>
                  </div>
                  <div className="w-full pt-4 mt-3 border-t border-white/15 flex items-center justify-between gap-3">
                    <div className="text-left">
                      <span className="text-[10px] font-black uppercase text-amber-200 tracking-wider block">Status</span>
                      <span className="text-xs font-bold text-white">100% Sold Out</span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center text-white/80 font-black text-[11px] border border-white/20">
                      100%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* D. LIGHT SERVICES SECTION */}
      <section className="w-full bg-surface py-space-2xl lg:py-space-3xl">
        <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
          <div className="max-w-3xl mb-space-2xl">
            <span className="font-label-caps text-label-caps uppercase tracking-widest text-primary font-bold block mb-1">Our Capabilities</span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-space-sm">Guidance at every step.</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              We help customers explore property options according to their requirements, budget, and investment goals.
            </p>
          </div>
          {/* 9 Core Services Refined Grid / Divided Rows */}
                    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-x-space-xl sm:gap-y-space-lg">
            {[
              { icon: <Compass className="text-base sm:text-xl" />, num: '01', cat: 'PLOTS', title: 'Open Plots for Sale', desc: 'Direct access to plotted layouts in upcoming industrial clusters, Hyderabad growth zones, and expressway corridors.' },
              { icon: <Tent className="text-base sm:text-xl" />, num: '02', cat: 'RESIDENTIAL', title: 'Residential Plot Sales', desc: 'DTCP and municipal sanctioned plots planned for immediate and long-term gated residential living.' },
              { icon: <Tractor className="text-base sm:text-xl" />, num: '03', cat: 'FARMLAND', title: 'Agricultural Land & Farmland', desc: 'Gunta-level parcels and agro-estates with water availability, drip irrigation, and fertile red topsoil.' },
              { icon: <TrendingUp className="text-base sm:text-xl" />, num: '04', cat: 'INVESTMENT', title: 'Real Estate Investment', desc: 'High-growth corridor analysis centered around Zaheerabad NIMZ, ORR, and upcoming regional ring roads.' },
              { icon: <Handshake className="text-base sm:text-xl" />, num: '05', cat: 'BROKERAGE', title: 'Buying & Selling Assistance', desc: 'End-to-end liaison between genuine buyers and verified land sellers across Telangana state.' },
              { icon: <Car className="text-base sm:text-xl" />, num: '06', cat: 'ON-SITE', title: 'Property Site Visits', desc: 'Organized, chauffeured on-ground field inspections directly from Hyderabad to project sites.' },
              { icon: <LineChart className="text-base sm:text-xl" />, num: '07', cat: 'CONSULTING', title: 'Property Consultation', desc: 'Objective market pricing insights and honest zoning verification before committing capital.' },
              { icon: <FileText className="text-base sm:text-xl" />, num: '08', cat: 'LEGAL', title: 'Registration Guidance', desc: 'Navigating Telangana Dharani portal protocols, link documents, and sub-registrar formalities.' },
              { icon: <Headphones className="text-base sm:text-xl" />, num: '09', cat: 'LIFECYCLE', title: 'End-to-End Support', desc: 'Continuous post-allotment milestone updates, EMI tracking, and clear possession handovers.' },
            ].map((s, i) => {
              // 2-1-2-1-2-1: every 3rd card (i=2,5,8) spans full width on mobile only
              const isFullWidth = (i + 1) % 3 === 0;
              return (
                <div key={s.num} className={`group p-3 sm:p-space-lg rounded-xl sm:rounded-2xl bg-surface-container-lowest border border-surface-container hover:border-outline-variant hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col gap-2${isFullWidth ? ' col-span-2 md:col-span-1' : ''}`}>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-surface-container flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors shrink-0 shadow-sm">
                      {s.icon}
                    </div>
                    <span className="font-mono font-bold text-[9px] sm:text-xs text-secondary uppercase tracking-wider leading-tight">{s.num} · {s.cat}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-xs sm:text-base text-on-surface mb-1 group-hover:text-primary transition-colors leading-snug">{s.title}</h3>
                    <p className="text-[10px] sm:text-sm text-on-surface-variant leading-snug line-clamp-3">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      {/* E. DARK CHARCOAL BUYING JOURNEY */}
      <section className="w-full bg-[#1E100E] text-inverse-on-surface py-space-2xl lg:py-space-3xl">
        <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
          <div className="max-w-3xl mb-space-2xl">
            <span className="font-label-caps text-label-caps uppercase tracking-widest text-[#FFB90B] font-bold block mb-1">Structured Process</span>
            <h2 className="font-headline-lg text-headline-lg text-surface-container-lowest">A clear path to your next property.</h2>
          </div>
          {/* 4 Numbered Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-xl relative">
            {/* Step 1 */}
            <div className="flex flex-col items-start relative">
              <div className="w-12 h-12 rounded-full bg-[#331B17] border border-amber-500/30 flex items-center justify-center font-numeric-metric text-lg text-amber-300 mb-space-md">
                01
              </div>
              <h3 className="font-headline-sm text-headline-sm text-surface-container-lowest mb-space-xs">Share your requirements</h3>
              <p className="font-body-sm text-body-sm text-surface-container text-opacity-80">
                Tell us your intended use—whether for immediate home construction, organic farming, or long-term value holding—along with your preferred timeline and budget.
              </p>
            </div>
            {/* Step 2 */}
            <div className="flex flex-col items-start relative">
              <div className="w-12 h-12 rounded-full bg-[#331B17] border border-amber-500/30 flex items-center justify-center font-numeric-metric text-lg text-amber-300 mb-space-md">
                02
              </div>
              <h3 className="font-headline-sm text-headline-sm text-surface-container-lowest mb-space-xs">Explore suitable options</h3>
              <p className="font-body-sm text-body-sm text-surface-container text-opacity-80">
                Review layout master plans, plot orientations, road widths, and pricing structures matching your criteria without aggressive sales pressure.
              </p>
            </div>
            {/* Step 3 */}
            <div className="flex flex-col items-start relative">
              <div className="w-12 h-12 rounded-full bg-[#331B17] border border-amber-500/30 flex items-center justify-center font-numeric-metric text-lg text-amber-300 mb-space-md">
                03
              </div>
              <h3 className="font-headline-sm text-headline-sm text-surface-container-lowest mb-space-xs">Arrange a site visit</h3>
              <p className="font-body-sm text-body-sm text-surface-container text-opacity-80">
                Join our scheduled weekend site inspections to see the on-ground soil conditions, boundary markings, approach roads, and surrounding infrastructure firsthand.
              </p>
            </div>
            {/* Step 4 */}
            <div className="flex flex-col items-start relative">
              <div className="w-12 h-12 rounded-full bg-[#331B17] border border-amber-500/30 flex items-center justify-center font-numeric-metric text-lg text-amber-300 mb-space-md">
                04
              </div>
              <h3 className="font-headline-sm text-headline-sm text-surface-container-lowest mb-space-xs">Receive documentation guidance</h3>
              <p className="font-body-sm text-body-sm text-surface-container text-opacity-80">
                Receive support reviewing chain documents, surveyor reports, encumbrance certificates, and step-by-step guidance through formal registration.
              </p>
            </div>
          </div>
          {/* Grounded Clarification Note */}
          <div className="mt-space-2xl pt-space-lg border-t border-white/10 flex items-center gap-3">
            <Info className="text-surface-container text-base" />
            <p className="font-body-sm text-body-sm text-surface-container text-xs text-opacity-70">
              MS Properties acts as an advisory and layout facilitation partner. We encourage independent legal diligence by purchasers on all statutory titles.
            </p>
          </div>
        </div>
      </section>
      {/* F. LIGHT UPCOMING-PROJECT PREVIEW */}
      <section className="w-full bg-surface-container-low py-space-2xl lg:py-space-3xl relative overflow-hidden" id="upcoming-projects-section">
        <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
          <div className="bg-surface-container-lowest rounded-3xl p-space-xl lg:p-space-2xl shadow-sm relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-space-xl">
            {/* Left Text */}
            <div className="max-w-xl z-10">
              <div className="inline-flex items-center gap-space-xs px-3 py-1 rounded bg-secondary-fixed text-on-secondary-fixed mb-space-md">
                <Clock className="text-sm" />
                <span className="font-label-caps text-label-caps uppercase tracking-wider">Future Pipeline</span>
              </div>
              <h2 className="font-headline-lg text-headline-lg text-on-surface mb-space-sm">More possibilities ahead.</h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant mb-space-lg">
                Details of our upcoming projects will be shared here as they become available.
              </p>
              <Link className="inline-flex items-center gap-space-xs bg-surface-container-highest hover:bg-surface-container-high text-on-surface font-body-sm text-body-sm font-semibold px-space-lg py-3 rounded-lg transition-colors" href="/upcoming">
                <span>Explore Upcoming Projects</span>
                <ArrowRight className="text-base" />
              </Link>
            </div>
            {/* Right Geometric Floral Motif (Derivative of Logo Petals) */}
            <div className="relative w-48 h-48 sm:w-64 sm:h-64 shrink-0 flex items-center justify-center">
              <img src={logoImg} alt="Logo" className="w-full h-full object-contain drop-shadow-sm animate-tick-tock" />
            </div>
          </div>
        </div>
      </section>
      {/* G. DARK CLOSING CONTACT SECTION */}
      <section className="w-full bg-[#1E100E] text-inverse-on-surface py-space-2xl lg:py-space-3xl border-t border-white/5" id="contact-section">
        <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin text-center flex flex-col items-center">
          <span className="font-label-caps text-label-caps uppercase tracking-widest text-primary-fixed-dim font-bold block mb-space-xs">Start a Conversation</span>
          <h2 className="font-display-hero text-display-hero text-surface-container-lowest max-w-3xl mb-space-md">
            Let's find the right property for you.
          </h2>
          <p className="font-body-lg text-body-lg text-surface-container max-w-xl mb-space-xl">
            Speak with MS Properties about your requirements, budget, or a site visit.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-lg mx-auto mb-space-2xl">
            <Link className="w-full sm:w-auto bg-primary-container hover:bg-primary text-on-primary font-body-sm text-xs sm:text-body-sm font-semibold px-4 sm:px-6 py-3 rounded-lg shadow-sm transition-all duration-200 inline-flex items-center justify-center gap-2 text-center" href="/contact">
              <span>Contact Our Team</span>
              <ArrowRight className="text-base" />
            </Link>
            <a className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-surface-container-lowest font-body-sm text-xs sm:text-body-sm font-semibold px-4 sm:px-6 py-3 rounded-lg transition-colors text-center" href="tel:+918341488183">
              <Phone className="text-base text-[#FFB90B] shrink-0" />
              <span className="truncate">Direct Land Desk: 8341488183</span>
            </a>
          </div>
          {/* Quick Office Reference */}
          <div className="p-space-md rounded-xl bg-[#331B17] border border-amber-500/20 inline-flex flex-col sm:flex-row items-center gap-space-md text-xs text-surface-variant max-w-2xl">
            <MapPin className="text-primary-fixed-dim text-lg" />
            <span className="text-center sm:text-left">Mallikarjuna Nagar, Beeramguda, Ameenpur, Patancheruvu, Telangana 502032</span>
          </div>
        </div>
      </section>
      </div>
      </main>
      </div>
    </div>
  );
}
