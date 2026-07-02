import type { CSSProperties } from 'react';

export const colors = {
  parchment: '#ece0c4',
  parchmentDark: '#ddceA4',
  ink: '#3a2414',
  maroon: '#6b1f1f',
  maroonDark: '#4a1414',
  maroonLight: '#b23a3a',
  gold: '#b8862f',
  goldLight: '#d9b45c',
  legalBlue: '#1c5d8c',
  legalChrome: '#a9c2d1',
  illegalRed: '#8c1f28',
  illegalBronze: '#8c6a3f',
  royalPurple: '#5b2a86',
  royalGold: '#d9b45c',
  bgDark: '#17110b',
  bgDarkMid: '#241a10',
  bgPanel: 'rgba(36, 25, 16, 0.92)',
  bgPanelRaised: 'rgba(52, 37, 23, 0.95)',
  textLight: '#ece0c4',
  textMuted: '#c9b28c',
};

export const fonts = {
  title: "'MedievalSharp', 'Copperplate', Georgia, serif",
  body: "Georgia, 'Times New Roman', serif",
};

export const cardFrames: Record<'legal' | 'illegal' | 'royal', { border: string; accent: string; background: string }> = {
  legal: { border: colors.legalBlue, accent: colors.legalChrome, background: '#eaf2f8' },
  illegal: { border: colors.illegalRed, accent: colors.illegalBronze, background: '#f8ecea' },
  royal: { border: colors.royalPurple, accent: colors.royalGold, background: '#f2eaf8' },
};

export const panelStyle: CSSProperties = {
  background: colors.bgPanel,
  border: `3px double ${colors.gold}`,
  borderRadius: '6px',
  padding: '1.25rem',
  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.55)',
  color: colors.textLight,
  fontFamily: fonts.body,
};

export const titleStyle: CSSProperties = {
  fontFamily: fonts.title,
  color: colors.goldLight,
  textShadow: '1px 1px 2px rgba(0, 0, 0, 0.6)',
  letterSpacing: '0.03em',
};

export const primaryButtonStyle: CSSProperties = {
  background: colors.maroon,
  color: colors.goldLight,
  border: `2px solid ${colors.gold}`,
  borderRadius: '4px',
  padding: '0.5rem 1rem',
  fontFamily: fonts.body,
  fontWeight: 'bold',
  cursor: 'pointer',
};
