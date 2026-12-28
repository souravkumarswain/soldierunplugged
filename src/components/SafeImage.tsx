import { useState } from 'react';
import { Shield } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  onClick?: () => void;
  loading?: 'lazy' | 'eager';
  objectPosition?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  onClick,
  loading = 'lazy',
  objectPosition,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#1E1614] text-[#9A8D81] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shield className="w-7 h-7 mb-2 text-[#E5B352]/70" />
        <span className="text-xs leading-snug max-w-[180px]">{alt}</span>
      </div>
    );
  }

  const content = (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={objectPosition ? { objectPosition } : undefined}
      className={imgClassName}
    />
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`block text-left overflow-hidden group cursor-zoom-in ${className}`}
        aria-label={`View full image: ${alt}`}
      >
        {content}
      </button>
    );
  }

  return <div className={`overflow-hidden ${className}`}>{content}</div>;
}
