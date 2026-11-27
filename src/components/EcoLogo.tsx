import { useState } from 'react';
import leafEarthIconUrl from '../assets/images/ecobio_leaf_earth_icon_1795538030387.jpg';

interface EcoLogoProps {
  size?: number;
  className?: string;
}

export function EcoLogo({ size = 28, className = '' }: EcoLogoProps) {
  const [imageError, setImageError] = useState(false);

  if (imageError) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <circle
          cx="16"
          cy="16"
          r="14"
          className="stroke-eco-600 dark:stroke-eco-400"
          strokeWidth="2.25"
        />
        <path
          d="M16 7.5C16 7.5 10.5 13.7 10.5 18.2C10.5 21.3 12.96 23.75 16 23.75C19.04 23.75 21.5 21.3 21.5 18.2C21.5 13.7 16 7.5 16 7.5Z"
          className="fill-eco-600/15 stroke-eco-600 dark:fill-eco-400/20 dark:stroke-eco-400"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M16 12.5V21.5M16 17.5C17.8 17.5 19 16.4 19.3 15"
          className="stroke-eco-800 dark:stroke-eco-300"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ${className}`}
    >
      <img
        src={leafEarthIconUrl}
        alt="EcoBioApp circular leaf and earth icon"
        referrerPolicy="no-referrer"
        onError={() => setImageError(true)}
        className="h-full w-full scale-[1.22] object-cover"
      />
    </span>
  );
}
