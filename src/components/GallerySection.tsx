import { useState } from 'react';
import { ArrowRight, Check, Download, Expand, Image as ImageIcon } from 'lucide-react';
import { downloadImageFile, type GalleryPhoto } from '../lib/cms';
import type { LightboxAsset } from './LightboxModal';

interface GallerySectionProps {
  photos: GalleryPhoto[];
  loading: boolean;
  hasMore: boolean;
  onOpenAllGallery: () => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
}

export function GallerySection({
  photos,
  loading,
  hasMore,
  onOpenAllGallery,
  onOpenLightbox,
}: GallerySectionProps) {
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const previewPhotos = photos.slice(0, 6);

  const handleDownload = async (photo: GalleryPhoto) => {
    await downloadImageFile(photo.imageUrl, photo.caption || photo.batchLabel || 'batch-photo');
    setDownloadedId(photo.id);
    window.setTimeout(() => {
      setDownloadedId((curr) => (curr === photo.id ? null : curr));
    }, 2000);
  };

  return (
    <section id="gallery" className="py-12 sm:py-16 bg-[#120D0B] border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
              Moments From The Mountains
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
              Batch Gallery
            </h2>
            <div className="section-rule mt-3" />
          </div>

          {photos.length > 0 && (
            <button
              type="button"
              onClick={onOpenAllGallery}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] bg-[#1D1513] border border-[#E5B352]/50 text-[#E5B352] rounded hover:bg-[#E5B352] hover:text-[#100B0A] transition-colors cursor-pointer whitespace-nowrap w-fit"
            >
              Show More
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {loading ? (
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
        ) : previewPhotos.length === 0 ? (
          <div className="hairline-card rounded-lg p-8 text-center">
            <ImageIcon className="w-7 h-7 text-[#E5B352]/70 mx-auto mb-2.5" />
            <p className="text-sm sm:text-base text-[#C9BFB4]">
              Batch photographs will appear here soon. Check back for fresh memories from the Monk
              Family.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {previewPhotos.map((photo) => {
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
                        <h3 className="font-display text-lg font-bold tracking-wide text-[#F5F1EA] leading-snug">
                          {photo.caption}
                        </h3>
                        {photo.message && (
                          <p className="text-sm text-[#C9BFB4] leading-relaxed line-clamp-3 pt-0.5">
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

            {hasMore && (
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={onOpenAllGallery}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-[0.08em] bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Show More Photos
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
