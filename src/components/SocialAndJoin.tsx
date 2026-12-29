import { useState } from 'react';
import {
  ExternalLink,
  Instagram,
  Play,
  Youtube,
  Mountain,
  Users,
  Dumbbell,
  Heart,
  Sprout,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { PILLARS, SOCIAL_LINKS } from '../data/brochure';
import { isSafeExternalUrl } from '../lib/cms';
import { SafeImage } from './SafeImage';
import type { LightboxAsset } from './LightboxModal';

interface SocialAndJoinProps {
  onOpenLightbox: (asset: LightboxAsset) => void;
  texts: Record<string, string>;
  images: Record<string, string>;
}

const PILLAR_ICONS = {
  learn: Mountain,
  belong: Users,
  grow: Dumbbell,
  heal: Heart,
  reflect: Sprout,
  become: InfinityIcon,
};

export function SocialAndJoin({ onOpenLightbox, texts, images }: SocialAndJoinProps) {
  const [activePillar, setActivePillar] = useState(PILLARS[0].id);
  const currentPillar = PILLARS.find((p) => p.id === activePillar) || PILLARS[0];

  const videoUrl = isSafeExternalUrl(texts.socialVideoUrl || '')
    ? texts.socialVideoUrl
    : SOCIAL_LINKS.youtubeVideo;
  const instagramUrl = isSafeExternalUrl(texts.socialInstagramUrl || '')
    ? texts.socialInstagramUrl
    : SOCIAL_LINKS.instagram;
  const youtubeUrl = isSafeExternalUrl(texts.socialYoutubeUrl || '')
    ? texts.socialYoutubeUrl
    : SOCIAL_LINKS.youtubeChannel;

  return (
    <>
      {/* PAGE 3: GLIMPSE & SOCIAL MEDIA */}
      <section id="social" className="py-12 sm:py-16 bg-[#100B0A] border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
            03. See It Before You Live It
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
            Glimpse &amp; Social Media
          </h2>
          <div className="section-rule mt-3 mb-6" />

          {/* Video Spotlight Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <a
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lg:col-span-7 relative rounded-lg overflow-hidden border border-white/15 group block aspect-[16/9]"
              aria-label="Watch Who We Are video on YouTube"
            >
              <SafeImage
                src={images.videoThumbnail}
                alt="Soldier Unplugged — Who We Are documentary film thumbnail"
                className="w-full h-full"
                imgClassName="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#E5B352] text-[#100B0A] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 ml-1 fill-current" />
                </div>
              </div>
            </a>

            <div className="lg:col-span-5 flex flex-col items-start gap-5">
              <p className="text-xs uppercase tracking-[0.14em] text-[#9A8D81] font-medium">
                Watch the Video
              </p>
              <h3 className="font-display text-2xl sm:text-4xl font-bold text-[#F5F1EA] leading-tight">
                {texts.socialVideoHeadline}
              </h3>
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-bold uppercase tracking-[0.08em] bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] transition-colors whitespace-nowrap shrink-0"
              >
                Tap to Open
                <Play className="w-4 h-4 fill-current" />
              </a>
              <span className="text-sm font-mono-num text-[#9A8D81]">
                {SOCIAL_LINKS.youtubeVideoDisplay}
              </span>
            </div>
          </div>

          {/* Exact Social Handles */}
          <div className="mt-8 sm:mt-12">
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium mb-2.5 sm:mb-4">
              Social Media Handles
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hairline-card rounded-lg px-4 py-3.5 sm:p-7 flex items-start justify-between gap-3 hover:border-[#E5B352]/50 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#9A8D81]">
                    <Instagram className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E5B352] shrink-0" />
                    Instagram
                  </div>
                  <div className="font-display text-lg sm:text-3xl font-bold text-[#F5F1EA] mt-1 sm:mt-2 tracking-wide leading-tight">
                    {texts.socialInstagramHandle}
                  </div>
                  <p className="text-xs sm:text-sm text-[#C9BFB4] mt-1 sm:mt-2 leading-snug">
                    A copy of this brochure is also available in the bio link of this ID.
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 text-[#9A8D81] group-hover:text-[#E5B352] shrink-0 mt-0.5 sm:mt-1 transition-colors" />
              </a>

              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hairline-card rounded-lg px-4 py-3.5 sm:p-7 flex items-start justify-between gap-3 hover:border-[#E5B352]/50 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#9A8D81]">
                    <Youtube className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E5B352] shrink-0" />
                    YouTube
                  </div>
                  <div className="font-display text-lg sm:text-3xl font-bold text-[#F5F1EA] mt-1 sm:mt-2 tracking-wide leading-tight">
                    ‘Soldier Unplugged’
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#E5B352] mt-1 sm:mt-2 group-hover:underline">
                    Tap here to view
                    <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 text-[#9A8D81] group-hover:text-[#E5B352] shrink-0 mt-0.5 sm:mt-1 transition-colors" />
              </a>
            </div>
          </div>

          {/* Testimonial: Love & Kush · Batch 34 */}
          <div className="mt-7 sm:mt-9 hairline-card rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-6">
              <SafeImage
                src={images.loveKush}
                alt="Love & Kush from Batch 34 sitting with Col Rajeev Bharwan in the pine forest"
                className="w-full h-64 md:h-full"
                imgClassName="w-full h-full object-cover"
                onClick={() =>
                  onOpenLightbox({
                    src: images.loveKush,
                    title: texts.familyQuoteAuthor,
                    caption: 'In the pine forests of Himachal Pradesh with Col Rajeev Bharwan',
                  })
                }
              />
            </div>
            <div className="md:col-span-6 p-7 sm:p-10 flex flex-col justify-center">
              <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
                From The Family
              </p>
              <blockquote className="text-lg sm:text-xl text-[#F5F1EA] italic leading-relaxed mt-4">
                {texts.familyQuote}
              </blockquote>
              <div className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-semibold mt-5">
                {texts.familyQuoteAuthor}
              </div>
            </div>
          </div>

          {/* Interactive 6 Pillars Strip */}
          <div className="mt-14 pt-8 border-t border-white/10">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-4">
              {PILLARS.map((pillar) => {
                const Icon = PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS];
                const active = pillar.id === activePillar;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActivePillar(pillar.id)}
                    className={`flex flex-col items-center gap-2 py-4 px-2 rounded-lg transition-colors cursor-pointer border ${
                      active
                        ? 'bg-[#1D1513] border-[#E5B352]/60 text-[#E5B352]'
                        : 'bg-transparent border-transparent text-[#C9BFB4] hover:text-[#F5F1EA] hover:bg-white/[0.03]'
                    }`}
                  >
                    <Icon className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.75]" />
                    <span className="font-display text-xs sm:text-sm tracking-[0.14em] uppercase">
                      {pillar.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-center text-sm text-[#C9BFB4] mt-4">
              <span className="text-[#E5B352] font-semibold uppercase tracking-wide mr-2">
                {currentPillar.label}:
              </span>
              {currentPillar.note}
            </p>
          </div>
        </div>
      </section>

      {/* PAGE 4: WHO CAN JOIN? */}
      <section className="relative bg-[#120D0B] border-t border-white/5 overflow-hidden">
        {/* Top foggy group photo banner */}
        <div className="relative h-36 sm:h-48 lg:h-56 w-full overflow-hidden">
          <SafeImage
            src={images.batchFogBanner}
            alt="Soldier Unplugged batch gathered in mountain mist"
            className="w-full h-full"
            imgClassName="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#120D0B] via-[#120D0B]/30 to-transparent" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16 -mt-9 relative z-10">
          <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
            04. Everyone Is Welcome Home
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
            Who Can Join?
          </h2>
          <div className="section-rule mt-3 mb-6" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              {/* Two headline numbers from brochure */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-4 border-y border-white/10">
                <div>
                  <div className="font-display text-3xl sm:text-4xl font-bold text-[#E5B352] font-mono-num">
                    2 → 90 <span className="text-lg uppercase tracking-wide">Years</span>
                  </div>
                  <div className="text-sm text-[#C9BFB4] mt-1">ages of monks we have trained</div>
                </div>
                <div>
                  <div className="font-display text-3xl sm:text-4xl font-bold text-[#E5B352] font-mono-num">
                    45 → 240 <span className="text-lg uppercase tracking-wide">KG</span>
                  </div>
                  <div className="text-sm text-[#C9BFB4] mt-1">body weights that walked in</div>
                </div>
              </div>

              <div className="space-y-5 text-[15px] sm:text-base leading-[1.75] text-[#D8CFC6]">
                <p>
                  We had trained monks from age 2 to 90, from weight 45 kg to 240 kg, from someone
                  who lost the hope of life to the one who was life of many. From broken minds to
                  disciplined souls. From lost direction to clear purpose. From those who nearly
                  gave up to those who chose to rise.
                </p>

                <p>
                  This home is not bound by any age or any gender or profession group. I believe –{' '}
                  <strong className="text-[#E5B352] font-semibold">
                    Age doesn’t define you. Weight doesn’t limit you. Past failures don’t decide
                    your future.
                  </strong>{' '}
                  I have only one condition – a mindset to evolve and hunger to grow. So, children,
                  school/college students, defence aspirants, working professionals, families,
                  elderly people… everyone is welcome{' '}
                  <strong className="text-[#E5B352] font-semibold">HOME.</strong>
                </p>

                <p>
                  If your goal is not just selection but self-mastery – this is your battlefield.
                  People come here not merely to pass exams, but to pass the test of life. So,
                  either you are falling into our eligibility criteria or we are ready to work upon
                  our new benchmark. If you are ready to rebuild yourself, we are ready to rebuild
                  you.
                </p>

                <p>
                  This is not a course. This is a furnace where weak habits melt and strong
                  character is forged. If you seek more than just 5 days of SSB… If you want a
                  mindset for life… Welcome to the family. This home is for seekers of discipline,
                  builders of mindset, and warriors of purpose.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <SafeImage
                src={images.monkChildDog}
                alt="Col Rajeev Bharwan spending time with a toddler and dog"
                className="w-full aspect-square rounded-lg border border-white/10"
                imgClassName="w-full h-full object-cover"
                onClick={() =>
                  onOpenLightbox({
                    src: images.monkChildDog,
                    title: 'Everyone Is Welcome Home',
                    caption: 'Ages 2 to 90 — no boundaries of age, gender, or profession.',
                  })
                }
              />
            </div>
          </div>

          {/* Signature Crimson Banner from PDF Page 4 */}
          <div className="mt-7 rounded-lg bg-[#821D2A] px-5 sm:px-8 py-5">
            <p className="text-sm sm:text-base text-[#F5F1EA]/90">
              This is not just SSB preparation. This is preparation for pressure, pain and purpose.
            </p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#F5F1EA] tracking-wide mt-2">
              Think beyond 5 days. Train for a lifetime.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
