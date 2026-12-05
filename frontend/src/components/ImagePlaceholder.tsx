export interface ImagePlaceholderProps {
  className?: string;
  iconSize?: number;
}

export function ImagePlaceholder({
  className,
  iconSize = 28,
}: ImagePlaceholderProps) {
  return (
    <div className={className}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="5"
          width="18"
          height="14"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <circle cx="8.5" cy="10" r="1.5" fill="currentColor" />
        <path
          d="M5 17L10 12.5L13.5 15.5L16.5 13L19 17"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>Tanpa Foto</span>
    </div>
  );
}
