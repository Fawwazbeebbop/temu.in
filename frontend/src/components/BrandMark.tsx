export interface BrandMarkProps {
  height?: number;
  className?: string;
}

export function BrandMark({ height = 34, className }: BrandMarkProps) {
  return (
    <img
      src="/Primary%20Logo.svg"
      alt="temu.in"
      height={height}
      width={Math.round((height * 172) / 58)}
      className={className}
      style={{
        height,
        width: 'auto',
        aspectRatio: '172 / 58',
        objectFit: 'contain',
      }}
    />
  );
}
