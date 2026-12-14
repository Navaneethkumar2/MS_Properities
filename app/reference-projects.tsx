'use client';

import { useState, useRef } from 'react';
import { Circle, MapPin, Building, Clock, CheckCircle2, Sparkles, FileText, X, Send } from 'lucide-react';
import Link from 'next/link';
import { PROJECTS_DATA, type ProjectBrochure } from './public-projects-data';
const bannerProjectsImg = '/marketing/banner-projects.webp';
const getWhatsAppUrl = (message: string) => `https://wa.me/918341488183?text=${encodeURIComponent(message)}`;
function ReCAPTCHA({ onChange }: { onChange: (token: string | null) => void }) { return <label className="flex items-center gap-2 text-xs text-stone-600"><input type="checkbox" onChange={event => onChange(event.target.checked ? 'local-check' : null)} /> I’m not a robot</label>; }

type ProjectStatusFilter = 'all' | 'ongoing' | 'completed' | 'upcoming';

export default function Projects() {
  const [activeTab, setActiveTab] = useState<ProjectStatusFilter>('all');
  const [selectedBrochureProject, setSelectedBrochureProject] = useState<ProjectBrochure | null>(null);
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [botField, setBotField] = useState(''); // Honeypot field
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef(null);

  const filteredProjects = PROJECTS_DATA.filter((project) => {
    if (activeTab === 'all') return true;
    return project.status === activeTab;
  });

  const getStatusCount = (status: ProjectStatusFilter) => {
    if (status === 'all') return PROJECTS_DATA.length;
    return PROJECTS_DATA.filter((p) => p.status === status).length;
  };

  const handleBrochureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBrochureProject) return;

    if (!recaptchaToken) {
      setSubmitMessage({ type: 'error', text: 'Please verify that you are not a robot.' });
      return;
    }

    setIsSubmittingLead(true);
    setSubmitMessage(null);
    
    try {
      const response = await fetch('/api/submit-lead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: leadName,
          phone: leadPhone,
          email: leadEmail,
          project: selectedBrochureProject.title,
          bot_field: botField,
          recaptchaToken: recaptchaToken
        }),
      });

      if (!response.ok) {
        const rawText = await response.text();
        let errorData: any = {};
        try {
          errorData = JSON.parse(rawText);
          console.error('Server error JSON:', errorData);
        } catch (e) {
          console.error('Server error raw HTML/text:', rawText);
        }
        throw new Error(errorData.error || errorData.details || 'Failed to submit form (Server Error)');
      }

      setSubmitMessage({ type: 'success', text: 'Brochure unlocked successfully! Opening...' });
      
      // Trigger brochure download
      setTimeout(() => {
        window.open(selectedBrochureProject.brochureUrl, '_blank');
        // Close modal & reset form
        setSelectedBrochureProject(null);
        setLeadName('');
        setLeadPhone('');
        setBotField('');
        setIsSubmittingLead(false);
        setSubmitMessage(null);
      }, 1500);

    } catch (error) {
      console.error(error);
      setSubmitMessage({ type: 'error', text: 'Something went wrong. Please try again or contact us directly.' });
      setIsSubmittingLead(false);
    }
  };

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased">
      <main className="w-full bg-surface min-h-screen">
        <div className="flex flex-col w-full">
          {/* PAGE STRIP BANNER WITH LIGHT BRAND TINT */}
          <section className="relative w-full py-16 lg:py-24 bg-cover bg-center bg-no-repeat overflow-hidden flex items-center" style={{ backgroundImage: `url(${bannerProjectsImg})` }}>
            <div className="absolute inset-0 bg-gradient-to-r from-red-950/85 via-red-900/75 to-stone-900/70 backdrop-blur-[1px]" />
            <div className="relative z-10 max-w-7xl mx-auto px-margin-mobile lg:px-margin w-full flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-amber-300 font-label-caps text-xs tracking-wider uppercase mb-3 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="font-bold">Official Project Brochures • Verified Data</span>
                </div>
                <h1 className="font-headline-lg text-4xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md">
                  Featured Plotted Ventures
                </h1>
                <p className="font-body-lg text-lg text-stone-100 mt-3 max-w-2xl leading-relaxed font-light">
                  Authentic DTCP layouts and managed Nilgiri white-wood farmland investments across Telangana’s fastest-growing corridors.
                </p>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 text-white shadow-md">
                <div className="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center font-black text-xl shadow">
                  {getStatusCount('ongoing')}
                </div>
                <div>
                  <p className="font-label-caps text-xs uppercase text-amber-300 font-bold">Ongoing Ventures</p>
                  <p className="font-headline-sm text-sm font-bold text-white">Active Site Bookings Open</p>
                </div>
              </div>
            </div>
          </section>

          {/* STATUS CATEGORIES TOGGLE BAR */}
          <section className="w-full bg-surface-container-low border-b border-surface-container py-3 sm:py-4 sticky top-16 sm:top-20 z-30 backdrop-blur-md bg-surface-container-low/95 shadow-sm">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-1.5 sm:gap-2 p-1 sm:p-1.5 rounded-2xl bg-surface-container-highest border border-surface-container overflow-x-auto no-scrollbar w-full sm:w-auto">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`project-filter-button shrink-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl font-label-caps text-[11px] sm:text-xs uppercase tracking-wider font-bold transition-all duration-200 cursor-pointer ${
                    activeTab === 'all'
                      ? 'bg-primary text-on-primary shadow-md'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <Building className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>All Ventures</span>
                  <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] font-mono ${activeTab === 'all' ? 'bg-white/20 text-white' : 'bg-surface-container text-secondary'}`}>
                    {getStatusCount('all')}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('ongoing')}
                  className={`project-filter-button shrink-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl font-label-caps text-[11px] sm:text-xs uppercase tracking-wider font-bold transition-all duration-200 cursor-pointer ${
                    activeTab === 'ongoing'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Ongoing</span>
                  <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] font-mono ${activeTab === 'ongoing' ? 'bg-white/20 text-white' : 'bg-surface-container text-secondary'}`}>
                    {getStatusCount('ongoing')}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('completed')}
                  className={`project-filter-button shrink-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl font-label-caps text-[11px] sm:text-xs uppercase tracking-wider font-bold transition-all duration-200 cursor-pointer ${
                    activeTab === 'completed'
                      ? 'bg-amber-600 text-white shadow-md'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Completed</span>
                  <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] font-mono ${activeTab === 'completed' ? 'bg-white/20 text-white' : 'bg-surface-container text-secondary'}`}>
                    {getStatusCount('completed')}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('upcoming')}
                  className={`project-filter-button shrink-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl font-label-caps text-[11px] sm:text-xs uppercase tracking-wider font-bold transition-all duration-200 cursor-pointer ${
                    activeTab === 'upcoming'
                      ? 'bg-orange-600 text-white shadow-md'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Upcoming</span>
                  <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] font-mono ${activeTab === 'upcoming' ? 'bg-white/20 text-white' : 'bg-surface-container text-secondary'}`}>
                    {getStatusCount('upcoming')}
                  </span>
                </button>
              </div>

              <div className="text-[11px] sm:text-xs font-semibold text-secondary font-mono self-end sm:self-center">
                Showing {filteredProjects.length} of {PROJECTS_DATA.length} Projects
              </div>
            </div>
          </section>

          {/* Project Cards Grid */}
          <section className="w-full py-6 sm:py-space-xl lg:py-space-3xl">
            <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin">
              {filteredProjects.length > 0 ? (
                <div className="flex flex-col gap-10 sm:gap-14">
                  {filteredProjects.map((project) => (
                    <div
                      key={project.id}
                      className="group relative w-full bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 border border-stone-200 flex flex-col"
                    >
                      {/* Top Image Section */}
                      <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[480px] overflow-hidden">
                        <img
                          src={project.headerImage}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                        {/* Top Bar: Status Badge */}
                        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
                          <span className={`inline-flex items-center gap-1.5 px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-lg backdrop-blur-md ${
                            project.status === 'upcoming'
                              ? 'bg-orange-700/95 text-amber-300 border border-amber-300/40 animate-pulse'
                              : project.status === 'completed'
                              ? 'bg-amber-600/95 text-white'
                              : 'bg-emerald-600/90 text-white'
                          }`}>
                            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                            {project.status === 'upcoming' ? 'LAUNCHING SOON' : project.badge}
                          </span>
                        </div>

                        {/* LAUNCHING SOON Watermark Banner for Upcoming */}
                        {project.status === 'upcoming' && (
                          <div className="absolute inset-0 bg-stone-950/40 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
                            <span className="px-6 py-2 bg-gradient-to-r from-red-600 via-amber-500 to-red-600 text-white font-black text-lg sm:text-2xl uppercase tracking-widest shadow-2xl border border-white/30 transform -rotate-6">
                              LAUNCHING SOON
                            </span>
                          </div>
                        )}

                        {/* Overlay Content */}
                        <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8 sm:right-8 z-10 text-white">
                          <span className="font-label-caps text-xs sm:text-sm font-extrabold uppercase tracking-widest text-amber-300 mb-1 block">
                            {project.subTitle}
                          </span>
                          <h2 className="font-headline-lg text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight drop-shadow-md">
                            {project.title}
                          </h2>
                          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-stone-200 mt-2">
                            <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                            <span>{project.location}</span>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Bar: Render CTAs & Info */}
                      <div className={`${project.bottomBarBg} px-4 py-4 sm:px-8 sm:py-6 flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-5 relative z-10 shadow-inner`}>
                        {project.status === 'upcoming' ? (
                          <div className="w-full text-center py-1">
                            <span className="font-black text-amber-300 text-lg sm:text-2xl uppercase tracking-widest drop-shadow-sm">
                              LAUNCHING SOON
                            </span>
                          </div>
                        ) : (
                          <>
                            <div className="font-semibold text-xs sm:text-base lg:text-lg text-center lg:text-left leading-relaxed w-full lg:w-auto text-white">
                              {project.detailsFooterText.split('|').map((part, index, arr) => (
                                <span key={index}>
                                  <span className="font-bold text-amber-300">{part.trim()}</span>
                                  {index < arr.length - 1 && <span className="mx-2 opacity-60">|</span>}
                                </span>
                              ))}
                            </div>

                            {project.status !== 'completed' && (
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0">
                                <button
                                  onClick={() => setSelectedBrochureProject(project)}
                                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-red-700 hover:bg-red-800 text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg transition-all whitespace-nowrap active:scale-95 cursor-pointer"
                                >
                                  <FileText className="w-4 h-4" />
                                  <span>View Brochure</span>
                                </button>

                                <Link
                                  href={`/projects/${project.id}`}
                                  className={`inline-flex items-center justify-center px-5 py-2.5 sm:px-6 sm:py-3 rounded-full ${project.bottomBtnColor} text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg transition-all whitespace-nowrap active:scale-95`}
                                >
                                  Project Details
                                </Link>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 px-6 rounded-3xl bg-stone-50 border border-dashed border-stone-300 text-center flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-700 mb-4">
                    <Building className="w-8 h-8" />
                  </div>
                  <h3 className="font-headline-md text-xl font-bold text-stone-900 mb-2 capitalize">
                    No {activeTab} Ventures Right Now
                  </h3>
                  <p className="font-body-md text-stone-600 max-w-md mb-6 leading-relaxed">
                    Currently, all our active ventures are listed under <span className="font-bold text-emerald-600">Ongoing</span>. Check back soon for new announcements or contact our team directly.
                  </p>
                  <button
                    onClick={() => setActiveTab('all')}
                    className="px-6 py-2.5 rounded-xl bg-red-700 text-white font-body-sm font-bold text-xs uppercase tracking-wider hover:bg-red-800 transition-colors cursor-pointer"
                  >
                    View All Ventures
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* BROCHURE LEAD CAPTURE MODAL */}
      {selectedBrochureProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-stone-100">
            <button
              onClick={() => {
                setSelectedBrochureProject(null);
                setSubmitMessage(null);
              }}
              className="absolute top-4 right-4 p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-headline-sm text-lg font-bold text-stone-900">Download Brochure</h3>
                <p className="text-xs text-stone-500">{selectedBrochureProject.title} Official PDF</p>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed mb-6">
              Please enter your contact details below to unlock and download the complete official project brochure &amp; master layout map.
            </p>

            <form onSubmit={handleBrochureSubmit} className="space-y-4">
              {submitMessage && (
                <div className={`p-3 rounded-xl text-sm font-bold ${submitMessage.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                  {submitMessage.text}
                </div>
              )}
              
              {/* Honeypot field - invisible to users */}
              <div style={{ display: 'none' }} aria-hidden="true">
                <input 
                  type="text" 
                  name="bot_field" 
                  tabIndex={-1} 
                  autoComplete="off" 
                  value={botField}
                  onChange={(e) => setBotField(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input 
                  required
                  type="text"
                  placeholder="e.g. Ramesh Kumar"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm font-medium focus:outline-none focus:border-red-600 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Phone Number <span className="text-red-600">*</span>
                </label>
                <input 
                  required
                  type="tel"
                  placeholder="9876543210"
                  value={leadPhone}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    if (val.length <= 10) setLeadPhone(val);
                  }}
                  maxLength={10}
                  pattern="\d{10}"
                  title="Please enter a valid 10-digit phone number"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm font-medium focus:outline-none focus:border-red-600 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Email Address <span className="text-red-600">*</span>
                </label>
                <input 
                  required
                  type="email"
                  placeholder="ramesh@example.com"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
                  title="Please enter a valid email address (e.g., name@example.com)"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm font-medium focus:outline-none focus:border-red-600 focus:bg-white transition-all"
                />
              </div>

              <div className="flex justify-center my-4">
                <ReCAPTCHA
                  onChange={(token) => setRecaptchaToken(token)}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingLead}
                className="w-full bg-red-700 hover:bg-red-800 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg hover:shadow-red-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
              >
                {isSubmittingLead ? (
                  <span>Unlocking Brochure...</span>
                ) : (
                  <>
                    <span>Submit &amp; View Brochure</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
