import { useState } from 'react';
import { ArrowRight, Bookmark, Check } from 'lucide-react';
import { MONK_FAMILY_PHOTOS, PROMISES_18, RULES_CONTRASTS } from '../data/brochure';
import { SafeImage } from './SafeImage';
import type { LightboxAsset } from './LightboxModal';

interface RulesAndMonkFamilyProps {
  onOpenLightbox: (asset: LightboxAsset) => void;
  texts: Record<string, string>;
  images: Record<string, string>;
}

const MONK_FAMILY_IMAGE_KEYS = ['monkFamily1', 'monkFamily2', 'monkFamily3'] as const;

export function RulesAndMonkFamily({ onOpenLightbox, texts, images }: RulesAndMonkFamilyProps) {
  const silhouetteSrc = images.rulesSilhouette || '/assets/brochure/rules_silhouette.jpg';
  const [savedPromises, setSavedPromises] = useState<string[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const togglePromise = (num: string) => {
    setSavedPromises((prev) =>
      prev.includes(num) ? prev.filter((id) => id !== num) : [...prev, num]
    );
  };

  const displayedPromises = showSavedOnly
    ? PROMISES_18.filter((p) => savedPromises.includes(p.num))
    : PROMISES_18;

  return (
    <>
      {/* PAGE 7: RULES OF THIS GROUND */}
      <section
        id="rules"
        className="relative py-12 sm:py-16 bg-[#100B0A] border-t border-white/5 overflow-hidden"
      >
        {/* Dramatic silhouette right backdrop on desktop */}
        <div className="pointer-events-none hidden lg:block absolute right-0 bottom-0 top-0 w-[44%] overflow-hidden">
          <img
            src={silhouetteSrc}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#100B0A] via-[#100B0A]/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#100B0A] via-transparent to-[#100B0A]/80" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
                07. No Shortcuts Here
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
                Rules Of This Ground
              </h2>
              <div className="section-rule mt-3 mb-6" />

              {/* Core 3 Contrasts */}
              <div className="divide-y divide-white/10 border-y border-white/10 mb-6">
                {RULES_CONTRASTS.map((row) => (
                  <div
                    key={row.avoid}
                    className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <span className="text-base sm:text-lg text-[#F5F1EA]">{row.avoid}</span>
                    <span className="inline-flex items-center gap-2 font-display text-lg sm:text-xl font-semibold tracking-wide text-[#E5B352] whitespace-nowrap">
                      <ArrowRight className="w-4 h-4 shrink-0" />
                      {row.demand}
                    </span>
                  </div>
                ))}
              </div>

              {/* Advisory */}
              <div className="mb-6">
                <p className="text-xs uppercase tracking-[0.16em] text-[#E5B352] font-semibold mb-2">
                  Advisory
                </p>
                <p className="text-[15px] sm:text-base text-[#D8CFC6] mb-4">
                  This training is not for those who want shortcuts. This is for those who are
                  ready to:
                </p>
                <ul className="space-y-2 text-[15px] sm:text-base font-medium text-[#F5F1EA]">
                  <li>— Take ownership of their life</li>
                  <li>— Kill excuses</li>
                  <li>— Build character before career</li>
                  <li>— Become strong before becoming successful</li>
                </ul>
                <p className="text-sm italic text-[#9A8D81] mt-4">
                  PS: You may not like it initially. But you will respect yourself after it.
                </p>
              </div>

              {/* The Final Order */}
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#E5B352] font-semibold mb-3">
                  The Final Order
                </p>
                <p className="text-[15px] sm:text-base leading-[1.75] text-[#D8CFC6]">
                  I do not promise selection. I promise{' '}
                  <strong className="text-[#E5B352] font-semibold">TRANSFORMATION</strong> – From
                  confused to clear. From weak to disciplined. From scared to responsible. From
                  average to awakened. Not followers. Not fragile dreamers. I build warriors of
                  life. If you are ready to stop complaining &amp; start becoming –{' '}
                  <strong className="text-[#F5F1EA] font-semibold">Step forward.</strong>
                </p>
              </div>
            </div>

            {/* Mobile silhouette image */}
            <div className="lg:hidden">
              <SafeImage
                src={silhouetteSrc}
                alt="Soldier standing with a kukri behind his back"
                className="w-full max-w-sm mx-auto aspect-[3/4] rounded-lg border border-white/10"
                imgClassName="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          {/* Signature Hindi Quote Banner */}
          <div className="mt-7 rounded-lg bg-[#821D2A] px-5 sm:px-8 py-4 sm:py-5 text-center">
            <p className="font-display text-lg sm:text-2xl italic tracking-wide text-[#F5F1EA]">
              {texts.rulesQuoteHindi || '“Yahan comfort nahi milega. Yahan aapko khud se milaya jayega…”'}
            </p>
          </div>
        </div>
      </section>

      {/* PAGE 8: 18 PROMISES WE KEEP */}
      <section className="py-12 sm:py-16 bg-[#120D0B] border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
                08. 18 Promises We Keep
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
                Why The Monk Family?
              </h2>
              <div className="section-rule mt-3" />
            </div>

            {/* Interactive bookmark filter */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSavedOnly(false)}
                className={`px-3.5 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  !showSavedOnly
                    ? 'bg-[#E5B352] text-[#100B0A]'
                    : 'bg-[#181210] border border-white/10 text-[#C9BFB4] hover:text-[#F5F1EA]'
                }`}
              >
                All 18
              </button>
              <button
                type="button"
                onClick={() => setShowSavedOnly(true)}
                className={`px-3.5 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  showSavedOnly
                    ? 'bg-[#E5B352] text-[#100B0A]'
                    : 'bg-[#181210] border border-white/10 text-[#C9BFB4] hover:text-[#F5F1EA]'
                }`}
              >
                Saved ({savedPromises.length})
              </button>
            </div>
          </div>

          {displayedPromises.length === 0 ? (
            <div className="hairline-card rounded-lg p-10 text-center">
              <p className="text-[#C9BFB4]">
                Tap any promise to bookmark the lines that hit closest to home.
              </p>
              <button
                type="button"
                onClick={() => setShowSavedOnly(false)}
                className="mt-4 px-4 py-2 text-xs font-bold uppercase tracking-wide bg-[#E5B352] text-[#100B0A] rounded"
              >
                View All 18 Promises
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
              {displayedPromises.map((promise) => {
                const isSaved = savedPromises.includes(promise.num);
                return (
                  <button
                    key={promise.num}
                    type="button"
                    onClick={() => togglePromise(promise.num)}
                    className={`w-full text-left flex items-start justify-between gap-3 py-2.5 sm:py-3 border-b transition-colors cursor-pointer group ${
                      isSaved
                        ? 'border-[#E5B352]/70'
                        : 'border-white/10 hover:border-[#E5B352]/40'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono-num text-xs sm:text-sm font-semibold text-[#E5B352] shrink-0 pt-0.5">
                        {promise.num}
                      </span>
                      <span
                        className={`text-sm sm:text-[15px] leading-snug ${
                          isSaved ? 'text-[#E5B352] font-medium' : 'text-[#F5F1EA]'
                        }`}
                      >
                        {promise.text}
                      </span>
                    </div>
                    <span className="shrink-0 pt-0.5 text-[#9A8D81] group-hover:text-[#E5B352] transition-colors">
                      {isSaved ? (
                        <Check className="w-4 h-4 text-[#E5B352]" />
                      ) : (
                        <Bookmark className="w-4 h-4 opacity-50 group-hover:opacity-100" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <p className="font-display text-xl sm:text-2xl font-bold text-[#E5B352] text-center mt-7 tracking-wide">
            {texts.monkClosingLine || 'We walk with you, not above you.'}
          </p>
        </div>
      </section>

      {/* PAGE 9: NOT A COACHING PROGRAM */}
      <section className="py-12 sm:py-16 bg-[#100B0A] border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
            09. Not A Coaching Program
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
            Why The Monk Family?
          </h2>
          <div className="section-rule mt-3 mb-6" />

          {/* 3-photo documentary strip from PDF Page 9 */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-7">
            {MONK_FAMILY_PHOTOS.map((photo, idx) => {
              const liveSrc = images[MONK_FAMILY_IMAGE_KEYS[idx]] || photo.src;
              return (
                <SafeImage
                  key={MONK_FAMILY_IMAGE_KEYS[idx]}
                  src={liveSrc}
                  alt={photo.alt}
                  className="w-full aspect-[4/3] rounded-lg border border-white/10"
                  imgClassName="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  onClick={() =>
                    onOpenLightbox({
                      src: liveSrc,
                      title: 'The Monk Family',
                      caption: photo.caption,
                    })
                  }
                />
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 text-[15px] sm:text-base leading-[1.75] text-[#D8CFC6]">
            <div className="space-y-6">
              <p>
                <span className="text-[#E5B352] mr-2 font-bold">■</span>
                If you are coming here expecting a fixed SSB simulation, same GTO tasks, same
                rehearsed obstacles, same predictable structures — this is not your place.
              </p>

              <div>
                <p className="font-medium text-[#F5F1EA]">
                  <span className="text-[#E5B352] mr-2 font-bold">■</span>
                  You will not get GTO ground setups here.
                </p>
                <ul className="mt-2 pl-6 space-y-1.5 text-[#C9BFB4]">
                  <li>— No Individual Obstacles course.</li>
                  <li>— No Snake Race course.</li>
                  <li>— No ready-made tasks to practice and repeat.</li>
                </ul>
              </div>

              <p>
                <span className="text-[#E5B352] mr-2 font-bold">■</span>
                Yes, you will be given the basic ideas and understanding of the structures but not
                to copy them – to break them, adapt them, and think beyond them. Because in real
                assessment, and in real life, no one lays out the course for you.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <p className="font-medium text-[#F5F1EA]">
                  <span className="text-[#E5B352] mr-2 font-bold">■</span>
                  Here, in the mountains, training goes beyond fixed patterns.
                </p>
                <ul className="mt-2 pl-6 space-y-1.5 text-[#C9BFB4]">
                  <li>— We work on your body — so it stops giving excuses.</li>
                  <li>— We work on your mind — so it stops seeking shortcuts.</li>
                  <li>— We work on your character — so it stands when no one is watching.</li>
                </ul>
              </div>

              <p>
                <span className="text-[#E5B352] mr-2 font-bold">■</span>
                You will run, climb, struggle, adapt.
              </p>
              <p>
                <span className="text-[#E5B352] mr-2 font-bold">■</span>
                You will fail in front of others, and still learn to stand as a team.
              </p>
              <p>
                <span className="text-[#E5B352] mr-2 font-bold">■</span>
                You will stop looking for “right answers” and start creating your own. Because SSB
                is not about how well you repeat a structure. It is about how you respond when
                there is no structure. And that is exactly what we build here.
              </p>
            </div>
          </div>

          {/* Crimson Manifesto Box */}
          <div className="mt-7 rounded-lg bg-[#821D2A] p-5 sm:p-8">
            <p className="text-[15px] sm:text-lg leading-relaxed text-[#F5F1EA]">
              I don’t mentor you for five days of SSB. I mentor you for a lifetime of battles, not
              to build bodies with medals, but souls with meaning, minds with maturity &amp;
              character with moral strength. If you are ready to fight your weaknesses, to
              discipline your desires, and to craft the strongest version of yourself – The Monk
              Family is waiting for you.
            </p>
            <p className="font-display text-lg sm:text-xl italic font-semibold text-[#F5F1EA] mt-5 tracking-wide">
              PS: This is not a coaching program. This is a battlefield of self-mastery.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
