import { useEffect, useState } from 'react';
import { Check, Download, X } from 'lucide-react';
import { downloadImageFile } from '../lib/cms';

export interface LightboxAsset {
  src: string;
  title: string;
  caption?: string;
  message?: string;
  isQr?: boolean;
  downloadable?: boolean;
}

interface LightboxModalProps {
  asset: LightboxAsset | null;
  onClose: () => void;
}

export function LightboxModal({ asset, onClose }: LightboxModalProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(false);
    if (!asset) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [asset, onClose]);

  if (!asset) return null;

  const canDownload = Boolean(asset.isQr || asset.downloadable);

  const handleDownload = async () => {
    const filename = asset.isQr ? 'Soldier_Unplugged_Registration_QR' : asset.title;
    await downloadImageFile(asset.src, filename);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
    >
      <div
        className="relative max-w-4xl w-full flex flex-col items-center gap-4 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h3 className="font-display text-lg sm:text-xl uppercase tracking-wide text-[#F5F1EA] truncate">
              {asset.title}
            </h3>
            {asset.caption && (
              <p className="text-xs sm:text-sm text-[#E5B352] truncate">{asset.caption}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canDownload && (
              <button
                type="button"
                onClick={() => void handleDownload()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-wide bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {saved ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                {saved ? 'Saved' : asset.isQr ? 'Save QR' : 'Download'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-10 h-10 rounded bg-[#211916] text-[#F5F1EA] border border-white/15 hover:border-[#E5B352] transition-colors cursor-pointer"
              aria-label="Close viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          className={`max-h-[68vh] w-full flex items-center justify-center rounded-lg overflow-hidden ${
            asset.isQr ? 'bg-white p-6 max-w-md mx-auto' : 'bg-[#181210]'
          }`}
        >
          <img
            src={asset.src}
            alt={asset.title}
            referrerPolicy="no-referrer"
            className="max-h-[64vh] w-auto object-contain"
          />
        </div>

        {asset.message && (
          <div className="w-full max-h-[18vh] overflow-y-auto rounded-lg bg-[#181210] border border-white/10 px-4 py-3">
            <p className="text-sm text-[#D8CFC6] leading-relaxed whitespace-pre-line">
              {asset.message}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
