import { GameKind } from "../../features/parcours/lessons";

export const BackArrow = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const Balloon = ({ side, middle, className }: { side: string; middle: string; className?: string }) => (
  <svg className={className} viewBox="0 0 78 96" aria-hidden="true">
    <path d="M39 2C16 2 3 18 3 36c0 17 14 28 24 38h24c10-10 24-21 24-38C75 18 62 2 39 2z" fill={side} />
    <path d="M39 2C28 2 23 18 23 36c0 17 5 28 10 38h12c5-10 10-21 10-38C55 18 50 2 39 2z" fill={middle} />
    <path d="M29 76l3 8M49 76l-3 8" stroke="#14264a" strokeWidth="2" />
    <rect x="29" y="83" width="20" height="12" rx="3" fill="#7a4a2b" />
  </svg>
);

export const FallingStar = () => (
  <svg viewBox="0 0 78 110" aria-hidden="true">
    <path d="M39 66L30 0h18z" fill="#fff" opacity=".55" />
    <path d="M39 40l10 21 23 3-17 16 5 23-21-11-21 11 5-23L6 64l23-3z" fill="#ffc53d" stroke="#8a5a00" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);

export const GameIcon = ({ kind, open }: { kind: GameKind; open: boolean }) => {
  const [a, b, ink] = open ? ["#ff713d", "#ffc53d", "#14264a"] : ["#8fa3b6", "#b9c8d5", "#4a5a70"];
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
    </svg>
  );
};
