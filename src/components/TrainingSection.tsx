import { useState } from 'react';
import { Expand } from 'lucide-react';
import {
  MENTAL_CONDITIONING_FEATURE,
  METHODOLOGY_ITEMS,
  OFFERINGS,
} from '../data/brochure';
import { SafeImage } from './SafeImage';
import type { LightboxAsset } from './LightboxModal';

interface TrainingSectionProps {
  onOpenLightbox: (asset: LightboxAsset) => void;
  images: Record<string, string>;
}

const METHOD_IMAGE_KEYS = [
  'methodPersonal',
  'methodReflective',
  'methodExamples',
  'methodMilitary',
];

type CategoryFilter = 'all' | 'ssb' | 'mind' | 'character' | 'relationships';

const FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All (16)' },
  { id: 'character', label: 'Character' },
  { id: 'ssb', label: 'SSB & Comms' },
  { id: 'mind', label: 'Mind & Healing' },
  { id: 'relationships', label: 'Relationships' },
];

export function TrainingSection({ onOpenLightbox, images }: TrainingSectionProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const visibleOfferings =
    filter === 'all' ? OFFERINGS : OFFERINGS.filter((item) => item.category === filter);

  return (
    <>
      {/* PAGE 5: MY TRAINING OFFERINGS */}
      <section id="training" className="relative bg-[#100B0A] border-t border-white/5 overflow-hidden">
        {/* Top group cheering banner */}
        <div className="relative h-36 sm:h-48 lg:h-56 w-full overflow-hidden">
          <SafeImage
            src={images.offeringsBanner}
            alt="Large batch of Soldier Unplugged trainees celebrating in formals"
            className="w-full h-full"
            imgClassName="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#100B0A] via-[#100B0A]/35 to-transparent" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16 -mt-9 relative z-10">
          <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
            05. What You Will Work On
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
            My Training Offerings
          </h2>
          <div className="section-rule mt-3 mb-4" />

          <p className="text-[15px] sm:text-base text-[#D8CFC6] leading-relaxed max-w-3xl">
            My training is not limited to SSB preparation. It is a holistic personality development
            &amp; life transformation program focusing on the{' '}
            <strong className="text-[#E5B352] font-semibold">
              Physical, Mental, Emotional, Social &amp; Spiritual
            </strong>{' '}
            dimension of an individual to include:
          </p>

          {/* Interactive Filter Controls */}
          <div
            className="flex flex-wrap items-center gap-1.5 mt-8 p-1 bg-[#181210] border border-white/10 rounded-lg w-fit"
            role="tablist"
            aria-label="Filter training offerings"
          >
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#E5B352] text-[#100B0A]'
                      : 'text-[#C9BFB4] hover:text-[#F5F1EA]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* 01 - 15 Hairline List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 mt-5">
            {visibleOfferings.map((item) => (
              <div
                key={item.number}
                className="flex items-start gap-3 py-2.5 sm:py-3 border-b border-white/10 hover:border-[#E5B352]/40 transition-colors"
              >
                <span className="font-mono-num text-xs sm:text-sm font-semibold text-[#E5B352] shrink-0 pt-0.5">
                  {item.number}
                </span>
                <span className="text-sm sm:text-[15px] text-[#F5F1EA] leading-snug">
                  {item.title}
                </span>
              </div>
            ))}
          </div>

          {/* Featured 16 / Mental Conditioning */}
          {(filter === 'all' || filter === 'mind') && (
            <div className="mt-6 hairline-brass rounded-lg p-5 sm:p-6">
              <div className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#E5B352] font-semibold">
                {MENTAL_CONDITIONING_FEATURE.number}. {MENTAL_CONDITIONING_FEATURE.title}
              </div>
              <p className="text-sm sm:text-base text-[#F5F1EA] leading-relaxed mt-2 max-w-4xl">
                {MENTAL_CONDITIONING_FEATURE.description}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* PAGE 6: MY TRAINING METHODOLOGY */}
      <section className="py-12 sm:py-16 bg-[#120D0B] border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
            06. Real And Raw
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
            My Training Methodology
          </h2>
          <div className="section-rule mt-3 mb-4" />

          <p className="text-sm sm:text-lg text-[#D8CFC6] max-w-3xl leading-relaxed mb-6">
            Provide clarity of perception by giving a broader perspective{' '}
            <strong className="text-[#E5B352] font-semibold">
              not from the books but from experience
            </strong>{' '}
            (Real and Raw).
          </p>

          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            {METHODOLOGY_ITEMS.map((item, idx) => {
              const imgSrc = images[METHOD_IMAGE_KEYS[idx]] || item.image;
              return (
              <figure key={item.title} className="group">
                <div className="relative rounded-lg overflow-hidden border border-white/10 aspect-[4/3] bg-[#181210]">
                  <SafeImage
                    src={imgSrc}
                    alt={item.title}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    onClick={() =>
                      onOpenLightbox({
                        src: imgSrc,
                        title: item.title,
                        caption: item.caption,
                      })
                    }
                  />
                  <div className="pointer-events-none absolute top-2 right-2 w-7 h-7 rounded bg-black/60 text-[#F5F1EA] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Expand className="w-3.5 h-3.5" />
                  </div>
                </div>
                <figcaption className="mt-2 sm:mt-3">
                  <h3 className="font-display text-sm sm:text-lg uppercase tracking-[0.06em] text-[#F5F1EA] leading-tight">
                    {item.title}
                  </h3>
                  <p className="hidden sm:block text-xs sm:text-sm text-[#9A8D81] mt-1 leading-relaxed">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
