// Le chat, les pigeons et le toit de « À pas de chat ».
// Ces dessins changent 60 fois par seconde : ce sont des textes SVG écrits
// directement dans la page, sans passer par React. Ils ne contiennent que des nombres calculés ici.
const INK = "#1b2038";
/** Hauteur du faîte du toit, dans une scène haute de 440. */
export const RIDGE = 352;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const n1 = (x: number) => x.toFixed(1);

interface CatPose {
  /** Phase du pas. */
  walk?: number;
  /** 1 : aplati, prêt à bondir. */
  crouch?: number;
  /** 1 : en pleine toilette. */
  wash?: number;
  /** 1 : en l'air. */
  leap?: number;
  /** Le temps, pour la queue. */
  t?: number;
  /** Arrière-train, de -1 à 1. */
  wiggle?: number;
}

/** Le chat, pattes en (0, 0), tourné vers la droite. */
export const drawCat = ({ walk = 0, crouch = 0, wash = 0, leap = 0, t = 0, wiggle = 0 }: CatPose) => {
  const low = 13 * crouch - 4 * leap, hip = wiggle * 5;
  const leg = (x: number, phase: number, back: boolean, far = false) => {
    const swing = Math.sin(walk + phase), lift = Math.max(0, Math.cos(walk + phase)) * 8 * (1 - crouch);
    let fx = x + swing * 15 * (1 - crouch * .6), fy = -4 - lift;
    if (leap) { fx = lerp(fx, back ? x - 52 : x + 50, leap); fy = lerp(fy, back ? -14 : -40, leap); }
    const y0 = -34 + low, knee = back ? -11 - 7 * crouch : 9 + 5 * crouch;
    return `<path d="M${n1(x + (back ? hip : 0))} ${n1(y0)}Q${n1((x + fx) / 2 + knee)} ${n1((y0 + fy) / 2)} ${n1(fx)} ${n1(fy)}l8 0" fill="none" stroke="${far ? "#11152a" : INK}" stroke-width="${back ? 12 : 10}" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  const wag = Math.sin(t * (1.6 + 5 * crouch)) * (10 + 9 * crouch);
  const ty = lerp(-74, -32, crouch);
  const hx = 64 + 5 * crouch + 10 * leap - 5 * wash, hy = -60 + low * 1.5 - 8 * leap + 6 * wash + Math.sin(t * 9) * 2.5 * wash;
  const eye = wash > .5
    ? `<path d="M5 -2q4 4 8 0" fill="none" stroke="#f4cb83" stroke-width="2.4" stroke-linecap="round"/>`
    : `<ellipse cx="9" cy="-2" rx="5" ry="${n1(3.6 + 1.6 * crouch)}" fill="#ffd966"/><ellipse cx="10.5" cy="-2" rx="${n1(1.2 + 1.8 * crouch)}" ry="${n1(3 + 1.3 * crouch)}" fill="#11152a"/>`;
  const paw = wash ? `<path d="M36 ${n1(-34 + low)}Q62 -22 ${n1(hx + 14)} ${n1(hy + 12)}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" opacity="${n1(wash)}"/>` : "";
  return leg(-38, 2.6, true, true) + leg(38, 5.6, false, true)
    + `<path d="M${n1(-60 + hip)} ${n1(-44 + low)}C${-92} ${n1(-40 + low)} ${-96} ${n1(ty + 18)} ${n1(-106 - wag * .3)} ${n1(ty + wag)}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M${n1(-62 + hip)} ${n1(-40 + low * .7)}C${n1(-64 + hip)} ${n1(-72 + low * .6)} -30 ${n1(-64 + low)} -2 ${n1(-58 + low * 1.2)}C18 ${n1(-56 + low)} 30 ${n1(-70 + low)} 50 ${n1(-62 + low)}L56 ${n1(-38 + low)}C30 ${n1(-22 + low * .6)} -30 ${n1(-20 + low * .5)} ${n1(-56 + hip)} ${n1(-24 + low * .4)}Z" fill="${INK}"/>`
    + leg(-46, 0, true) + (wash > .5 ? "" : leg(34, 3.1, false)) 
    + `<path d="M38 ${n1(-58 + low)}L${n1(hx - 2)} ${n1(hy - 12)}L${n1(hx + 6)} ${n1(hy + 14)}L48 ${n1(-34 + low)}Z" fill="${INK}"/>`
    + `<g transform="translate(${n1(hx)} ${n1(hy)}) rotate(${n1(22 * wash - 4 * crouch)})"><path d="M-15 -6L-${14 + 3 * crouch} ${n1(-27 + 7 * crouch)}L-2 -15ZM3 -15L12 ${n1(-28 + 7 * crouch)}L16 -7Z" fill="${INK}"/><ellipse cx="1" cy="0" rx="18" ry="16" fill="${INK}"/><ellipse cx="15" cy="6" rx="8" ry="6" fill="${INK}"/><circle cx="22.500" cy="3.500" r="2.200" fill="#d98c8c"/>${eye}<path d="M17 7l17 -3M17 9l17 3" stroke="#aeb4cf" stroke-width="1" opacity=".7"/></g>` + paw;
};

/** Pigeon tourné vers la gauche. wake : 0 endormi, 1 réveillé ; flap : battement d'aile en vol. */
export const drawPigeon = (wake: number, t: number, flap: number | null = null) => {
  const breath = flap === null ? Math.sin(t * 2) * 1.2 * (1 - wake) : 0;
  const hx = lerp(-10, -17, wake), hy = lerp(-34, -47, wake);
  const eye = wake > .45 ? `<circle cx="${n1(hx - 3)}" cy="${n1(hy - 1)}" r="3" fill="#e8743b"/><circle cx="${n1(hx - 3)}" cy="${n1(hy - 1)}" r="1.400" fill="#20283f"/>` : `<path d="M${n1(hx - 7)} ${n1(hy)}q3 3 6 0" fill="none" stroke="#20283f" stroke-width="2" stroke-linecap="round"/>`;
  const wing = flap === null
    ? `<path d="M-8 ${n1(-31 - breath)}C8 -40 26 -24 33 -12C18 -8 -6 -8 -10 -20Z" fill="#8d9db3"/><path d="M8 -12l14 -8M14 -10l13 -5" stroke="#55657e" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M-6 -28L${n1(8 + 8 * flap)} ${n1(-30 - 42 * flap)}Q30 ${n1(-28 - 34 * flap)} 24 -20Z" fill="#8d9db3"/><path d="M-4 -28L${n1(-10 + 4 * flap)} ${n1(-30 - 36 * flap)}Q12 ${n1(-30 - 28 * flap)} 14 -22Z" fill="#b9c5d4"/>`;
  const feet = flap === null ? `<path d="M-3 -8v8h-6M7 -8v8h-6" fill="none" stroke="#d9796a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : "";
  return feet + `<path d="M24 -18L46 -10L40 -3L18 -8Z" fill="#6f809a"/><path d="M-21 -22C-22 ${n1(-38 - breath)} -4 ${n1(-40 - breath)} 8 -33C22 -26 30 -14 26 -9C12 -2 -18 -3 -21 -22Z" fill="#dce3ea"/>`
    + `<path d="M-19 -18Q${n1(hx - 9)} ${n1((hy - 25) / 2)} ${n1(hx - 9)} ${n1(hy)}L${n1(hx + 9)} ${n1(hy)}Q4 -30 6 -24Z" fill="#5f8f8c"/><circle cx="${n1(hx)}" cy="${n1(hy)}" r="10" fill="#c3cedb"/><path d="M${n1(hx - 9)} ${n1(hy)}l-9 4l9 2z" fill="#e0a15c"/>` + eye + wing;
};

export const drawRoof = (width: number) => {
  const out = [`<path d="M0 ${RIDGE}H${width}V440H0Z" fill="#4c5675"/><path d="M0 ${RIDGE}H${width}v9H0z" fill="#8b95b5"/><path d="M0 ${RIDGE + 9}H${width}v5H0z" fill="#333b58"/>`];
  for (let x = 30; x < width; x += 74) out.push(`<path d="M${x} ${RIDGE + 14}L${n1(x + (x - width / 2) * .16)} 440" stroke="#39415f" stroke-width="4"/><path d="M${x + 4} ${RIDGE + 14}L${n1(x + 4 + (x - width / 2) * .16)} 440" stroke="#6b759a" stroke-width="2"/>`);
  // La cheminée cache le chat au départ.
  out.push(`<path d="M-20 440V238H62V440Z" fill="#6a4a56"/><path d="M62 238V440H44V238Z" fill="#55394a"/><path d="M-20 226H72v15H-20z" fill="#8a6470"/><path d="M6 226l3 -36h22l3 36zM38 226l3 -28h18l3 28z" fill="#b8604a"/><path d="M7 190h26v7H7zM39 198h22v6H39z" fill="#d98063"/>`);
  return out.join("");
};

/** La tuile cassée tombe, et le temps perdu s'affiche au-dessus du chat. k va de 0 à 1. */
export const drawCrack = (x: number, k: number, cost: number) => {
  const fade = n1(clamp(2.4 - 2.4 * k));
  const bits = [[-24, -38, -50], [0, -66, 30], [24, -44, 80]].map(([dx, up, turn]) =>
    `<path d="M-10 -5L9 -7L11 5L-7 7Z" fill="#8b95b5" transform="translate(${n1(x + dx * (1 + 1.6 * k))} ${n1(RIDGE + up * 4 * k * (1 - k) + 110 * k * k)}) rotate(${n1(turn * 4 * k)})"/>`
  ).join("");
  return `<path d="M${n1(x - 26)} ${RIDGE + 1}l12 9l9 -8l12 11l8 -9l12 7" fill="none" stroke="#fff" stroke-width="3" opacity="${fade}"/>${bits}`
    + `<text x="${n1(x)}" y="${n1(RIDGE - 104 - 26 * k)}" text-anchor="middle" font-size="32" font-weight="900" fill="#fff" stroke="#98452f" stroke-width="7" paint-order="stroke" opacity="${fade}">−${cost} s</text>`;
};

/** La plume qui retombe sur la tête du chat après son bond. */
export const drawFeather = (x: number, k: number) =>
  `<g transform="translate(${n1(x + Math.sin(k * 9) * 26 * (1 - k))} ${n1(lerp(120, RIDGE - 88, k))}) rotate(${n1(Math.cos(k * 9) * 34 * (1 - k) - 20)})"><path d="M-20 0Q0 -13 22 -2Q2 9 -20 0z" fill="#fff"/><path d="M-26 1L16 -2" stroke="#8d9db3" stroke-width="1.8"/></g>`;
