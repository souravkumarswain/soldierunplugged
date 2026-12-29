import { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  ArrowUp,
  ExternalLink,
  FileDown,
  Instagram,
  Loader2,
  MapPin,
  MessageCircle,
  Navigation,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
import {
  NEAREST_POINTS,
  ROUTE_STOPS,
  SOCIAL_LINKS,
} from '../data/brochure';
import { isSafeExternalUrl, type ManagedBatch } from '../lib/cms';
import { SafeImage } from './SafeImage';
import type { LightboxAsset } from './LightboxModal';

interface TravelAndFooterProps {
  selectedBatch: ManagedBatch | null;
  onOpenLightbox: (asset: LightboxAsset) => void;
  texts: Record<string, string>;
  images: Record<string, string>;
  isAdmin: boolean;
  user: User | null;
  onAdminSignIn: () => void;
  onOpenAdmin: () => void;
  onDownloadPdf: () => void;
  pdfGenerating: boolean;
}

export function TravelAndFooter({
  selectedBatch,
  onOpenLightbox,
  texts,
  images,
  isAdmin,
  user,
  onAdminSignIn,
  onOpenAdmin,
  onDownloadPdf,
  pdfGenerating,
}: TravelAndFooterProps) {
  const [activeStopId, setActiveStopId] = useState('kaithali');
  const [showTop, setShowTop] = useState(false);
  const activeStop = ROUTE_STOPS.find((s) => s.id === activeStopId) || ROUTE_STOPS[ROUTE_STOPS.length - 1];

  const mapsUrl = isSafeExternalUrl(texts.googleMapsUrl || '')
    ? texts.googleMapsUrl
    : SOCIAL_LINKS.googleMaps;
  const instagramUrl = isSafeExternalUrl(texts.socialInstagramUrl || '')
    ? texts.socialInstagramUrl
    : SOCIAL_LINKS.instagram;
  const youtubeUrl = isSafeExternalUrl(texts.socialYoutubeUrl || '')
    ? texts.socialYoutubeUrl
    : SOCIAL_LINKS.youtubeChannel;
  const instagramHandle = texts.socialInstagramHandle || SOCIAL_LINKS.instagramHandle;
  const primaryDigits = (texts.contactPrimary || '9518175109').replace(/\D/g, '') || '9518175109';
  const secondaryDigits = (texts.contactSecondary || '7696583847').replace(/\D/g, '') || '7696583847';
  const primaryWa = primaryDigits.replace(/^0+/, '').length === 10
    ? `91${primaryDigits.replace(/^0+/, '')}`
    : primaryDigits.replace(/^0+/, '');
  const campusImg = images.campusMountain || '/assets/brochure/campus_mountain.jpg';
  const aadhyaImg = images.aadhyaPainting || '/assets/brochure/aadhya_painting.jpg';
  const logoSrc = images.logo || '/assets/brochure/logo.png';
  const brandName = texts.brandName || 'Soldier Unplugged';

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* PAGE 13: TRAVEL DIRECTIONS */}
      <section id="travel" className="relative bg-[#100B0A] border-t border-white/5 overflow-hidden">
        {/* Himalayan campus photo banner */}
        <div className="relative h-36 sm:h-48 lg:h-56 w-full overflow-hidden">
          <SafeImage
            src={campusImg}
            alt="Soldier Unplugged mountain campus at Kaithali, Himachal Pradesh"
            className="w-full h-full"
            imgClassName="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#100B0A] via-[#100B0A]/25 to-transparent" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16 -mt-9 relative z-10">
          <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
            13. The Road Home
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
            Travel Directions
          </h2>
          <div className="section-rule mt-3 mb-6" />

          {/* Address + Google Maps CTA */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-10 border-b border-white/10">
            <div className="lg:col-span-8">
              <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold mb-2">
                Campus Address
              </p>
              <p className="font-display text-xl sm:text-3xl font-bold uppercase tracking-wide text-[#F5F1EA] leading-snug">
                {texts.campusAddress ||
                  'Primary School Laghech Ghat, 200m from Koro Treehouse Resort on Koro Kaintahli Road, Kumarhatti.'}
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right flex flex-col lg:items-end gap-2">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold uppercase tracking-[0.08em] bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] transition-colors whitespace-nowrap"
              >
                <Navigation className="w-4 h-4" />
                Open in Google Maps
              </a>
              <span className="text-xs font-mono-num text-[#9A8D81]">
                {mapsUrl.replace(/^https?:\/\//, '').split('?')[0]}
              </span>
            </div>
          </div>

          {/* 4 Nearest Points */}
          <div className="mt-10">
            <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold mb-4">
              Nearest Points
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {NEAREST_POINTS.map((point) => (
                <div key={point.type} className="hairline-card rounded-lg p-5">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#9A8D81]">
                    {point.type}
                  </div>
                  <div className="font-display text-2xl font-bold text-[#F5F1EA] mt-1.5">
                    {point.name}
                  </div>
                  <div className="font-mono-num text-sm font-semibold text-[#E5B352] mt-1">
                    {point.distance}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Route Trail: Ambala -> Kaithali */}
          <div className="mt-8">
            <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold mb-4">
              How To Navigate — Tap Any Stop
            </p>

            {/* Mobile: compact 2-row numbered route (no horizontal scroll) */}
            <div className="sm:hidden space-y-4">
              {/* Row 1: Transit hubs (1-4) */}
              <div className="relative grid grid-cols-4 gap-1">
                <div
                  className="absolute left-[12.5%] right-[12.5%] top-[15px] h-[2px] bg-[#E5B352]/30"
                  aria-hidden="true"
                />
                {ROUTE_STOPS.slice(0, 4).map((stop, idx) => {
                  const isActive = stop.id === activeStopId;
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => setActiveStopId(stop.id)}
                      className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer py-0.5"
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center border-2 text-[11px] font-mono-num font-bold transition-transform duration-150 ${
                          isActive
                            ? 'bg-[#E5B352] border-[#F5F1EA] text-[#100B0A] scale-110'
                            : 'bg-[#181210] border-[#E5B352] text-[#E5B352]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span
                        className={`text-[11px] leading-tight text-center ${
                          isActive ? 'text-[#E5B352] font-semibold' : 'text-[#C9BFB4]'
                        }`}
                      >
                        {stop.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Subtle step connector between Row 1 and Row 2 */}
              <div className="flex items-center gap-2 px-2" aria-hidden="true">
                <span className="h-[1px] flex-1 bg-white/10" />
                <span className="text-[10px] font-mono-num uppercase tracking-wider text-[#9A8D81]">
                  Then uphill ↓
                </span>
                <span className="h-[1px] flex-1 bg-white/10" />
              </div>

              {/* Row 2: Final approach to campus (5-7) */}
              <div className="relative grid grid-cols-3 gap-2">
                <div
                  className="absolute left-[16.66%] right-[16.66%] top-[15px] h-[2px] bg-[#E5B352]/30"
                  aria-hidden="true"
                />
                {ROUTE_STOPS.slice(4).map((stop, idx) => {
                  const isActive = stop.id === activeStopId;
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => setActiveStopId(stop.id)}
                      className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer py-0.5"
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center border-2 text-[11px] font-mono-num font-bold transition-transform duration-150 ${
                          stop.isDestination
                            ? isActive
                              ? 'bg-[#821D2A] border-[#E5B352] text-[#F5F1EA] scale-110'
                              : 'bg-[#821D2A] border-[#F5F1EA] text-[#F5F1EA]'
                            : isActive
                              ? 'bg-[#E5B352] border-[#F5F1EA] text-[#100B0A] scale-110'
                              : 'bg-[#181210] border-[#E5B352] text-[#E5B352]'
                        }`}
                      >
                        {stop.isDestination ? (
                          <MapPin className="w-3.5 h-3.5 text-[#F5F1EA]" />
                        ) : (
                          idx + 5
                        )}
                      </span>
                      <span
                        className={`text-xs leading-tight text-center ${
                          isActive ? 'text-[#E5B352] font-semibold' : 'text-[#C9BFB4]'
                        }`}
                      >
                        {stop.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tablet/Desktop: single-row horizontal route trail */}
            <div className="hidden sm:block pb-2">
              <div className="flex items-center justify-between relative py-2">
                <div
                  className="absolute left-6 right-6 top-[22px] h-[2px] bg-[#E5B352]/30"
                  aria-hidden="true"
                />
                {ROUTE_STOPS.map((stop) => {
                  const isActive = stop.id === activeStopId;
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => setActiveStopId(stop.id)}
                      className="relative z-10 flex flex-col items-center gap-2 px-2 cursor-pointer group shrink-0"
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-transform duration-150 ${
                          stop.isDestination
                            ? isActive
                              ? 'bg-[#821D2A] border-[#E5B352] scale-110'
                              : 'bg-[#821D2A] border-[#F5F1EA]'
                            : isActive
                              ? 'bg-[#E5B352] border-[#F5F1EA] scale-110'
                              : 'bg-[#181210] border-[#E5B352]'
                        }`}
                      >
                        {stop.isDestination && (
                          <MapPin className="w-3.5 h-3.5 text-[#F5F1EA]" />
                        )}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-medium whitespace-nowrap ${
                          isActive ? 'text-[#E5B352] font-semibold' : 'text-[#C9BFB4]'
                        }`}
                      >
                        {stop.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-xs text-[#9A8D81] sm:text-right mt-1">
              Kaithali – Himachal Pradesh (Laghech ghat – Govt School)
            </div>

            {/* Active Stop Detail Box */}
            <div className="mt-4 hairline-brass rounded-lg p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl uppercase tracking-wide text-[#F5F1EA]">
                  {activeStop.name}{' '}
                  <span className="text-sm font-sans font-normal text-[#E5B352] ml-1">
                    {activeStop.role}
                  </span>
                </h3>
                {activeStop.distance && (
                  <span className="font-mono-num text-xs text-[#C9BFB4]">
                    {activeStop.distance}
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-[15px] text-[#D8CFC6] mt-2 leading-relaxed">
                {activeStop.detail}
              </p>
            </div>

            {/* Exact 3 Transport Bullets */}
            <ul className="mt-6 space-y-3 text-[15px] sm:text-base text-[#D8CFC6] leading-relaxed">
              <li>
                <span className="text-[#E5B352] mr-2 font-bold">■</span>
                OLA / Uber &amp; Roadways buses are also available between all these four points in
                all combinations. (P1. Ambala, P2. Chandigarh, P3. Kalka, P4. Dharampur)
              </li>
              <li>
                <span className="text-[#E5B352] mr-2 font-bold">■</span>
                Any bus travelling towards Shimla or Solan will drop you at Kumarhatti. These buses
                are available from all the four points.
              </li>
              <li>
                <span className="text-[#E5B352] mr-2 font-bold">■</span>
                From Kumarhatti, you have two options:{' '}
                <strong className="text-[#E5B352]">1. Walk 7.5 km</strong>{' '}
                <strong className="text-[#E5B352]">2. Take taxi</strong>
              </li>
            </ul>
          </div>

          {/* Aadhya Painting Testimonial Card */}
          <div className="mt-8 hairline-card rounded-lg p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5 sm:gap-7">
            <SafeImage
              src={aadhyaImg}
              alt="Watercolor painting of Col Rajeev Bharwan with 3-year-old Aadhya"
              className="w-24 sm:w-32 aspect-[2/3] rounded border border-white/10 shrink-0"
              imgClassName="w-full h-full object-cover"
              onClick={() =>
                onOpenLightbox({
                  src: aadhyaImg,
                  title: 'GHAR — Aadhya (Batch 35)',
                  caption: texts.aadhyaQuote || '“यह स्कूल (school) भी है, और घर (ghar) भी है”',
                })
              }
            />
            <div className="text-center sm:text-left">
              <p className="text-xs uppercase tracking-[0.16em] text-[#E5B352] font-semibold">
                Ghar
              </p>
              <blockquote className="font-display text-xl sm:text-3xl font-semibold text-[#F5F1EA] mt-1.5 leading-snug">
                {texts.aadhyaQuote || '“यह स्कूल (school) भी है, और घर (ghar) भी है”'}
              </blockquote>
              <p className="text-xs sm:text-sm text-[#C9BFB4] mt-2">
                {texts.aadhyaAuthor || '– Aadhya (a 3 yr old, Batch 35)'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="bg-[#0C0807] border-t border-white/10 pt-10 pb-20 md:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-3.5">
            <img
              src={logoSrc}
              alt={`${brandName} logo`}
              className="w-11 h-11 rounded-full shrink-0"
            />
            <div>
              <div className="font-display text-xl font-bold uppercase tracking-[0.06em] text-[#F5F1EA]">
                {brandName}
              </div>
              <div className="text-xs uppercase tracking-[0.16em] text-[#9A8D81]">
                Believe You Can · Col Rajeev Bharwan @ Mumma Sir
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-[#C9BFB4]">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#E5B352] transition-colors whitespace-nowrap"
            >
              <Instagram className="w-4 h-4" />
              {instagramHandle}
            </a>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#E5B352] transition-colors whitespace-nowrap"
            >
              <Youtube className="w-4 h-4" />
              {brandName}
            </a>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#E5B352] transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" />
              Google Maps
            </a>
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={pdfGenerating}
              className="inline-flex items-center gap-1.5 hover:text-[#E5B352] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
            >
              {pdfGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileDown className="w-4 h-4" />
              )}
              {pdfGenerating ? 'Preparing PDF...' : 'Brochure PDF'}
            </button>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#9A8D81]">
          <span>Primary School Laghech Ghat, Koro Kaintahli Road, Kumarhatti, Himachal Pradesh</span>
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono-num">
              WhatsApp Only: {primaryDigits} · {secondaryDigits}
            </span>
            {isAdmin ? (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1 text-[#E5B352] hover:underline cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin Panel
              </button>
            ) : (
              <button
                type="button"
                onClick={onAdminSignIn}
                className="text-[#786D63] hover:text-[#C9BFB4] transition-colors cursor-pointer whitespace-nowrap"
                title={user ? `Signed in as ${user.email}` : 'Authorized staff sign in'}
              >
                Admin Sign In
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Slim Mobile Quick Action Bar (52px tall; top 56px + bottom 52px = 108px <= 15% of 812px) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 h-[54px] bg-[#100B0A]/95 backdrop-blur-md border-t border-white/15 grid grid-cols-2">
        <a
          href={`https://wa.me/${primaryWa}?text=${encodeURIComponent(
            selectedBatch
              ? `Jai Hind! I want to check seat availability for ${selectedBatch.label} (${selectedBatch.dates}).`
              : 'Jai Hind! I would like to inquire about upcoming batch dates.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5F1EA] border-r border-white/10 active:bg-white/10"
        >
          <MessageCircle className="w-4 h-4 text-[#E5B352]" />
          WhatsApp
        </a>
        <a
          href="#enroll"
          onClick={(e) => {
            e.preventDefault();
            document.querySelector('#enroll')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] active:bg-[#F0C46C]"
        >
          {selectedBatch ? `Enroll ${selectedBatch.label}` : 'Enroll Now'}
        </a>
      </div>

      {/* Smooth Scroll-to-Top Control */}
      {showTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="fixed right-4 bottom-16 md:bottom-6 z-30 w-10 h-10 rounded-full bg-[#1F1715]/95 border border-[#E5B352]/50 text-[#E5B352] flex items-center justify-center shadow-lg hover:bg-[#E5B352] hover:text-[#100B0A] transition-colors cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </>
  );
}
