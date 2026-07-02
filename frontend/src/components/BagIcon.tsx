interface Props {
  color?: string;
  size?: number;
}

function BagIcon({ color = '#a9835a', size = 48 }: Props) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <path
        d="M22 16h20l4 8c6 4 8 10 8 16 0 10-9 18-22 18S10 50 10 40c0-6 2-12 8-16z"
        fill={color}
        stroke="#241a10"
        strokeWidth="2"
      />
      <path d="M24 16c0-4 3-8 8-8s8 4 8 8" stroke="#241a10" strokeWidth="2" fill="none" />
    </svg>
  );
}

export default BagIcon;
