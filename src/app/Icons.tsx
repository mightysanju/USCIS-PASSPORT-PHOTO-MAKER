import type { ReactNode } from 'react';

const Svg = ({ children, size = 22 }: { children: ReactNode; size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
export const Back = () => <Svg><path d="M13.5 4.5 7 11l6.5 6.5" /></Svg>;
export const Down = () => <Svg size={16}><path d="m5 8 6 6 6-6" /></Svg>;
export const Flip = () => <Svg><path d="M4 9a7.2 7.2 0 0 1 13-2.500M18 3.500V7h-3.500M18 13a7.2 7.2 0 0 1-13 2.500M4 18.500V15h3.5" /></Svg>;
export const Lock = () => <Svg size={18}><rect x="4.5" y="9.5" width="13" height="9" rx="2.5" /><path d="M7.5 9.500V7a3.5 3.5 0 0 1 7 0v2.5" /></Svg>;
export const Arrow = () => <Svg size={18}><path d="M4 11h13M12 5.5 17.5 11 12 16.5" /></Svg>;

export const Mark = ({ ok = true, size = 20 }: { ok?: boolean; size?: number }) => (
  <svg aria-hidden="true" className={ok ? 'mark' : 'mark mark-no'} width={size} height={size} viewBox="0 0 20 20">
    <circle cx="10" cy="10" r="9.2" />
    <path d={ok ? 'M5.5 10.400l3 3 6-6.4' : 'M10 5.500v5.200M10 14v.1'} />
  </svg>
);

export const Logo = () => (
  <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26">
    <circle cx="13" cy="13" r="11" fill="none" stroke="#fff1dc" strokeWidth="2.6" strokeDasharray="11 2.820" transform="rotate(-80 13 13)" />
    <circle cx="13" cy="13" r="4" fill="#f7f5f2" />
  </svg>
);

/** The ring of light. Each lit arc is one passed check. */
export const Ring = ({ lit }: { lit: boolean[] }) => (
  <svg aria-hidden="true" className="ring" viewBox="0 0 328 420">
    {lit.map((on, i) => (
      <ellipse key={i} className={on ? 'on' : ''} cx="164" cy="210" rx="160" ry="206" pathLength={100} strokeDasharray="17 83" strokeDashoffset={-((76.5 + 20 * i) % 100)} />
    ))}
  </svg>
);
