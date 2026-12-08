import { useState } from 'react';
import { Layers } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  title?: string;
  subtitle?: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function SmartImage({
  src,
  alt,
  title,
  subtitle,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#07152F] via-[#0F244D] to-[#1E3A8A] flex flex-col justify-between p-6 text-white ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="relative z-10 flex items-center justify-between">
          <span className="text-xs font-mono tracking-wider text-blue-200">
            SISCO STUDIO ARCHIVE
          </span>
          <Layers className="h-4 w-4 text-blue-300" aria-hidden="true" />
        </div>
        <div className="relative z-10 mt-auto">
          {subtitle && <p className="text-xs text-blue-200 mb-1">{subtitle}</p>}
          <p className="font-display text-lg font-semibold leading-snug text-white">
            {title || alt}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-100 ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
