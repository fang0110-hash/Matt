import { useState } from 'react';
import bearTutorImg from '../assets/images/mascot_bear_tutor_1795788320167.jpg';
import celebrateStarImg from '../assets/images/mascot_celebrate_star_1795788320863.jpg';
import thinkingOwlImg from '../assets/images/mascot_thinking_owl_1795788320896.jpg';

export type MascotVariant = 'tutor' | 'celebrate' | 'owl';

interface MascotImageProps {
  variant: MascotVariant;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const MASCOT_ASSETS: Record<
  MascotVariant,
  { src: string; alt: string; fallbackLabel: string; bg: string }
> = {
  tutor: {
    src: bearTutorImg,
    alt: '戴圓框眼鏡拿著鉛筆與數學筆記本的小熊老師手繪插畫',
    fallbackLabel: '小熊老師',
    bg: 'bg-[#FFFBF2]',
  },
  celebrate: {
    src: celebrateStarImg,
    alt: '開心地舉起雙手歡呼並圍繞著手繪星星的小熊插畫',
    fallbackLabel: '答對歡呼',
    bg: 'bg-[#FFFBF2]',
  },
  owl: {
    src: thinkingOwlImg,
    alt: '拿著放大鏡仔細觀察數學筆記本的小貓頭鷹手繪插畫',
    fallbackLabel: '貓頭鷹偵探',
    bg: 'bg-[#FFFBF2]',
  },
};

const SIZE_CLASS = {
  sm: 'w-14 h-14',
  md: 'w-20 h-20 sm:w-24 sm:h-24',
  lg: 'w-28 h-28 sm:w-32 sm:h-32',
};

export function MascotImage({
  variant,
  size = 'md',
  className = '',
}: MascotImageProps) {
  const [failed, setFailed] = useState(false);
  const asset = MASCOT_ASSETS[variant];

  return (
    <div
      className={`${SIZE_CLASS[size]} ${asset.bg} rounded-2xl border-2 border-[#3E3228] shadow-[2px_2px_0px_#3E3228] overflow-hidden shrink-0 flex items-center justify-center ${className}`}
    >
      {!failed ? (
        <img
          src={asset.src}
          alt={asset.alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-2 text-center">
          <svg
            viewBox="0 0 48 48"
            className="w-9 h-9 text-[#7A5638]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="14" cy="14" r="5" fill="#D9A87E" />
            <circle cx="34" cy="14" r="5" fill="#D9A87E" />
            <circle cx="24" cy="26" r="14" fill="#E8BF99" />
            <circle cx="19" cy="24" r="1.5" fill="#2D231B" />
            <circle cx="29" cy="24" r="1.5" fill="#2D231B" />
            <path d="M21 30 Q24 33 27 30" />
          </svg>
          <span className="text-[10px] font-bold text-[#6B5B4E] mt-0.5">
            {asset.fallbackLabel}
          </span>
        </div>
      )}
    </div>
  );
}
