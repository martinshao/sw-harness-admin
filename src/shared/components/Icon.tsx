import type { CSSProperties } from 'react';
const paths = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  customers:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  plans: 'M5 4h14v17H5zM9 4V2h6v2M8 9h8M8 13h8M8 17h5',
  search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  refresh:
    'M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 11-2l3 7M4 12l3 7a7 7 0 0 0 11-2',
  plus: 'M12 5v14M5 12h14',
  density: 'M4 4h16M4 10h16M4 16h16M4 22h16',
  chevron: 'M6 9l6 6 6-6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  close: 'M6 6l12 12M6 18L18 6',
  collapse: 'M4 5h16M4 12h16M4 19h16M10 8l-4 4 4 4',
};
export function Icon({
  name,
  size = 16,
  style,
  className,
}: {
  name: keyof typeof paths;
  size?: number;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <svg
      className={`ui-icon ${className ?? ''}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      <path d={paths[name]} />
    </svg>
  );
}
