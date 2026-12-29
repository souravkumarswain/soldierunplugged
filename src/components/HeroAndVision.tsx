import { ArrowRight, MessageCircle, FileDown, Loader2 } from 'lucide-react';
import type { ManagedBatch } from '../lib/cms';
import { SafeImage } from './SafeImage';
import type { LightboxAsset } from './LightboxModal';

interface HeroAndVisionProps {
  batches: ManagedBatch[];
  selectedBatch: ManagedBatch | null;
  onSelectBatch: (batch: ManagedBatch) => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
  texts: Record<string, string>;
  images: Record<string, string>;
  onDownloadPdf: () => void;
  pdfGenerating: boolean;
}

export function HeroAndVision({
  batches,
  selectedBatch,
  onSelectBatch,
  onOpenLightbox,
  texts,
  images,
  onDownloadPdf,
  pdfGenerating,
}: HeroAndVisionProps) {
  const waPrimary = `91${(texts.contactPrimary || '9518175109').replace(/\D/g, '').slice(-10)}`;
  return (
    <>
      {/* PAGE 1: HERO */}
      <section
        id="top"
        className="relative min-h-[100svh] flex flex-col justify-end overflow-hidden bg-gradient-to-b from-[#2A0E12] via-[#170C0D] to-[#100B0A] pt-[36svh] sm:pt-24 pb-16 sm:pb-16"
      >
        {/* Dramatic background portrait properly framed on both mobile & desktop */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={images.heroPortrait}
            alt="Col Rajeev Bharwan inspecting a traditional kukri"
            referrerPolicy="no-referrer"
            className="absolute top-12 left-1/2 -translate-x-1/2 w-[112%] sm:w-[88%] md:w-auto h-[54svh] sm:h-[68svh] md:h-[82%] lg:h-[88%] md:left-auto md:translate-x-0 md:top-6 md:right-[1%] lg:right-[5%] max-w-none object-contain object-top md:object-right-top opacity-95"
          />
          {/* Subtle top/edge fade to blend portrait smoothly with backdrop on mobile */}
          <div className="md:hidden absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#100B0A]/80 to-transparent" />
          <div className="md:hidden absolute inset-0 bg-gradient-to-t from-[#100B0A] from-42% via-[#100B0A]/55 via-62% to-transparent" />
          {/* Measured dark scrims for crystal-clear legibility on tablet/desktop */}
          <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#100B0A] via-[#100B0A]/65 to-transparent" />
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#100B0A] via-[#100B0A]/65 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 flex flex-col gap-6 sm:gap-9">
          {/* Emblem & Compass Cards — Exact artwork from PDF Page 1 */}
          <div className="hidden sm:flex items-center gap-4 pt-6">
            <SafeImage
              src={images.emblemCard}
              alt="Col Rajeev Bharwan Emblem"
              className="w-40 lg:w-44 aspect-[3/2] rounded border border-[#E5B352]/25 hover:border-[#E5B352]/60 transition-colors"
              onClick={() =>
                onOpenLightbox({
                  src: images.emblemCard,
                  title: 'Col. Rajeev Bharwan',
                  caption: 'Veteran Infantry Officer · Gorkha Rifles · Airborne Regiment',
                })
              }
            />
            <SafeImage
              src={images.compassCard}
              alt="If you are seeking, you will find — Col Rajeev Bharwan @ Mumma Sir"
              className="w-40 lg:w-44 aspect-[3/2] rounded border border-[#E5B352]/25 hover:border-[#E5B352]/60 transition-colors"
              onClick={() =>
                onOpenLightbox({
                  src: images.compassCard,
                  title: 'If you are seeking, you will find.',
                  caption: 'Col Rajeev Bharwan @ Mumma Sir',
                })
              }
            />
          </div>

          {/* Primary Headline Lockup */}
          <div className="max-w-3xl">
            <div className="hidden sm:flex items-center gap-2.5 text-sm font-medium tracking-[0.14em] uppercase text-[#E5B352] mb-3">
              <span>{texts.heroKicker}</span>
            </div>

            <h1 className="font-display font-bold uppercase text-[#F5F1EA] leading-[0.94] tracking-[0.02em] text-[clamp(3.1rem,9.5vw,6.2rem)]">
              {texts.heroTitle}
            </h1>

            <p className="font-display font-semibold uppercase text-[#E5B352] tracking-[0.12em] text-[clamp(1.25rem,3.4vw,2.35rem)] mt-2">
              {texts.heroSubtitle}
            </p>

            <p className="text-xs sm:text-sm md:text-base uppercase tracking-[0.16em] text-[#F5F1EA]/90 font-medium mt-3">
              {texts.heroTagline}
            </p>

            <p className="text-sm sm:text-base text-[#C9BFB4] mt-3 max-w-xl leading-relaxed">
              {texts.heroDescription}{' '}
              <span className="text-[#E5B352] font-medium">{texts.heroHighlight}</span>
            </p>
          </div>

          {/* Interactive Batch Selector Strip (Full-width row) */}
          <div className="w-full">
            <p className="text-xs uppercase tracking-[0.12em] text-[#9A8D81] mb-2.5">
              {batches.length > 0
                ? 'Select a batch to check seat availability'
                : 'Upcoming batch schedule'}
            </p>
            {batches.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl">
                {batches.slice(0, 3).map((batch) => {
                  const isSelected = selectedBatch?.id === batch.id;
                  return (
                    <button
                      key={batch.id}
                      type="button"
                      onClick={() => onSelectBatch(batch)}
                      className={`text-left px-4 py-3.5 rounded transition-all duration-150 cursor-pointer border ${
                        isSelected
                          ? 'bg-[#251A16] border-[#E5B352] translate-y-[-1px]'
                          : 'bg-[#181210]/90 border-[#E5B352]/25 hover:border-[#E5B352]/65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono-num uppercase tracking-[0.12em] text-[#C9BFB4]">
                          {batch.label}
                        </span>
                        {isSelected && (
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#E5B352]">
                            Selected
                          </span>
                        )}
                      </div>
                      <div className="font-display text-lg sm:text-xl font-semibold tracking-wide text-[#F5F1EA] mt-1 font-mono-num">
                        {batch.dates}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="max-w-xl px-4 py-3.5 rounded bg-[#181210]/90 border border-[#E5B352]/25 text-sm text-[#C9BFB4]">
                Next batch dates will be announced soon. Message us on WhatsApp to be notified first.
              </div>
            )}
          </div>

          {/* Primary CTAs + Direct WhatsApp Line */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8 pt-2 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#enroll"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#enroll')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold uppercase tracking-[0.08em] bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] transition-colors whitespace-nowrap shrink-0"
              >
                {selectedBatch ? `Enroll ${selectedBatch.label}` : 'Enroll Now'}
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${waPrimary}?text=${encodeURIComponent(
                  selectedBatch
                    ? `Jai Hind! I would like to check seat availability for ${selectedBatch.label} (${selectedBatch.dates}).`
                    : 'Jai Hind! I would like to inquire about upcoming batch dates.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#F5F1EA] bg-[#1D1513] border border-white/15 rounded hover:border-[#E5B352] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#E5B352]" />
                WhatsApp Only
              </a>
              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={pdfGenerating}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-medium text-[#C9BFB4] hover:text-[#F5F1EA] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {pdfGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileDown className="w-4 h-4" />
                )}
                {pdfGenerating ? 'Preparing PDF...' : 'Download PDF'}
              </button>
            </div>

            <div className="text-xs sm:text-sm text-[#C9BFB4] lg:ml-auto lg:text-right">
              <div className="font-mono-num text-[#E5B352] font-semibold tracking-wider">
                {texts.contactPrimary}, {texts.contactSecondary}
              </div>
              <div className="mt-0.5 text-[#9A8D81]">{texts.contactCaption}</div>
            </div>
          </div>
        </div>
      </section>

      {/* PAGE 2: VISION */}
      <section id="vision" className="relative py-12 sm:py-16 bg-[#120D0B] border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
            {/* Portrait Column */}
            <div className="lg:col-span-5 lg:sticky lg:top-20 flex flex-col gap-3">
              <SafeImage
                src={images.visionPortrait}
                alt="Col Rajeev Bharwan standing in uniform wearing a maroon beret"
                className="w-full max-w-[260px] sm:max-w-sm mx-auto lg:max-w-none aspect-[4/5] rounded-lg border border-white/10 bg-[#181210]"
                imgClassName="w-full h-full object-cover object-top"
                onClick={() =>
                  onOpenLightbox({
                    src: images.visionPortrait,
                    title: 'Col Rajeev Bharwan @ Mumma Sir',
                    caption: '29 years of service · Gorkha Rifles · Airborne Regiment',
                  })
                }
              />

              {/* Mobile visibility for Emblem & Compass cards */}
              <div className="grid grid-cols-2 gap-2.5 sm:hidden max-w-[280px] mx-auto w-full">
                <SafeImage
                  src={images.emblemCard}
                  alt="Col Rajeev Bharwan Emblem"
                  className="aspect-[3/2] rounded border border-[#E5B352]/25"
                />
                <SafeImage
                  src={images.compassCard}
                  alt="If you are seeking, you will find"
                  className="aspect-[3/2] rounded border border-[#E5B352]/25"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#E5B352] font-mono-num">
                    29 Yrs
                  </div>
                  <div className="text-xs text-[#9A8D81] mt-0.5">Infantry &amp; Airborne experience</div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#F5F1EA] font-mono-num">
                    21 Yrs
                  </div>
                  <div className="text-xs text-[#9A8D81] mt-0.5">Heart of a young soldier</div>
                </div>
              </div>
            </div>

            {/* Letter Column — Verbatim from PDF Page 2 */}
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
                02. The Man Behind The Mission
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
                Vision
              </h2>
              <div className="section-rule mt-3 mb-5" />

              <p className="font-display text-xl sm:text-2xl font-semibold text-[#E5B352] mb-4">
                {texts.visionGreeting}
              </p>

              <div className="space-y-3.5 text-sm sm:text-[15px] leading-[1.65] text-[#D8CFC6] max-w-[66ch]">
                <p>{texts.visionP1}</p>

                <p>{texts.visionP2}</p>

                <p>
                  I belong to the old school of values, but my spirit is forever young. I live by
                  two simple truths:{' '}
                  <strong className="text-[#E5B352] font-semibold">
                    “Life is a do-it-yourself project”
                  </strong>
                  , and{' '}
                  <strong className="text-[#E5B352] font-semibold">
                    “life is beautiful – pass it on”
                  </strong>
                  . This belief gave birth to my Mentorship Programme – not as a business, but as a
                  mission. A mission for young defence and civilian aspirants who feel the fire of
                  the Call of Duty in their hearts. For those who want to wear the uniform, and for
                  those who want to live with a soldier’s mindset – strong, disciplined, fearless
                  &amp; responsible.
                </p>

                <p>
                  I mentor people of all age groups, not just to prepare them for SSB, but to
                  prepare them for life.{' '}
                  <strong className="text-[#E5B352] font-semibold">
                    My purpose is simple: To help you become the strongest, wisest, and most
                    authentic version of yourself.
                  </strong>{' '}
                  I will challenge your excuses, break your limiting beliefs, and introduce you to a
                  higher way of thinking and living. I will share lessons earned through
                  battlefields, failures, victories, and real life.
                </p>

                <p>
                  What I offer you is far more than training. I offer you transformation. I teach my
                  students to take complete ownership of their physical, mental, emotional, and
                  social growth – without losing their originality. Whether your struggle is in
                  confidence, discipline, fear, self-esteem, or direction in life, remember this:{' '}
                  <strong className="text-[#E5B352] font-semibold">
                    Your challenges are now my responsibility.
                  </strong>
                </p>

                <p>
                  I promise you this – You will find me not just as a teacher, but as a friend. Not
                  just as a coach, but as a guide. Not just as an advisor, but as a confidant. And
                  above all, as someone who walks with you in your journey of becoming.
                </p>

                <p className="text-[#F5F1EA] font-medium">
                  I will empower you. I will inspire you.{' '}
                  <span className="text-[#E5B352] font-semibold">
                    I will amplify your power, your passion, and your presence. Because when one
                    life rises, a nation becomes stronger.
                  </span>
                </p>
              </div>

              <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="font-display text-xl sm:text-2xl font-bold text-[#F5F1EA] tracking-wide">
                    Col Rajeev Bharwan
                  </div>
                  <div className="text-xs uppercase tracking-[0.16em] text-[#9A8D81] mt-1">
                    @ Mumma Sir
                  </div>
                </div>
                <div className="text-xs uppercase tracking-[0.18em] text-[#E5B352]/80">
                  Believe You Can
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
