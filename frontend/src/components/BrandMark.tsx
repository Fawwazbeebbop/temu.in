export interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 24 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 5.5C5 4.11929 6.11929 3 7.5 3H16.5C17.8807 3 19 4.11929 19 5.5V11.5C19 12.8807 17.8807 14 16.5 14H12L8.5 17.5V14H7.5C6.11929 14 5 12.8807 5 11.5V5.5Z"
        fill="#2563EB"
      />
      <circle cx="9.5" cy="8.5" r="1.5" fill="#FFFFFF" />
      <circle cx="14.5" cy="8.5" r="1.5" fill="#60A5FA" />
      <circle cx="16.5" cy="18.5" r="2.2" fill="#60A5FA" />
    </svg>
  );
}
