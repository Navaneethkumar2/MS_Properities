const modernCityImg = '/marketing/modern-city.webp';
const neemRudravanamImg = '/marketing/neem-rudravanam.webp';
const modernCityInfraImg = '/marketing/modern-city-infra.webp';
const modernCityLocationImg = '/marketing/modern-city-location.webp';
const neemInfraImg = '/marketing/neem-infra.webp';
const neemLocationImg = '/marketing/neem-location.webp';
const neemBrindavanamImg = '/marketing/neem-brindavanam-completed.webp';
const manjeeraNeemHeightsImg = '/marketing/manjeera-neem-heights-completed.webp';
const chandanaVanamImg = '/marketing/chandana-vanam-completed.webp';
const avenueHillsImg = '/marketing/avenue-hills-completed.webp';
const upcomingVentureImg = '/marketing/upcoming-venture.webp';

export interface ProjectBrochure {
  id: string;
  title: string;
  subTitle: string;
  developer: string;
  location: string;
  category: string;
  status: 'ongoing' | 'completed' | 'upcoming';
  badge: string;
  priceTag: string;
  priceSub: string;
  teluguPrice: string;
  bannerBg: string;
  bottomBarBg: string;
  bottomBtnColor: string;
  headerImage: string;
  infraImage: string;
  locationImage: string;
  brochureUrl: string;
  tagline: string;
  detailsFooterText: string;
  highlights: string[];
  projectHighlights: string[];
  amenities: string[];
  fullPaymentPlan?: { label: string; amount: string }[];
  installmentPlan?: { label: string; amount: string }[];
  offers?: string[];
  surroundingHubs: string[];
  teluguLabels: string[];
}

export const PROJECTS_DATA: ProjectBrochure[] = [
  {
    id: 'modern-city',
    title: 'MODERN CITY',
    subTitle: 'NIMZ @ Zaheerabad',
    developer: 'Modern Space Properties Pvt. Ltd.',
    location: 'Zaheerabad, NH-65 Mumbai Highway Corridor, Telangana',
    category: 'DTCP Approved Layout',
    status: 'ongoing',
    badge: 'DTCP Approved Layout',
    priceTag: 'Rs: 4,500/-',
    priceSub: 'per Sq. Yard',
    teluguPrice: 'Only Rs: 4500/- per Sq.Yard • EMI Facility Available',
    bannerBg: 'from-amber-950/90 via-amber-900/60 to-black/80',
    bottomBarBg: 'bg-stone-900 text-white border-t-2 border-amber-500/30',
    bottomBtnColor: 'bg-amber-400 hover:bg-amber-300 text-stone-950 font-black',
    headerImage: modernCityImg,
    infraImage: modernCityInfraImg,
    locationImage: neemLocationImg,
    brochureUrl: '/modern-city-brochure.pdf',
    tagline: 'National Investment and Manufacturing Zone – Zaheerabad',
    detailsFooterText: 'DTCP Approved Layouts | 40 & 30 Feet Black Top Roads | EMI Available',
    highlights: [
      'DTCP Approved layouts',
      '40 & 30 Feet wide Black Top Road',
      'Layout 100% as per Vasthu',
      'Electricity with Transformer & Street Lights',
      'Underground Drainage system',
      'Grand Entrance Arch with 24x7 Security',
      'Avenue Plantation throughout layout',
      'Underground Water Pipeline to each plot',
      'Children Play area and Park',
      'Kerbing Stone & Wire Fencing Poles'
    ],
    projectHighlights: [
      'NIMZ Project Proximity',
      'Zaheerabad Town (5 Mins)',
      'NH-65 Mumbai Highway Touch',
      'MRF Company & PepsiCo Hub',
      'WOXSEN University & IIT Hyderabad (Kandi)',
      'Regional Ring Road (RRR) Connectivity',
      'Sangameswara & Sri Dattagiri Maharaj Temples'
    ],
    amenities: [
      'Black Top Road',
      'Avenue Plantation',
      'Electricity Poles',
      'Borewell & Water Pipeline',
      '100% Vasthu Compliant',
      'Children Play Area',
      'Grand Entrance Arch',
      'Kerbing Stones'
    ],
    surroundingHubs: [
      'NIMZ', 'SEZ', 'A.P. Tourism Resort', 'Kohir X Road', 'Export Corridor',
      'WOXSEN School of Business', 'Educational Hub', 'Industrial Hub', 'Sadasivapet Road',
      'Taj Dhaba', 'MRF', 'PepsiCo', 'TFC (True Fortune Commercial)', 'Tandur Pet',
      'Kondapur', 'Mallepally', 'Vikarabad Road', 'Malyapur Road', 'Sangareddy Road',
      'DVR College', 'Kandi', 'MNR Medical College', 'Toshiba', 'Outer Ring Road',
      'Regional Ring Road', 'Patancheru'
    ],
    teluguLabels: [
      'Kohir X Road', 'Export Corridor', 'Educational Hub',
      'Industrial Hub', 'Sadashivpet Road', 'Taj Dhaba',
      'True Fortune Commercial', 'Tandurpet', 'Kondapur',
      'Mallepally', 'Proposed Regional Ring Road', 'Kandi'
    ]
  },
  {
    id: 'neem-rudravanam',
    title: 'NEEM RUDRAVANAM',
    subTitle: 'Nilgiri White Wood Farms – Narayankhed',
    developer: 'MS Properties',
    location: 'Narayankhed, Sangareddy District, Telangana',
    category: 'Managed Farmland',
    status: 'ongoing',
    badge: 'Nilgiri White Wood Farms',
    priceTag: '₹1,000/-',
    priceSub: 'per Sq. Yard',
    teluguPrice: 'Only ₹1,000/- per Sq.Yard • 1 Out of 6 Plots Lucky Draw Offer',
    bannerBg: 'from-emerald-950/90 via-emerald-900/60 to-black/80',
    bottomBarBg: 'bg-emerald-950 text-white border-t-2 border-emerald-500/30',
    bottomBtnColor: 'bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-black',
    headerImage: neemRudravanamImg,
    infraImage: neemInfraImg,
    locationImage: modernCityLocationImg,
    brochureUrl: '/neem-rudravanam-brochure.pdf',
    tagline: 'A Greener Today, A Better Tomorrow – 100 Nilgiri Trees Free per Plot',
    detailsFooterText: '1 Gunta (121 Sq. Yds) | 60:40 Crop Revenue Share | 13-Month EMI Available',
    highlights: [
      '25 Feet Roads & Gravel Tracks',
      'Layout 100% as per Vasthu',
      'Grand Entrance Gate & Transformer',
      'Borewell & Drip Irrigation System',
      'Nilgiri White Wood Plantation (100 Trees Free per 121 Sq.Yd Plot)',
      'Poles & Wire Fencing with CCTV Surveillance',
      '60:40 Revenue Share (60% to Customer / 40% to Company for Maintenance after 3-4 yrs)',
      'Full Payment Benefit: ₹10,00,000 Insurance Policy Free',
      '1 Out of Every 6 Plots Lucky Draw Offer'
    ],
    projectHighlights: [
      'Rudravanam Village (1 KM)',
      'Narayankhed Town (5 KM)',
      'National Highway 161 (NH-161) Touch',
      'Kappad Junction & Rajkode',
      'Jharasangam Temple Hub',
      'NIMZ Zaheerabad & WOXSEN University Belt',
      'IIT Hyderabad (Kandi) & Sangareddy'
    ],
    amenities: [
      '25 Ft Gravel Roads',
      '100 Nilgiri Trees / Plot',
      'Drip Irrigation',
      'CCTV & Security',
      'Wire Fencing',
      'Borewell Water',
      'Transformer Power',
      '60:40 Yield Share'
    ],
    offers: [
      '₹10,000/month × 13 Months EMI Facility Available',
      'Free ₹10 Lakh Insurance Policy on Full Payment',
      '100 Free Nilgiri Trees per 121 Sq.Yd Plot in Narayankhed'
    ],
    fullPaymentPlan: [
      { label: '1 Gunta (121 Sq. Yds) PRICE', amount: '₹1,20,000/-' },
      { label: 'Booking Amount', amount: '₹20,000/-' },
      { label: 'Balance Amount', amount: '₹1,00,000/-' },
      { label: 'TOTAL FULL PAYMENT', amount: '₹1,20,000/-' }
    ],
    installmentPlan: [
      { label: '1 Gunta (121 Sq. Yds) PRICE', amount: '₹1,50,000/-' },
      { label: 'Booking Amount', amount: '₹20,000/-' },
      { label: '13 MONTHS EMI (₹10,000 × 13)', amount: '₹1,30,000/-' },
      { label: 'TOTAL INSTALLMENT AMOUNT', amount: '₹1,50,000/-' }
    ],
    surroundingHubs: [
      'Rudravanam Village', 'Narayankhed Town', 'NH-161 Highway', 'Kappad Junction',
      'Rajkode', 'Jharasangam', 'NIMZ Zaheerabad', 'WOXSEN University', 'Sangareddy',
      'IIT Hyderabad (Kandi)', 'Regional Ring Road (ORR)', 'Patancheru', 'BHEL Junction',
      'Kamkole Junction', 'Sadashivpet'
    ],
    teluguLabels: [
      'Rudravanam Village (1 KM)', 'Narayankhed Town (5 KM)', 'National Highway 161 (NH-161)',
      'Sangareddy District', '100 Nilgiri Trees per Plot', '1 Out of 6 Plots Lucky Draw'
    ]
  },
  {
    id: 'neem-brindavanam',
    title: 'NEEM BRINDAVANAM',
    subTitle: 'Managed Farmland & Plantation',
    developer: 'MS Properties',
    location: 'Sangareddy District, Telangana',
    category: 'Completed Farmland Project',
    status: 'completed',
    badge: 'Completed',
    priceTag: 'Completed',
    priceSub: '100% Allotted',
    teluguPrice: 'Successfully Delivered Project',
    bannerBg: 'from-stone-950/90 via-stone-900/60 to-black/80',
    bottomBarBg: 'bg-stone-950 text-white border-t border-white/10',
    bottomBtnColor: 'bg-stone-800 text-white',
    headerImage: neemBrindavanamImg,
    infraImage: neemBrindavanamImg,
    locationImage: neemBrindavanamImg,
    brochureUrl: '#',
    tagline: 'Completed Venture',
    detailsFooterText: 'Completed',
    highlights: [],
    projectHighlights: [],
    amenities: [],
    surroundingHubs: [],
    teluguLabels: []
  },
  {
    id: 'manjeera-neem-heights',
    title: 'MANJEERA NEEM HEIGHTS',
    subTitle: 'Residential Plotted Layout',
    developer: 'MS Properties',
    location: 'Manjeera Belt, Sangareddy, Telangana',
    category: 'Completed Open Plots',
    status: 'completed',
    badge: 'Completed',
    priceTag: 'Completed',
    priceSub: '100% Allotted',
    teluguPrice: 'Successfully Delivered Project',
    bannerBg: 'from-stone-950/90 via-stone-900/60 to-black/80',
    bottomBarBg: 'bg-stone-950 text-white border-t border-white/10',
    bottomBtnColor: 'bg-stone-800 text-white',
    headerImage: manjeeraNeemHeightsImg,
    infraImage: manjeeraNeemHeightsImg,
    locationImage: manjeeraNeemHeightsImg,
    brochureUrl: '#',
    tagline: 'Completed Venture',
    detailsFooterText: 'Completed',
    highlights: [],
    projectHighlights: [],
    amenities: [],
    surroundingHubs: [],
    teluguLabels: []
  },
  {
    id: 'chandana-vanam',
    title: 'CHANDANA VANAM',
    subTitle: 'Sandalwood & Farmland Estate',
    developer: 'MS Properties',
    location: 'Zaheerabad Belt, Telangana',
    category: 'Completed Sandalwood Venture',
    status: 'completed',
    badge: 'Completed',
    priceTag: 'Completed',
    priceSub: '100% Allotted',
    teluguPrice: 'Successfully Delivered Project',
    bannerBg: 'from-stone-950/90 via-stone-900/60 to-black/80',
    bottomBarBg: 'bg-stone-950 text-white border-t border-white/10',
    bottomBtnColor: 'bg-stone-800 text-white',
    headerImage: chandanaVanamImg,
    infraImage: chandanaVanamImg,
    locationImage: chandanaVanamImg,
    brochureUrl: '#',
    tagline: 'Completed Venture',
    detailsFooterText: 'Completed',
    highlights: [],
    projectHighlights: [],
    amenities: [],
    surroundingHubs: [],
    teluguLabels: []
  },
  {
    id: 'avenue-hills',
    title: 'AVENUE HILLS',
    subTitle: 'Hilltop Plotted Venture',
    developer: 'MS Properties',
    location: 'Patancheru Belt, Telangana',
    category: 'Completed Residential Layout',
    status: 'completed',
    badge: 'Completed',
    priceTag: 'Completed',
    priceSub: '100% Allotted',
    teluguPrice: 'Successfully Delivered Project',
    bannerBg: 'from-stone-950/90 via-stone-950/60 to-black/80',
    bottomBarBg: 'bg-stone-950 text-white border-t border-white/10',
    bottomBtnColor: 'bg-stone-800 text-white',
    headerImage: avenueHillsImg,
    infraImage: avenueHillsImg,
    locationImage: avenueHillsImg,
    brochureUrl: '#',
    tagline: 'Completed Venture',
    detailsFooterText: 'Completed',
    highlights: [],
    projectHighlights: [],
    amenities: [],
    surroundingHubs: [],
    teluguLabels: []
  },
  {
    id: 'sanskriti-greens',
    title: 'SANSKRITI GREENS',
    subTitle: 'Luxury Gated Plotted Community',
    developer: 'MS Properties',
    location: 'Sadashivpet Corridor, Telangana',
    category: 'Upcoming Premium Gated Community',
    status: 'upcoming',
    badge: 'LAUNCHING SOON',
    priceTag: 'Launching Soon',
    priceSub: 'Pre-Launch Offer',
    teluguPrice: 'Grand Pre-Launch Announcement',
    bannerBg: 'from-red-950/90 via-stone-900/70 to-black/80',
    bottomBarBg: 'bg-orange-950 text-white border-t border-amber-500/30',
    bottomBtnColor: 'bg-amber-400 hover:bg-amber-300 text-stone-950 font-black',
    headerImage: upcomingVentureImg,
    infraImage: upcomingVentureImg,
    locationImage: upcomingVentureImg,
    brochureUrl: '#',
    tagline: 'Grand Launch Announcement',
    detailsFooterText: 'Luxury Gated Community | 40 FtBT Roads | Underground Drainage & Power',
    highlights: [
      'Grand Entrance Arch with 24x7 Security',
      '40 & 30 Feet Blacktop Roads',
      'Underground Drainage & Electricity',
      '100% Vasthu Compliant Plotting'
    ],
    projectHighlights: [
      'Sadashivpet Industrial Hub Proximity',
      'NH-65 Highway Touch',
      'IIT Hyderabad & Woxsen University Belt'
    ],
    amenities: [
      'Grand Entrance Arch',
      'Blacktop Roads',
      'Underground Electricity',
      'Avenue Plantation'
    ],
    surroundingHubs: ['Sadashivpet', 'Zaheerabad NIMZ', 'Sangareddy'],
    teluguLabels: []
  }
];
