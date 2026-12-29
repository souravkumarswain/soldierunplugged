import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Download, Expand, Home, Image as ImageIcon, Loader2, ShieldCheck } from 'lucide-react';
import { downloadImageFile, type GalleryPhoto } from '../lib/cms';
import type { LightboxAsset } from './LightboxModal';

interface GalleryPageProps {
  brandName: string;
  logoSrc: string;
  photos: GalleryPhoto[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  isAdmin: boolean;
  onBack: () => void;
  onOpenAdmin: () => void;
  onLoadMore: () => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
}

export function GalleryPage({
  brandName,
  logoSrc,
  photos,
  loading,
  loadingMore,
  hasMore,
  isAdmin,
  onBack,
  onOpenAdmin,
  onLoadMore,
  onOpenLightbox,
}: GalleryPageProps) {
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Lazy load next page from Firestore as user scrolls near the bottom
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loadingMore || loading || batchFilter !== 'ALL') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: '280px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [batchFilter, hasMore, loading, loadingMore, onLoadMore]);

  const batchTags = useMemo(() => {
    const tags = new Set<string>();
    photos.forEach((p) => {
      const clean = p.batchLabel.trim();
      if (clean) tags.add(clean);
    });
    return Array.from(tags);
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    if (batchFilter === 'ALL') return photos;
    return photos.filter((p) => p.batchLabel.trim() === batchFilter);
  }, [batchFilter, photos]);

  const handleDownload = async (photo: GalleryPhoto) => {
    await downloadImageFile(photo.imageUrl, photo.caption || photo.batchLabel || 'batch-photo');
    setDownloadedId(photo.id);
    window.setTimeout(() => {
      setDownloadedId((curr) => (curr === photo.id ? null : curr));
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#100B0A] text-[#F5F1EA] flex flex-col">
      {/* Sticky Gallery Page Header with Back & Home */}
      <header className="sticky top-0 z-40 h-14 sm:h-16 bg-[#100B0A]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 text-xs font-bold uppercase tracking-[0.08em] bg-[#1D1513] border border-white/15 text-[#F5F1EA] rounded hover:border-[#E5B352] hover:text-[#E5B352] transition-colors cursor-pointer shrink-0"
              aria-label="Back to home page"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-2 min-w-0 cursor-pointer group"
            >
              <img
                src={logoSrc}
                alt={`${brandName} logo`}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover shrink-0"
              />
              <span className="hidden sm:inline font-display text-lg font-bold uppercase tracking-[0.06em] text-[#F5F1EA] truncate group-hover:text-[#E5B352] transition-colors">
                {brandName}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 text-xs font-bold uppercase tracking-[0.08em] bg-[#211916] text-[#E5B352] border border-[#E5B352]/60 rounded hover:bg-[#E5B352] hover:text-[#100B0A] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 text-xs font-bold uppercase tracking-[0.08em] bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" />
              Home
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
              Full Photo Archive
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1">
              Batch Gallery
            </h1>
            <div className="section-rule mt-3" />
          </div>

          {batchTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBatchFilter('ALL')}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  batchFilter === 'ALL'
                    ? 'bg-[#E5B352] text-[#100B0A]'
                    : 'bg-[#181210] border border-white/10 text-[#C9BFB4] hover:text-[#F5F1EA]'
                }`}
              >
                All ({photos.length})
              </button>
              {batchTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setBatchFilter(tag)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    batchFilter === tag
                      ? 'bg-[#E5B352] text-[#100B0A]'
                      : 'bg-[#181210] border border-white/10 text-[#C9BFB4] hover:text-[#F5F1EA]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading && photos.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="hairline-card rounded-lg overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-white/5" />
                <div className="p-4 space-y-2">
                  <div className="h-4 w-2/3 bg-white/10 rounded" />
                  <div className="h-3 w-full bg-white/5 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="hairline-card rounded-lg p-10 text-center">
            <ImageIcon className="w-8 h-8 text-[#E5B352]/70 mx-auto mb-3" />
            <p className="text-sm sm:text-base text-[#C9BFB4]">
              No batch pictures found yet.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filteredPhotos.map((photo) => {
                const isSaved = downloadedId === photo.id;
                return (
                  <article
                    key={photo.id}
                    className="hairline-card rounded-lg overflow-hidden flex flex-col group"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox({
                          src: photo.imageUrl,
                          title: photo.caption,
                          caption: photo.batchLabel || undefined,
                          message: photo.message || undefined,
                          downloadable: true,
                        })
                      }
                      className="relative aspect-[4/3] w-full overflow-hidden bg-[#100B0A] cursor-pointer block"
                      aria-label={`View full photo: ${photo.caption}`}
                    >
                      <img
                        src={photo.imageUrl}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="p-4 flex flex-col flex-1 gap-2.5">
                      <div className="flex-1 space-y-1">
                        {photo.batchLabel && (
                          <div className="font-mono-num text-[11px] uppercase tracking-[0.12em] text-[#E5B352] font-semibold">
                            {photo.batchLabel}
                          </div>
                        )}
                        <h2 className="font-display text-lg font-bold tracking-wide text-[#F5F1EA] leading-snug">
                          {photo.caption}
                        </h2>
                        {photo.message && (
                          <p className="text-sm text-[#C9BFB4] leading-relaxed whitespace-pre-line pt-0.5">
                            {photo.message}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => void handleDownload(photo)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[#E5B352] text-[#100B0A] hover:bg-[#F0C46C] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {isSaved ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          {isSaved ? 'Saved' : 'Download'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenLightbox({
                              src: photo.imageUrl,
                              title: photo.caption,
                              caption: photo.batchLabel || undefined,
                              message: photo.message || undefined,
                              downloadable: true,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#C9BFB4] hover:text-[#F5F1EA] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Expand className="w-3.5 h-3.5" />
                          Full View
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Lazy-loading sentinel & explicit fallback button */}
            {batchFilter === 'ALL' && (
              <div ref={sentinelRef} className="mt-8 flex flex-col items-center gap-3">
                {loadingMore ? (
                  <div className="inline-flex items-center gap-2 text-sm text-[#C9BFB4]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#E5B352]" />
                    Loading more photos...
                  </div>
                ) : hasMore ? (
                  <button
                    type="button"
                    onClick={onLoadMore}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#1D1513] border border-[#E5B352]/50 text-[#E5B352] rounded hover:bg-[#E5B352] hover:text-[#100B0A] transition-colors cursor-pointer"
                  >
                    Load More Photos
                  </button>
                ) : (
                  <p className="text-xs text-[#786D63]">All gallery photos loaded.</p>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
