import { ReactNode } from "react";

// Les dessins des chiffres clés, d'après la maquette « Mes progrès ».
const INK = "#20374a";

const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    className="symbol"
    viewBox="0 0 84 84"
    fill="none"
    stroke={INK}
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

/** L'aiguille suit la vitesse, jusqu'à 60 mots/min. */
export const Gauge = ({ speed }: { speed: number }) => {
  const angle = (Math.min(speed, 60) / 60 - 0.5) * 160;
  return (
    <Icon>
      <path fill="#9fc9c5" d="M10 63a35 35 0 1 1 64 0Z" />
      <path fill="#fff" d="M18 60a26 26 0 1 1 48 0Z" />
      <path d="M19 48h6m-2-14 5 4m13-13v6m17-1-4 5m12 11-6 1M6 69h36m7 0h8" />
      <path fill="#eca075" d="M37 52 42 27l5 25Z" transform={`rotate(${angle} 42 52)`} />
      <circle cx="42" cy="52" r="5" fill={INK} />
    </Icon>
  );
};

export const Target = () => (
  <Icon>
    <circle cx="39" cy="45" r="30" fill="#e3a684" />
    <circle cx="39" cy="45" r="21" fill="#fff" />
    <circle cx="39" cy="45" r="11" fill="#dd7f5f" />
    <path d="M39 45 67 17" />
    <path fill="#f4cb83" d="M57 27v-9L69 6l1 9 9 1-13 12Z" />
  </Icon>
);

export const Stopwatch = () => (
  <Icon>
    <path d="M36 9h12v10H36zM62 25l6-6" fill="#9db9dc" />
    <circle cx="42" cy="47" r="29" fill="#9dbfce" />
    <circle cx="42" cy="47" r="22" fill="#fff" />
    <path d="M42 47V25a22 22 0 0 1 19 33Z" stroke="none" fill="#f4cb83" />
    <path d="M42 31v16l12 6" />
  </Icon>
);

export const Flame = () => (
  <Icon>
    <path fill="#d08259" d="M39 6c3 17 20 24 20 37 4-4 6-10 5-16 20 32-1 48-23 48-25 0-35-24-20-45 0 6 3 10 5 11 0-12 15-19 13-35Z" />
    <path fill="#f4cb83" d="M43 40c-2 12-15 13-14 24 1 14 26 15 26-2 0-7-8-12-12-22Z" />
  </Icon>
);

export const Trophy = () => (
  <Icon>
    <path d="M24 19H11c0 15 5 22 16 23m33-23h13c0 15-5 22-16 23" />
    <path fill="#f4cb83" d="M24 11h36v19c0 15-7 23-18 23S24 45 24 30Z" />
    <path fill="#9fc9c5" d="M38 53h8v10h9v10H29V63h9Z" />
  </Icon>
);
