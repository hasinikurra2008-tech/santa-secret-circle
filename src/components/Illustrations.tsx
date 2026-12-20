import React, { useState } from 'react';
import { Gift } from 'lucide-react';

export const CircleCrestLogo: React.FC<{ className?: string }> = ({
  className = 'w-9 h-9',
}) => (
  <svg
    viewBox="0 0 44 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle
      cx="22"
      cy="22"
      r="20"
      stroke="#C8A253"
      strokeWidth="1.4"
      strokeDasharray="3 2"
    />
    <circle cx="22" cy="22" r="16.5" fill="#0D1B2A" stroke="#C8A253" strokeWidth="1" />
    <path
      d="M15.5 21.5H28.5V29.5C28.5 30.0523 28.0523 30.5 27.5 30.5H16.5C15.9477 30.5 15.5 30.0523 15.5 29.5V21.5Z"
      stroke="#FAF7F0"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <path
      d="M14.25 18.5C14.25 17.9477 14.6977 17.5 15.25 17.5H28.75C29.3023 17.5 29.75 17.9477 29.75 18.5V21.5H14.25V18.5Z"
      stroke="#FAF7F0"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <path d="M22 17.5V30.5" stroke="#C8A253" strokeWidth="1.4" />
    <path
      d="M22 17.5C22 15.2 20.1 13.5 18.2 13.8C16.8 14.05 16.4 15.8 17.6 16.7C18.6 17.45 20.6 17.5 22 17.5Z"
      stroke="#C8A253"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path
      d="M22 17.5C22 15.2 23.9 13.5 25.8 13.8C27.2 14.05 27.6 15.8 26.4 16.7C25.4 17.45 23.4 17.5 22 17.5Z"
      stroke="#C8A253"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

export const GiftRibbonDivider: React.FC = () => (
  <div className="flex items-center gap-3 my-4" aria-hidden="true">
    <div className="h-px flex-1 bg-[#0D1B2A]/12" />
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 2L11.8 7.6L17.5 9.5L11.8 11.4L10 17L8.2 11.4L2.5 9.5L8.2 7.6L10 2Z"
        stroke="#C8A253"
        strokeWidth="1.2"
        fill="rgba(200,162,83,0.18)"
      />
    </svg>
    <div className="h-px flex-1 bg-[#0D1B2A]/12" />
  </div>
);

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = "Santa's Secret Circle",
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B2822] to-[#0D1B2A] text-[#FAF7F0] p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-full border border-[#C8A253]/50 flex items-center justify-center mb-3 bg-[#C8A253]/10">
          <Gift className="w-5 h-5 text-[#C8A253]" />
        </div>
        <p className="font-display text-base text-[#FAF7F0]">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
