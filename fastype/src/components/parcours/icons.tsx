import { GameKind } from "../../features/parcours/lessons";

export const BackArrow = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

const Balloon = ({ side, middle, className }: { side: string; middle: string; className?: string }) => (
  <svg className={className} viewBox="0 0 78 96" aria-hidden="true">
    <path d="M39 2C16 2 3 18 3 36c0 17 14 28 24 38h24c10-10 24-21 24-38C75 18 62 2 39 2z" fill={side} />
    <path d="M39 2C28 2 23 18 23 36c0 17 5 28 10 38h12c5-10 10-21 10-38C55 18 50 2 39 2z" fill={middle} />
    <path d="M29 76l3 8M49 76l-3 8" stroke="#20374a" strokeWidth="2" />
    <rect x="29" y="83" width="20" height="12" rx="3" fill="#7a4a2b" />
  </svg>
);

export const GameIcon = ({ kind, open }: { kind: GameKind; open: boolean }) => {
  const [a, b, ink] = open ? ["#eca075", "#f4cb83", "#20374a"] : ["#8fa3b6", "#b9c8d5", "#4a5a70"];
  if (kind === "ballons") return <Balloon side={a} middle={b} className="balloon" />;
  return (
    <svg className="balloon" viewBox="0 0 48 48" aria-hidden="true">
      {kind === "etoiles" && (
        <>
          <path d="M4 4l20 16M14 2l14 14M2 14l16 12" stroke={a} strokeWidth="3" strokeLinecap="round" />
          <path d="M31 16l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill={b} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        </>
      )}
      {kind === "memoire" && (
        <>
          <path d="M3 25c9-14 33-14 42 0-9 14-33 14-42 0z" fill="#fff" stroke={ink} strokeWidth="3" />
          <circle cx="24" cy="25" r="8" fill={a} />
          <circle cx="24" cy="25" r="3.4" fill={ink} />
        </>
      )}
      {kind === "course" && (
        <>
          <path d="M10 45V5" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M11 6h31l-7 9 7 9H11z" fill={a} />
          <path d="M11 6h8v9h-8zM27 6h8v9h-8zM19 15h8v9h-8z" fill={b} />
        </>
      )}
      {kind === "chat" && (
        <>
          <path d="M7 5l11 9h12l11-9v22c0 10-8 17-17 17S7 37 7 27z" fill={ink} />
          <path d="M13 26q5-6 9 1-6 3-9-1zM35 26q-5-6-9 1 6 3 9-1z" fill={b} />
          <path d="M21 33h6l-3 4z" fill={a} />
        </>
      )}
      {kind === "pont" && (
        <>
          <path d="M8 42V12M24 42V12M40 42V12" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M8 15q8 8 16 0t16 0" stroke={a} strokeWidth="3" fill="none" />
          <path d="M2 27h44v8H2z" fill={b} stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      )}
      {kind === "fenetres" && (
        <>
          <path d="M9 22v20h30V22" fill={a} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M4 24 24 6l20 18" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M17 24h14v12H17zM24 24v12M17 30h14" fill={b} stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      )}
      {kind === "ricochets" && (
        <>
          <path d="M4 34Q13 8 22 34Q28 18 34 32" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 5.5" fill="none" />
          <ellipse cx="38" cy="22" rx="8" ry="4.5" fill={b} stroke={ink} strokeWidth="2.5" transform="rotate(-14 38 22)" />
          <path d="M4 41h14M24 41h20" stroke={a} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {kind === "vague" && (
        <>
          <path d="M3 40C3 18 16 6 30 8c9 1 14 8 13 14-3-5-9-6-12-2-4 6 2 14 14 15v5z" fill={a} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M11 33c1-9 6-15 13-17" stroke={b} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
};
