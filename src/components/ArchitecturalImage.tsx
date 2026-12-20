import { useState, type CSSProperties } from 'react';

interface ArchitecturalImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  loading?: 'eager' | 'lazy';
  fallbackTitle?: string;
}

export function ArchitecturalImage({
  src,
  alt,
  className = '',
  style,
  loading = 'lazy',
  fallbackTitle,
}: ArchitecturalImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161920] via-[#101217] to-[#090A0C] text-[#9A9892] p-6 ${className}`}
        style={style}
        role="img"
        aria-label={alt}
      >
        <svg
          width="48"
          height="32"
          viewBox="0 0 48 32"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-50"
        >
          <path
            d="M4 26L14 10H38L44 26H4Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path d="M18 10V26M30 10V26" stroke="currentColor" strokeWidth="1" />
        </svg>
        <span className="font-display text-lg text-[#F4F2EE]/80 text-center">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      style={style}
    />
  );
}
