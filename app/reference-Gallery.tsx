 'use client';
import { useState } from 'react';
import { Camera, MapPin, Sparkles, Filter, X } from 'lucide-react';
const bannerProjectsImg = '/marketing/banner-projects.webp';
const neemFarmlandImg = '/marketing/neem-farmland.webp';
const modernCityImg = '/marketing/modern-city.webp';
const avenueHillsImg = '/marketing/avenue-hills-completed.webp';
const manjeeraHeightsImg = '/marketing/manjeera-neem-heights-completed.webp';
const chandanaVanamImg = '/marketing/chandana-vanam-completed.webp';
const neemBrindavanamImg = '/marketing/neem-brindavanam-completed.webp';
const aboutGateImg = '/marketing/about-gate.webp';

// User uploaded customer event photos
const customerEvent1 = '/marketing/gallery/WhatsApp Image 2026-10-03 at 11.03.34 AM.jpeg';
const customerEvent2 = '/marketing/gallery/WhatsApp Image 2026-10-03 at 11.03.34 AM (1).jpeg';

interface GalleryItem {
  id: string;
  title: string;
  category: 'events' | 'sites' | 'layouts';
  categoryLabel: string;
  image: string;
  date: string;
  location: string;
  bgClass?: string;
  textColor?: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    title: 'MODERN CITY',
    category: 'layouts',
    categoryLabel: 'Project Developments',
    image: modernCityImg,
    date: 'Sangareddy',
    location: 'Zaheerabad',
    bgClass: 'bg-[#7A1C24]',
    textColor: 'text-amber-300'
  },
  {
    id: 'g2',
    title: 'NEEM RUDRAVANAM',
    category: 'layouts',
    categoryLabel: 'Project Developments',
    image: neemFarmlandImg,
    date: 'Zaheerabad NIMZ',
    location: 'Narayankhed',
    bgClass: 'bg-[#C2410C]',
    textColor: 'text-amber-200'
  },
  {
    id: 'g3',
    title: 'AVENUE HILLS',
    category: 'layouts',
    categoryLabel: 'Project Developments',
    image: avenueHillsImg,
    date: 'Patancheru',
    location: 'Sangareddy',
    bgClass: 'bg-[#B45309]',
    textColor: 'text-amber-200'
  },
  {
    id: 'g4',
    title: 'MANJEERA NEEM HEIGHTS',
    category: 'layouts',
    categoryLabel: 'Project Developments',
    image: manjeeraHeightsImg,
    date: 'Sangareddy',
    location: 'Zaheerabad',
    bgClass: 'bg-[#7A1C24]',
    textColor: 'text-amber-300'
  },
  {
    id: 'g5',
    title: 'CHANDANA VANAM',
    category: 'layouts',
    categoryLabel: 'Project Developments',
    image: chandanaVanamImg,
    date: 'Zaheerabad',
    location: 'Sangareddy',
    bgClass: 'bg-[#9A3412]',
    textColor: 'text-amber-200'
  },
  {
    id: 'g6',
    title: 'NEEM BRINDAVANAM',
    category: 'layouts',
    categoryLabel: 'Project Developments',
    image: neemBrindavanamImg,
    date: 'Narayankhed',
    location: 'Sangareddy',
    bgClass: 'bg-[#9C7516]',
    textColor: 'text-amber-200'
  },
  {
    id: 'ce1',
    title: 'EVENT',
    category: 'events',
    categoryLabel: 'Events',
    image: customerEvent1,
    date: 'October 2026',
    location: 'Telangana Office',
    bgClass: 'bg-[#831823]',
    textColor: 'text-orange-200'
  },
  {
    id: 'ce2',
    title: 'EVENT',
    category: 'events',
    categoryLabel: 'Events',
    image: customerEvent2,
    date: 'October 2026',
    location: 'Telangana Layout',
    bgClass: 'bg-[#7C2D12]',
    textColor: 'text-amber-200'
  }
];

export default function Gallery() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [lightboxImage, setLightboxImage] = useState<GalleryItem | null>(null);

  const filteredItems = GALLERY_ITEMS.filter((item) => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased">
      <main className="w-full bg-surface min-h-screen">
        <div className="flex flex-col w-full">
          
          {/* HERO BANNER */}
          <section className="relative w-full py-16 lg:py-24 bg-cover bg-center bg-no-repeat overflow-hidden flex items-center" style={{ backgroundImage: `url(${bannerProjectsImg})` }}>
            <div className="absolute inset-0 bg-gradient-to-r from-red-950/85 via-red-900/75 to-stone-900/70 backdrop-blur-[1px]" />
            <div className="relative z-10 max-w-7xl mx-auto px-margin-mobile lg:px-margin w-full">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-amber-300 font-label-caps text-xs tracking-wider uppercase mb-3 shadow-sm">
                <Camera className="w-4 h-4 text-amber-300" />
                <span className="font-bold">Real Moments • On-Site &amp; Event Photo Archive</span>
              </div>
              <h1 className="font-headline-lg text-4xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md">
                Media &amp; Photo Gallery
              </h1>
              <p className="font-body-lg text-lg text-stone-100 mt-3 max-w-2xl leading-relaxed font-light">
                Explore site visit moments, customer handover events, and ongoing plot developments across our Telangana ventures.
              </p>
            </div>
          </section>

          {/* FILTER BAR */}
          <section className="w-full bg-white border-b border-stone-200 py-4 sticky top-20 z-30 shadow-xs">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full sm:w-auto">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`gallery-filter-button px-4 py-2 rounded-xl text-xs uppercase font-extrabold tracking-wider transition-all cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-red-700 text-white shadow-md'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  All Photos
                </button>
                <button
                  onClick={() => setSelectedCategory('events')}
                  className={`gallery-filter-button px-4 py-2 rounded-xl text-xs uppercase font-extrabold tracking-wider transition-all cursor-pointer ${
                    selectedCategory === 'events'
                      ? 'bg-red-700 text-white shadow-md'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  Events
                </button>
                <button
                  onClick={() => setSelectedCategory('layouts')}
                  className={`gallery-filter-button px-4 py-2 rounded-xl text-xs uppercase font-extrabold tracking-wider transition-all cursor-pointer ${
                    selectedCategory === 'layouts'
                      ? 'bg-red-700 text-white shadow-md'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  Project Developments
                </button>
              </div>

              <div className="text-xs font-bold text-stone-500 self-end sm:self-center">
                Showing {filteredItems.length} photos
              </div>
            </div>
          </section>

          {/* MASONRY / GRID PHOTO SHOWCASE */}
          <section className="w-full py-12 lg:py-16 bg-stone-50">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setLightboxImage(item)}
                    className="group bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 border border-stone-200 cursor-pointer flex flex-col justify-between hover:-translate-y-1.5"
                  >
                    <div className={`relative ${item.category === 'events' ? 'w-full h-auto' : 'h-64'} overflow-hidden`}>
                      <img
                        src={item.image}
                        alt={item.title}
                        className={`w-full ${item.category === 'events' ? 'h-auto object-contain block' : 'h-full object-cover'} group-hover:scale-105 transition-transform duration-700`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 group-hover:opacity-60 transition-opacity" />
                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1 rounded-full bg-stone-900/80 backdrop-blur-md text-amber-300 font-extrabold text-[10px] uppercase tracking-wider">
                          {item.categoryLabel}
                        </span>
                      </div>
                    </div>

                    {item.category !== 'events' && (
                      <div className={`p-6 flex flex-col justify-between flex-1 ${item.bgClass || 'bg-stone-900'} text-white`}>
                        <div>
                          <h3 className="font-headline-sm text-xl font-black text-white leading-snug uppercase tracking-tight">
                            {item.title}
                          </h3>
                        </div>
                        <div className="pt-3 mt-3 border-t border-white/20 flex items-center justify-between text-xs text-stone-200 font-semibold">
                          <div className="flex items-center gap-1.5">
                            <MapPin className={`w-3.5 h-3.5 ${item.textColor || 'text-amber-300'}`} />
                            <span>{item.location}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* LIGHTBOX MODAL */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-fade-in">
          <div className="relative max-w-4xl w-full bg-stone-900 rounded-3xl overflow-hidden shadow-2xl border border-stone-800">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-black/60 text-white hover:bg-red-700 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="h-[65vh] max-h-[550px] w-full bg-black flex items-center justify-center">
              <img
                src={lightboxImage.image}
                alt={lightboxImage.title}
                className="w-full h-full object-contain"
              />
            </div>
            {lightboxImage.category !== 'events' && (
              <div className="p-6 bg-stone-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-stone-800">
                <div>
                  <span className="text-xs uppercase font-extrabold text-amber-400 tracking-wider block mb-1">
                    {lightboxImage.categoryLabel} • {lightboxImage.location}
                  </span>
                  <h3 className="text-xl font-bold text-white">{lightboxImage.title}</h3>
                </div>
                <span className="text-xs font-mono text-stone-400">{lightboxImage.date}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
