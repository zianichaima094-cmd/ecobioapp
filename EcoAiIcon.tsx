interface EcoAiIconProps {
  size?: number;
  className?: string;
}

export function EcoAiIcon({ size = 32, className = '' }: EcoAiIconProps) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-eco-600 text-white shadow-xs dark:bg-eco-600 dark:text-white ${className}`}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.54)}
        height={Math.round(size * 0.54)}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M21.2 3.4L2.8 10.6C1.9 10.95 1.92 12.22 2.83 12.54L8.6 14.55L18.2 6.5L11.2 15.65L16.75 19.65C17.56 20.23 18.7 19.8 18.92 18.82L22.35 4.42C22.54 3.63 21.96 3.1 21.2 3.4Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}
