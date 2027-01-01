// Dessins des jeux, d'après la série « Atlas clair ».
const BALLOONS = [
  ["#ba4730", "#ff9057"], ["#18666b", "#52b2ad"], ["#965020", "#eba939"], ["#355c92", "#79add6"],
];

export const Balloon = ({ id }: { id: number }) => {
  const [dark, light] = BALLOONS[id % BALLOONS.length];
  return (
    <svg viewBox="0 0 110 139" aria-hidden="true">
      <path d="M37 89l11 30h14l11-30M49 103l4 15m8-15-4 15" fill="none" stroke="#573c2b" strokeWidth="2" />
      <path fill={dark} d="M55 3C24 3 6 22 6 47c0 25 25 43 37 60h24c12-17 37-35 37-60C104 22 86 3 55 3" />
      <path fill="#fff1cd" d="M55 3C9 4 5 54 28 79l19 28h16l19-28C105 54 101 4 55 3" />
      <path fill={light} d="M55 3C20 5 27 61 44 89l6 18h10l6-18C83 61 90 5 55 3" />
      <path fill={dark} d="M55 3c-11 0-5 72-1 104h3C61 62 66 3 55 3" />
      <path fill="#4a2d22" opacity=".17" d="M84 12q29 44-50 82l9 13h24C89 76 129 46 84 12" />
      <path fill="none" stroke="#fff3cd" strokeWidth="2" d="M7 50Q17 66 24 54q9 15 16 6 15 11 30 0 9 9 16-6 7 11 17-4" />
      <path d="M44 106h22v5H44zM44 118h22l-3 15H47z" fill="#795033" />
      <path d="M46 120h12v10H48z" fill="#d49b5c" />
    </svg>
  );
};

export const Comet = () => (
  <svg viewBox="0 0 110 134" aria-hidden="true">
    <path d="M25 0l38 70-18 17zM17 33l26 38-5 4z" fill="#f3d9a5" opacity=".55" />
    <path d="M55 33l15 29 33 5-24 24 6 33-30-15-30 15 6-33L7 67l33-5Z" fill="#ef9a33" stroke="#fff1b2" strokeWidth="3" strokeLinejoin="round" />
    <path d="M55 35l15 27 33 5-27 21 3 26-24-11-24 11 3-26L7 67l33-5Z" fill="#ffda70" />
    <path d="M11 68l30-4 14-27-6 31-15 17z" fill="#fff2b6" />
  </svg>
);

/** Le lac et les montagnes derrière la piste, sur grand écran. */
export const Horizon = () => (
  <svg className="horizon" viewBox="0 0 1060 208" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <circle cx="841" cy="63" r="31" fill="#fff0bd" />
    <path fill="#aac4c9" d="M0 104L81 62l49 35 62-29 44 17 45-18 83 32 91-50 37 26 49-18 54 37 30-7 32 12 74-56 53 24 61 48 94-64 61 32 60-29v154H0" />
    <path fill="#779ca5" d="M0 80l77-32 31 16 70-56 42 39 15 3 48 36 83 20 48 25 120 18 105-40 54-41 19 1 43-34 75 55 42 13 68-45 30-30 90 55v90H0" />
    <path fill="#577c88" d="m178 8 42 39 15 3 48 36 53 15-76-3-40-26-26-30zm577 27 75 55 42 13-38 2-59-33zm215-7 90 55v18l-67-40z" />
    <path fill="#fff6e3" d="m108 64 70-56 42 39-30-13 12 19-25-23-33 32 16-25zm596 18 51-47 40 29-34-12-19 18 5-13zm224-11 42-43 38 24-35-9-24 23 9-16z" />
    <path fill="#6c8c83" d="M0 99q166-26 329 15t232 26q161 0 286-34t213-13v67H0" />
    <path fill="#7dbabd" d="M0 141h1060v59H0z" />
    <path fill="#d2dfcc" d="M35 147h453l-162 3zm666 11 151-5-27 4zm-89 13 156-2-36 4z" />
    <path fill="#638979" d="M0 140q78 12 160 39l135 11H0zm1060-9q-112 19-229 43l-99 11h328z" />
    <path fill="#416d65" d="M0 172l31-5-10 1 18-21-9 3 14-27 13 25-6-2 17 20-9 1 26 11 50-2-8-1 18-21-6 2 11-27 13 26-6-2 19 25 101 12H0zm1060-27-50 18 10-4-16-23 6 3-13-34-12 33 4-2-17 27 9-2-44 12-15-23 5 1-10-25-11 26 6-2-20 27-148 16h316z" />
  </svg>
);
