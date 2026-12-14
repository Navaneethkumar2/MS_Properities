import Link from 'next/link';
import { 
  Building, MapPin, CheckCircle, MessagesSquare, Handshake, Check, Trees, 
  TrendingUp, ArrowRight, Phone, Store, PhoneCall, CalendarDays, Users, 
  BadgeCheck, Home, ShieldCheck, Target, Award, Compass, Sparkles, ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { useState, useEffect } from 'react';
const bannerAboutImg = '/marketing/banner-about.webp';
const mdPhotoImg = '/marketing/md-photo.png';
const nageswariPhotoImg = '/marketing/nageswari.jpeg';
const aboutLocationImg = '/marketing/about-location.webp';
import { PROJECTS_DATA } from './public-projects-data';

export default function About() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      triggerSlideChange((prev) => (prev + 1) % PROJECTS_DATA.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const triggerSlideChange = (newSlideCalc: (prev: number) => number) => {
    setIsFading(true);
    setTimeout(() => {
      setCurrentSlide(newSlideCalc);
      setIsFading(false);
    }, 300);
  };

  const nextSlide = () => {
    triggerSlideChange((prev) => (prev + 1) % PROJECTS_DATA.length);
  };

  const prevSlide = () => {
    triggerSlideChange((prev) => (prev - 1 + PROJECTS_DATA.length) % PROJECTS_DATA.length);
  };

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased">
      <main className="w-full bg-surface">
        <div className="flex flex-col w-full">

          {/* 1. HERO SECTION */}
          <section className="relative w-full py-16 lg:py-24 bg-cover bg-center bg-no-repeat overflow-hidden flex items-center" style={{ backgroundImage: `url(${bannerAboutImg})` }}>
            <div className="absolute inset-0 bg-gradient-to-r from-red-950/85 via-red-900/75 to-stone-900/70 backdrop-blur-[1px]" />
            <div className="relative z-10 max-w-7xl mx-auto px-margin-mobile lg:px-margin w-full">
              <div className="flex items-center gap-2 mb-3 bg-white/15 backdrop-blur-md px-3.5 py-1 rounded-full w-fit border border-white/20 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="font-label-caps text-xs uppercase tracking-widest text-amber-300 font-bold">MS Properties · Advisory &amp; Firm</span>
              </div>
              <h1 className="font-headline-lg text-4xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md">
                About Our Company
              </h1>
              <p className="font-body-lg text-lg text-stone-100 mt-3 max-w-2xl leading-relaxed font-light">
                Building trust and delivering value in Telangana's real estate growth corridors.
              </p>
            </div>
          </section>

          {/* 2. OUR STORY — 6 YEARS OF MS PROPERTIES */}
          <section className="relative w-full bg-white py-12 lg:py-16 border-b border-stone-100">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-block w-8 h-1 bg-red-700 rounded-full" />
                <span className="font-label-caps text-xs uppercase text-red-700 font-extrabold tracking-widest">Our Legacy</span>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-headline-lg text-3xl lg:text-4xl font-black text-stone-900 tracking-tight">
                    OUR STORY — <span className="text-red-700">6 YEARS OF MS PROPERTIES</span>
                  </h2>
                  <p className="font-body-lg text-base text-stone-700 leading-relaxed">
                    MS Properties began with a singular vision: to make land ownership an achievable and transparent milestone for every individual and family in Telangana. Over the past 6 years, we have grown into one of the region's most trusted real estate advisory and development firms.
                  </p>
                  <p className="font-body-lg text-base text-stone-700 leading-relaxed">
                    By focusing on strategic territorial corridors like Sangareddy, NIMZ Zaheerabad, Patancheru, and Narayankhed, we curate DTCP-approved layouts and high-value managed farmlands that guarantee genuine growth, clear documentation, and enduring value.
                  </p>
                </div>

                {/* 4 Impact Stat Cards */}
                <div className="lg:col-span-5 grid grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/70 text-center">
                    <span className="text-3xl lg:text-4xl font-black text-red-700 block mb-1">6+</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-700">Years Experience</span>
                  </div>
                  <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/70 text-center">
                    <span className="text-3xl lg:text-4xl font-black text-stone-900 block mb-1">3,000+</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-700">Happy Families</span>
                  </div>
                  <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/70 text-center">
                    <span className="text-3xl lg:text-4xl font-black text-red-700 block mb-1">5 Lakh+</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-700">Sq.Yds Developed</span>
                  </div>
                  <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/70 text-center">
                    <span className="text-3xl lg:text-4xl font-black text-stone-900 block mb-1">6</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-700">Prime Projects</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. OUR JOURNEY / TIMELINE */}
          <section className="w-full bg-stone-50 py-12 lg:py-16 border-b border-stone-200">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="font-label-caps text-xs uppercase text-red-700 font-extrabold tracking-widest block mb-1">Milestones &amp; Evolution</span>
                <h2 className="font-headline-lg text-3xl lg:text-4xl font-black text-stone-900">OUR JOURNEY / TIMELINE</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-sm relative flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-amber-600 bg-amber-100 px-2.5 py-1 rounded-full uppercase">2018 - Inception</span>
                    <h3 className="font-headline-sm text-lg font-bold text-stone-900 mt-3 mb-2">Foundation Laid</h3>
                    <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Started with a commitment to bring clear property titles and transparent transactions to Telangana plot buyers.</p>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-sm relative flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-red-600 bg-red-100 px-2.5 py-1 rounded-full uppercase">2020 - Expansion</span>
                    <h3 className="font-headline-sm text-lg font-bold text-stone-900 mt-3 mb-2">Sangareddy &amp; NIMZ Corridor</h3>
                    <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Acquired and developed flagship residential DTCP layouts near industrial and highway nodes.</p>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-sm relative flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-amber-600 bg-amber-100 px-2.5 py-1 rounded-full uppercase">2022 - Innovation</span>
                    <h3 className="font-headline-sm text-lg font-bold text-stone-900 mt-3 mb-2">Managed Farmland Venturing</h3>
                    <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Introduced Nilgiri &amp; Sandalwood managed farmland ventures like Neem Rudravanam with 100% buyback support.</p>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-sm relative flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full uppercase">2024+ - Present</span>
                    <h3 className="font-headline-sm text-lg font-bold text-stone-900 mt-3 mb-2">3000+ Happy Families</h3>
                    <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Crossed 5 Lakh+ Sq.Yds of land developments with 6 landmark completed and active ventures.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. CHAIRPERSON'S MESSAGE */}
          <section className="w-full bg-gradient-to-b from-amber-50/50 via-white to-stone-50 py-8 lg:py-12 relative overflow-hidden border-b border-amber-200/60">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                
                {/* Left: Chairperson Message Content */}
                <div className="lg:col-span-7 lg:order-1 order-2 relative pr-0 lg:pr-6">
                  <div className="flex flex-col gap-1 mb-3">
                    <span className="font-label-caps text-xs uppercase text-red-700 font-extrabold tracking-widest">Leadership Vision</span>
                    <h2 className="font-headline-lg text-2xl lg:text-3xl font-black text-stone-900">
                      Message from Our Chairperson
                    </h2>
                  </div>
                  
                  <div className="space-y-4 text-stone-700 font-normal leading-relaxed text-base font-serif">
                    <p>
                      <span className="text-red-700 text-3xl font-bold">I</span> have always believed that owning a piece of land should be an achievable dream for everyone. This belief became one of the reasons behind starting MS Properties — to create thoughtfully planned property opportunities at affordable prices, without compromising on trust and quality.
                    </p>
                    <p>
                      Through MS Properties, I want to make property ownership more accessible and meaningful for our customers. For me, it is not just about developing properties; it is about understanding people’s aspirations, earning their trust, and helping them take a confident step towards their future.
                    </p>
                    <p className="text-red-700 font-bold italic text-base mt-3 tracking-wide bg-amber-50 p-3 rounded-xl border-l-4 border-red-700">
                      "Our journey is built on a simple promise — to grow together with the people who place their trust in us."
                    </p>
                  </div>
                </div>

                {/* Right: Chairperson Portrait Card */}
                <div className="lg:col-span-5 lg:order-2 order-1 flex justify-center lg:justify-end">
                  <div className="relative w-full max-w-sm aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl group border-2 border-amber-300/60">
                    <img 
                      src={nageswariPhotoImg} 
                      alt="L. Nageswari" 
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out object-top" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute bottom-0 left-0 w-full p-6 sm:p-8 flex flex-col justify-end">
                      <h3 className="font-serif text-2xl sm:text-3xl text-white mb-1.5 tracking-wide drop-shadow-md">
                        L. Nageswari
                      </h3>
                      <p className="font-label-caps uppercase tracking-[0.15em] text-amber-400 text-[10px] sm:text-xs font-bold drop-shadow-sm mb-4">
                        Chairperson
                      </p>
                      <div className="w-12 h-0.5 bg-gradient-to-r from-red-600 to-transparent mb-4" />
                      <p className="text-stone-200 font-light text-xs sm:text-sm italic leading-relaxed drop-shadow-sm">
                        "I believe the dream of owning land should be within reach for everyone."
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* 5. MD'S MESSAGE + PHOTO */}
          <section className="w-full bg-gradient-to-b from-white via-amber-50/40 to-stone-50 py-8 lg:py-12 relative overflow-hidden border-b border-stone-200">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                
                {/* Left: MD Message Content */}
                <div className="lg:col-span-7 relative pl-0 lg:pl-6 order-2 lg:order-1">
                  <div className="flex flex-col gap-1 mb-3">
                    <span className="font-label-caps text-xs uppercase text-red-700 font-extrabold tracking-widest">Leadership Vision</span>
                    <h2 className="font-headline-lg text-2xl lg:text-3xl font-black text-stone-900">
                      Message from Our Managing Director
                    </h2>
                  </div>
                  
                  <div className="space-y-4 text-stone-700 font-normal leading-relaxed text-base font-serif">
                    <p>
                      <span className="text-red-700 text-3xl font-bold">I</span> believe that the opportunity to own land should be accessible to everyone. Every customer deserves the same respect, trust, and opportunity. Our vision is to make land ownership more affordable and accessible by offering quality plots at thoughtfully planned prices, helping more people take a meaningful step towards securing their future.
                    </p>
                    <p>
                      MS Property began with a simple vision—to make land ownership more accessible and meaningful for every customer. What started as a small step in the real estate industry has grown steadily over the past six years through trust, customer relationships, and a commitment to delivering quality opportunities at affordable prices.
                    </p>
                    <p className="text-red-700 font-bold italic text-base mt-3 tracking-wide bg-amber-50 p-3 rounded-xl border-l-4 border-red-700">
                      "Today, MS Properties stands as a testament to that vision."
                    </p>
                  </div>
                </div>

                {/* Right: MD Portrait Card */}
                <div className="lg:col-span-5 flex justify-center lg:justify-end order-1 lg:order-2">
                  <div className="relative w-full max-w-sm aspect-[4/5] rounded-2xl overflow-hidden shadow-xl group border-2 border-amber-300/60">
                    <img 
                      src={mdPhotoImg} 
                      alt="L. Manoj Kumar Reddy" 
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute bottom-0 left-0 w-full p-6 sm:p-8 flex flex-col justify-end">
                      <h3 className="font-serif text-2xl sm:text-3xl text-white mb-1.5 tracking-wide drop-shadow-md">
                        L. Manoj Kumar Reddy
                      </h3>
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

          {/* 5. BUILT ON TRUST. DRIVEN BY PURPOSE. */}
          <section className="w-full bg-red-900 text-white py-12 lg:py-16 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin text-center relative z-10">
              <span className="font-label-caps text-xs uppercase text-amber-300 font-extrabold tracking-widest block mb-2">Pillars of MS Properties</span>
              <h2 className="font-headline-lg text-3xl lg:text-5xl font-black text-white tracking-tight mb-4">
                BUILT ON TRUST. DRIVEN BY PURPOSE.
              </h2>
              <p className="font-body-lg text-stone-100 max-w-3xl mx-auto leading-relaxed">
                We measure our success not just by the acres we develop, but by the confidence and financial security our customers gain through every plot purchase.
              </p>
            </div>
          </section>

          {/* 6. OUR CORE COMMITMENTS */}
          <section className="w-full bg-white py-12 lg:py-16 border-b border-stone-100">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="font-label-caps text-xs uppercase text-red-700 font-extrabold tracking-widest">Guiding Principles</span>
                <h2 className="font-headline-lg text-3xl font-black text-stone-900 mt-1">OUR CORE COMMITMENTS</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-stone-50 border border-stone-200/80 p-6 rounded-2xl shadow-xs hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-700 mb-4">
                    <MessagesSquare className="text-xl" />
                  </div>
                  <h3 className="font-headline-sm text-base font-bold text-stone-900 mb-2">Clear Communication</h3>
                  <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Direct, transparent answers without ambiguity. We communicate facts plainly, ensuring you have all details.</p>
                </div>

                <div className="bg-stone-50 border border-stone-200/80 p-6 rounded-2xl shadow-xs hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-700 mb-4">
                    <Users className="text-xl" />
                  </div>
                  <h3 className="font-headline-sm text-base font-bold text-stone-900 mb-2">Personalized Assistance</h3>
                  <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Aligning options to your exact budget and location criteria tailored strictly to your individual needs.</p>
                </div>

                <div className="bg-stone-50 border border-stone-200/80 p-6 rounded-2xl shadow-xs hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-700 mb-4">
                    <BadgeCheck className="text-xl" />
                  </div>
                  <h3 className="font-headline-sm text-base font-bold text-stone-900 mb-2">Transparent Dealings</h3>
                  <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Authentic project specifications and realistic timelines. Every layout dimension and legal aspect is verified.</p>
                </div>

                <div className="bg-stone-50 border border-stone-200/80 p-6 rounded-2xl shadow-xs hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-700 mb-4">
                    <Handshake className="text-xl" />
                  </div>
                  <h3 className="font-headline-sm text-base font-bold text-stone-900 mb-2">Continued Support</h3>
                  <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Dedicated assistance from first enquiry to registration. We stand beside you throughout the documentation process.</p>
                </div>
              </div>
            </div>
          </section>

          {/* 7. WHO WE BUILD FOR */}
          <section className="w-full bg-stone-50 py-12 lg:py-16 border-b border-stone-200">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="max-w-3xl mb-10">
                <span className="font-label-caps text-xs uppercase text-red-700 font-extrabold tracking-widest">Client Focus</span>
                <h2 className="font-headline-lg text-3xl font-black text-stone-900 mt-1">WHO WE BUILD FOR</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-sm flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-700">
                      <Home className="text-xl" />
                    </div>
                    <h3 className="font-headline-sm text-lg font-bold text-stone-900">Homebuilders &amp; Families</h3>
                  </div>
                  <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Individuals exploring property for future home construction or legacy assets with peaceful living environments and civic infrastructure.</p>
                </div>

                <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-sm flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-700">
                      <Trees className="text-xl" />
                    </div>
                    <h3 className="font-headline-sm text-lg font-bold text-stone-900">Agricultural &amp; Farmland Buyers</h3>
                  </div>
                  <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Buyers seeking agricultural land or managed farmland with organic plantations and long-term timber yields.</p>
                </div>

                <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-sm flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-700">
                      <TrendingUp className="text-xl" />
                    </div>
                    <h3 className="font-headline-sm text-lg font-bold text-stone-900">Corridor Investors</h3>
                  </div>
                  <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Investors considering strategic land opportunities along growth corridors (NH-65, NIMZ Zaheerabad, RRR).</p>
                </div>

                <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-sm flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-700">
                      <Store className="text-xl" />
                    </div>
                    <h3 className="font-headline-sm text-lg font-bold text-stone-900">Property Owners &amp; Sellers</h3>
                  </div>
                  <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Owners seeking professional property buying/selling assistance with fair market valuations and authentic matching.</p>
                </div>
              </div>
            </div>
          </section>

          {/* 8. WHAT WE DEVELOP */}
          <section className="w-full bg-white py-12 lg:py-16 border-b border-stone-100">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="font-label-caps text-xs uppercase text-red-700 font-extrabold tracking-widest">Our Expertise</span>
                <h2 className="font-headline-lg text-3xl font-black text-stone-900 mt-1">WHAT WE DEVELOP</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200/80 flex flex-col justify-between">
                  <div>
                    <span className="font-label-caps text-xs font-bold text-red-700 uppercase tracking-widest block mb-2">Category 01</span>
                    <h3 className="font-headline-sm text-xl font-bold text-stone-900 mb-2">DTCP Open Plots</h3>
                    <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Fully approved residential open plots with wide BT roads, electricity, underground drainage, and grand entrance arches.</p>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200/80 flex flex-col justify-between">
                  <div>
                    <span className="font-label-caps text-xs font-bold text-red-700 uppercase tracking-widest block mb-2">Category 02</span>
                    <h3 className="font-headline-sm text-xl font-bold text-stone-900 mb-2">Managed Farmlands</h3>
                    <p className="font-body-sm text-xs text-stone-600 leading-relaxed">High-return timber &amp; fruit plantations (Nilgiri white wood, Sandalwood, Neem) maintained with drip irrigation and 24/7 security.</p>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200/80 flex flex-col justify-between">
                  <div>
                    <span className="font-label-caps text-xs font-bold text-red-700 uppercase tracking-widest block mb-2">Category 03</span>
                    <h3 className="font-headline-sm text-xl font-bold text-stone-900 mb-2">Highway Commercial Land</h3>
                    <p className="font-body-sm text-xs text-stone-600 leading-relaxed">Strategic land parcels along NH-65 and the Regional Ring Road curated specifically for enterprise logistics and future appreciation.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 9. OUR PROJECTS (CAROUSEL / SLIDER) */}
          <section className="w-full bg-stone-900 text-white py-14 lg:py-20 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                <div>
                  <span className="font-label-caps text-xs uppercase text-amber-400 font-extrabold tracking-widest block mb-1">Portfolio Showcase</span>
                  <h2 className="font-headline-lg text-3xl lg:text-4xl font-black text-white">OUR PROJECTS</h2>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={prevSlide}
                    aria-label="Previous project"
                    className="portfolio-control portfolio-control-previous"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button 
                    onClick={nextSlide}
                    aria-label="Next project"
                    className="portfolio-control portfolio-control-next"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Slider Component */}
              <div className="relative rounded-3xl overflow-hidden bg-stone-800 border border-stone-700 shadow-2xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                  <div className="lg:col-span-7 h-[300px] lg:h-[450px] relative overflow-hidden">
                    <img 
                      src={PROJECTS_DATA[currentSlide].headerImage} 
                      alt={PROJECTS_DATA[currentSlide].title} 
                      className={`w-full h-full object-cover transition-all duration-500 ease-in-out ${
                        isFading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
                      }`}
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3.5 py-1 rounded-full bg-red-700 text-white font-extrabold text-xs uppercase tracking-wider shadow">
                        {PROJECTS_DATA[currentSlide].badge}
                      </span>
                    </div>
                  </div>
                  <div className={`lg:col-span-5 p-8 lg:p-10 flex flex-col justify-between transition-all duration-300 ease-in-out ${
                    isFading ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
                  }`}>
                    <div>
                      <span className="text-xs uppercase text-amber-400 font-extrabold tracking-widest block mb-1">
                        {PROJECTS_DATA[currentSlide].subTitle}
                      </span>
                      <h3 className="text-3xl font-black text-white mb-2">
                        {PROJECTS_DATA[currentSlide].title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs font-semibold text-stone-300 mb-4">
                        <MapPin className="w-4 h-4 text-amber-400" />
                        <span>{PROJECTS_DATA[currentSlide].location}</span>
                      </div>
                      <p className="text-sm text-stone-300 leading-relaxed mb-6">
                        {PROJECTS_DATA[currentSlide].tagline}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-stone-700 flex items-center justify-between">
                      <span className="text-lg font-black text-white">
                        {PROJECTS_DATA[currentSlide].priceTag}
                      </span>
                      <Link 
                        href={`/projects/${PROJECTS_DATA[currentSlide].id}`}
                        className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>View Project</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 10. VISION & MISSION */}
          <section className="w-full bg-white py-12 lg:py-16 border-b border-stone-100">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-8 rounded-3xl bg-stone-50 border border-stone-200/80 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-700 mb-6">
                      <Compass className="text-2xl" />
                    </div>
                    <span className="font-label-caps text-xs uppercase text-red-700 font-extrabold tracking-widest block mb-1">Our Purpose</span>
                    <h3 className="font-headline-lg text-2xl font-black text-stone-900 mb-4">OUR VISION</h3>
                    <p className="font-body-md text-sm text-stone-700 leading-relaxed">
                      To be Telangana’s most trusted real estate brand, recognized for introducing legally sound, value-backed open plot ventures and managed farmlands that empower families and investors to build generational wealth.
                    </p>
                  </div>
                </div>

                <div className="p-8 rounded-3xl bg-stone-50 border border-stone-200/80 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-800 mb-6">
                      <Target className="text-2xl" />
                    </div>
                    <span className="font-label-caps text-xs uppercase text-amber-800 font-extrabold tracking-widest block mb-1">Our Philosophy</span>
                    <h3 className="font-headline-lg text-2xl font-black text-stone-900 mb-4">OUR MISSION</h3>
                    <p className="font-body-md text-sm text-stone-700 leading-relaxed">
                      To deliver high-grade plotted developments with 100% title clarity, complete transparency, and comprehensive client assistance from site visits to registration.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 11. COMPANY MILESTONES */}
          <section className="w-full bg-stone-50 py-12 lg:py-16 border-b border-stone-200">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="font-label-caps text-xs uppercase text-red-700 font-extrabold tracking-widest">Achievements</span>
                <h2 className="font-headline-lg text-3xl font-black text-stone-900 mt-1">COMPANY MILESTONES</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
                  <Award className="w-8 h-8 text-red-700 mx-auto mb-3" />
                  <span className="text-3xl font-black text-stone-900 block mb-1">6+</span>
                  <span className="text-xs font-bold uppercase text-stone-600">Years of Growth</span>
                </div>
                <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
                  <Users className="w-8 h-8 text-amber-600 mx-auto mb-3" />
                  <span className="text-3xl font-black text-stone-900 block mb-1">3,000+</span>
                  <span className="text-xs font-bold uppercase text-stone-600">Customers Served</span>
                </div>
                <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
                  <Building className="w-8 h-8 text-red-700 mx-auto mb-3" />
                  <span className="text-3xl font-black text-stone-900 block mb-1">6</span>
                  <span className="text-xs font-bold uppercase text-stone-600">Ventures Completed</span>
                </div>
                <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
                  <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto mb-3" />
                  <span className="text-3xl font-black text-stone-900 block mb-1">100%</span>
                  <span className="text-xs font-bold uppercase text-stone-600">Title Transparency</span>
                </div>
              </div>
            </div>
          </section>

          {/* 12. CONTACT / CTA */}
          <section className="relative w-full bg-gradient-to-br from-stone-900 via-red-950 to-stone-900 text-white py-16 lg:py-20 overflow-hidden shadow-2xl">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
                <div className="lg:col-span-7 flex flex-col gap-space-md">
                  <div className="flex items-center gap-space-xs">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                    <span className="font-label-caps text-xs uppercase tracking-widest text-amber-300 font-extrabold">Connect With Associates</span>
                  </div>
                  <h2 className="font-headline-lg text-3xl lg:text-5xl font-black text-white leading-tight">
                    "Your Property, Your Future, Our Commitment."
                  </h2>
                  <p className="font-body-lg text-base text-stone-200 max-w-xl leading-relaxed font-light">
                    Have questions regarding site boundaries, survey numbers, or upcoming layout options? Speak directly with our advisory desk to schedule an in-person review or field visit.
                  </p>
                  <div className="flex flex-wrap items-center gap-space-md pt-space-sm">
                    <Link className="bg-red-600 hover:bg-red-700 text-white font-body-sm text-sm font-bold px-7 py-3.5 rounded-xl shadow-lg hover:shadow-red-900/40 transition-all duration-200 inline-flex items-center gap-2" href="/contact">
                      <span>Talk to Our Team</span>
                      <ArrowRight className="text-base" />
                    </Link>
                    <a className="bg-white/10 hover:bg-white/20 text-white font-body-sm text-sm font-bold px-6 py-3.5 rounded-xl border border-white/20 transition-all duration-200 inline-flex items-center gap-2" href="tel:8341488183">
                      <Phone className="text-base text-amber-300" />
                      <span>Call 8341488183</span>
                    </a>
                  </div>
                </div>
                <div className="lg:col-span-5 flex flex-col gap-space-md bg-white/10 border border-white/15 p-space-lg rounded-2xl backdrop-blur-md">
                  <div className="flex items-center gap-space-sm text-amber-300">
                    <Store className="text-2xl" />
                    <span className="font-headline-sm text-xl font-bold text-white">Office Location</span>
                  </div>
                  <div className="flex flex-col gap-space-xs font-body-sm text-sm text-stone-200">
                    <p className="leading-relaxed">
                      Mallikarjuna Nagar, Beeramguda, Ameenpur, Patancheruvu, Telangana
                    </p>
                    <p className="text-xs text-amber-300 font-semibold">
                      Direct Land Advisory &amp; Documentation Desk
                    </p>
                  </div>
                  <div className="pt-space-xs flex items-center justify-between border-t border-white/10">
                    <div className="flex flex-col">
                      <span className="font-label-caps text-xs text-stone-300 uppercase font-medium">Operational Hours</span>
                      <span className="font-body-sm text-sm text-white font-bold">Wed - Mon: 10 AM – 7 PM</span>
                    </div>
                    <a className="inline-flex items-center gap-1.5 text-amber-300 hover:text-white font-body-sm text-sm font-bold transition-colors" href="tel:8341488183">
                      <span>8341488183</span>
                      <PhoneCall className="text-sm" />
                    </a>
                  </div>
                  <div className="w-full h-32 bg-cover bg-center rounded-xl overflow-hidden mt-space-xs border border-white/20" style={{backgroundImage: "url(" + aboutLocationImg + ")"}} />
                </div>
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}

