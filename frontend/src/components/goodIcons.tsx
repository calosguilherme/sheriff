import { cloneElement, type CSSProperties, type ReactElement } from 'react';

interface IconProps {
  style?: CSSProperties;
}

function Apple({ style, tone = '#c62d2d', leaf = '#3f7d3f' }: IconProps & { tone?: string; leaf?: string }) {
  return (
    <svg viewBox="0 0 64 64" style={style} aria-hidden="true">
      <path d="M32 24c-9 0-16 8-16 18s6 16 13 16c3 0 4-1 6-1s3 1 6 1c7 0 13-7 13-17s-7-17-16-17z" fill={tone} />
      <path d="M31 24c-1-5 1-9 5-11" stroke="#5a3417" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M34 14c4-2 8-1 9 2-3 3-7 2-9-2z" fill={leaf} />
    </svg>
  );
}

function Cheese({ style, tone = '#e8b93f', holes = '#c9962a' }: IconProps & { tone?: string; holes?: string }) {
  return (
    <svg viewBox="0 0 64 64" style={style} aria-hidden="true">
      <path d="M6 44 32 14l26 30z" fill={tone} stroke="#a8791f" strokeWidth="2" />
      <circle cx="26" cy="37" r="3" fill={holes} />
      <circle cx="36" cy="30" r="2.4" fill={holes} />
      <circle cx="20" cy="30" r="2" fill={holes} />
    </svg>
  );
}

function Bread({ style, tone = '#c88a45', crust = '#8a5a25' }: IconProps & { tone?: string; crust?: string }) {
  return (
    <svg viewBox="0 0 64 64" style={style} aria-hidden="true">
      <path d="M10 40c0-14 10-22 22-22s22 8 22 22c0 4-2 6-6 6H16c-4 0-6-2-6-6z" fill={tone} stroke={crust} strokeWidth="2" />
      <path d="M22 24c2 6 2 12 0 18M32 20c1 7 1 15 0 22M42 24c-2 6-2 12 0 18" stroke={crust} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Chicken({ style, body = '#f3e6c9', comb = '#c62d2d' }: IconProps & { body?: string; comb?: string }) {
  return (
    <svg viewBox="0 0 64 64" style={style} aria-hidden="true">
      <path d="M22 46c-6 0-10-5-10-11 0-8 7-15 16-15 3-6 9-8 13-6-2 2-3 4-3 6 5 1 8 5 8 10 0 9-8 16-18 16z" fill={body} stroke="#b89a6a" strokeWidth="1.5" />
      <path d="M36 18c1-3 3-5 5-5-1 3-1 5 0 7" fill={comb} />
      <circle cx="40" cy="24" r="1.6" fill="#333" />
      <path d="M46 26c3 0 5 1 5 3s-3 2-6 1" fill="#e8a23a" />
      <path d="M18 46l-3 6M26 47l-1 6M34 47l1 6" stroke="#c99a3f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Pepper({ style, bowl = '#8a6a3f', flakes = '#c62d2d' }: IconProps & { bowl?: string; flakes?: string }) {
  return (
    <svg viewBox="0 0 64 64" style={style} aria-hidden="true">
      <path d="M14 34c0 10 8 18 18 18s18-8 18-18z" fill={bowl} stroke="#5a3f22" strokeWidth="2" />
      <ellipse cx="32" cy="34" rx="18" ry="5" fill="#6b4d29" />
      <circle cx="26" cy="32" r="2" fill={flakes} />
      <circle cx="34" cy="30" r="2" fill={flakes} />
      <circle cx="30" cy="35" r="1.6" fill={flakes} />
      <path d="M30 18l6-8" stroke="#5a3f22" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Mead({ style, liquid = '#d99a2b', glass = '#8a6a3f' }: IconProps & { liquid?: string; glass?: string }) {
  return (
    <svg viewBox="0 0 64 64" style={style} aria-hidden="true">
      <path d="M24 10h16l-2 14h-12z" fill="none" stroke={glass} strokeWidth="2" />
      <path d="M23 24c-4 4-6 10-6 16 0 9 7 16 15 16s15-7 15-16c0-6-2-12-6-16z" fill={liquid} stroke={glass} strokeWidth="2" />
      <path d="M20 34c8 4 16 4 24 0" stroke="#f3d98a" strokeWidth="2" fill="none" />
    </svg>
  );
}

function Silk({ style, tone = '#9a3f8a', shine = '#c98ac0' }: IconProps & { tone?: string; shine?: string }) {
  return (
    <svg viewBox="0 0 64 64" style={style} aria-hidden="true">
      <rect x="12" y="20" width="40" height="24" rx="12" fill={tone} />
      <ellipse cx="16" cy="32" rx="6" ry="12" fill={shine} />
      <path d="M20 22c8 3 16 3 24 0M20 42c8-3 16-3 24 0" stroke={shine} strokeWidth="2" fill="none" opacity="0.7" />
    </svg>
  );
}

function Crossbow({ style, wood = '#6b4a2a', metal = '#8a8f99' }: IconProps & { wood?: string; metal?: string }) {
  return (
    <svg viewBox="0 0 64 64" style={style} aria-hidden="true">
      <path d="M8 24c8 4 8 12 0 16" stroke={metal} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M56 24c-8 4-8 12 0 16" stroke={metal} strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="18" y="30" width="30" height="5" rx="2" fill={wood} />
      <path d="M8 24l40 8M8 40l40-8" stroke="#3a2818" strokeWidth="1.4" opacity="0.5" />
    </svg>
  );
}

function Sack({ style }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" style={style} aria-hidden="true">
      <path d="M22 16h20l4 8c6 4 8 10 8 16 0 10-9 18-22 18S10 50 10 40c0-6 2-12 8-16z" fill="#a9835a" stroke="#6b4a2a" strokeWidth="2" />
      <path d="M24 16c0-4 3-8 8-8s8 4 8 8" stroke="#6b4a2a" strokeWidth="2" fill="none" />
    </svg>
  );
}

const baseIcons: Record<string, () => ReactElement> = {
  apple: () => <Apple />,
  cheese: () => <Cheese />,
  bread: () => <Bread />,
  chicken: () => <Chicken />,
  pepper: () => <Pepper />,
  mead: () => <Mead />,
  silk: () => <Silk />,
  crossbow: () => <Crossbow />,
  royalGreenApple: () => <Apple tone="#5f9c3f" leaf="#2f5f2f" />,
  royalGoldenApple: () => <Apple tone="#d9a52b" leaf="#6b7d3f" />,
  royalGorgonzola: () => <Cheese tone="#e8dfc0" holes="#5b7d9c" />,
  royalWholeBread: () => <Bread tone="#9c6a35" crust="#5a3a18" />,
  royalRyeBread: () => <Bread tone="#7d4a25" crust="#3a2410" />,
  royalRooster: () => <Chicken body="#f0d98a" comb="#d9a52b" />,
};

interface GoodIconProps {
  goodId: string;
  style?: CSSProperties;
}

function GoodIcon({ goodId, style }: GoodIconProps) {
  const render = baseIcons[goodId];
  const icon = render ? render() : <Sack />;
  return (
    <span style={{ display: 'inline-flex', width: '100%', height: '100%', ...style }}>
      {cloneElement(icon, { style: { width: '100%', height: '100%' } })}
    </span>
  );
}

export default GoodIcon;
