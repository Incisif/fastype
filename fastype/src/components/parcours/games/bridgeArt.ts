import { n1 } from "./catArt";

// Les dessins du « Pont de bois », en SVG. La scène fait 440 de haut.
/** Largeur d'une planche, hauteur du pont et de l'eau. */
export const SPAN = 92;
export const DECK = 318;
export const WATER = 376;

export const drawPlank = (x: number, y: number, turn = 0, crack = false) => `<g transform="translate(${n1(x + SPAN / 2)} ${n1(y)}) rotate(${n1(turn)})"><path d="M${-SPAN / 2 + 1.5} 0h${SPAN - 3}v13h${3 - SPAN}z" fill="#8a5a2e"/><path d="M${-SPAN / 2 + 1.5} -2h${SPAN - 3}v9h${3 - SPAN}z" fill="#dcae6e"/><path d="M${-SPAN / 2 + 12} 2.5h26M4 3.5h30" stroke="#b98648" stroke-width="1.5" stroke-linecap="round"/>${crack ? `<path d="M-4 -3l6 5l-5 4l6 8" fill="none" stroke="#4d2f14" stroke-width="3"/>` : ""}</g>`;
export const drawPost = (x: number) => `<path d="M${n1(x)} ${DECK - 50}V${WATER + 40}" stroke="#7a4f29" stroke-width="7" stroke-linecap="round"/><path d="M${n1(x - 1.5)} ${DECK - 50}V${DECK}" stroke="#a87440" stroke-width="2.5" stroke-linecap="round"/>`;
export const drawRope = (x: number) => `<path d="M${n1(x)} ${DECK - 42}q${SPAN / 2} 17 ${SPAN} 0" fill="none" stroke="#c9a06a" stroke-width="3.5"/>`;

/** Une berge : la gauche finit en x, la droite y commence. */
export const drawBank = (x: number, s: 1 | -1) => {
  return `<path d="M${x} ${DECK + 1}q${-s * 9} 22 ${s * 2} 46q${-s * 8} 30 ${s * 8} 90H${x + s * 900}V${DECK + 1}z" fill="#5d4630"/>${[[70, 34, 9], [150, 62, 12], [235, 40, 7], [330, 72, 10], [420, 46, 8]].map(([d, y, r]) => `<ellipse cx="${x + s * d}" cy="${DECK + y}" rx="${r}" ry="${r * .6}" fill="#7a6046"/>`).join("")}<path d="M${x + s * 900} ${DECK - 2}H${x - s * 4}q${-s * 3} 14 ${s * 7} 12q${s * 9} 10 ${s * 19} 1q${s * 12} 9 ${s * 26} 0H${x + s * 900}z" fill="#4f8153"/>`
    + [60, 128, 210].map((d, i) => `<path d="M${x + s * d} ${DECK - 1}q-2 -10 -6 -13M${x + s * d + 3} ${DECK - 1}q0 -12 3 -17M${x + s * d + 6} ${DECK - 1}q3 -7 8 -9" stroke="${i % 2 ? "#3f6e48" : "#79a860"}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`).join("");
};
export const drawPine = (x: number, h: number) => `<g transform="translate(${n1(x)} ${DECK}) scale(${h / 100})"><path d="M-5 0v-16h10v16z" fill="#6b4a28"/><path d="M0 -100L-20 -62h9L-29 -36h11L-36 -12H36L18 -36h11L11 -62h9z" fill="#2f5f52"/><path d="M0 -100L20 -62h-9L29 -36h-11L36 -12H6z" fill="#27503f"/></g>`;
/** Le camp d'arrivée : la tente et le feu. */
export const drawCamp = (x: number, t: number) => `<g transform="translate(${n1(x)} ${DECK})"><path d="M0 0L48 -66L96 0z" fill="#eca075"/><path d="M48 -66L96 0H66z" fill="#c9774d"/><path d="M34 0L48 -44L60 0z" fill="#5b3a2a"/><path d="M118 -2l26 -6M118 -8l26 6" stroke="#6b4a28" stroke-width="5" stroke-linecap="round"/><path d="M131 -6c-12 -7 -7 -16 -1 -${n1(26 + 3 * Math.sin(t * 9))}c2 8 13 10 9 20q-2 6 -8 6z" fill="#f2a03d"/><path d="M131 -6c-6 -4 -3 -9 0 -13c1 4 6 6 4 10q-1 3 -4 3z" fill="#ffe08a"/></g>`;

/** Le hérisson randonneur, pattes en (0, 0), tourné vers la droite. */
export const drawHedgehog = ({ walk = 0, wobble = 0, joy = 0, t = 0, swim = 0 }) => {
  const hop = swim ? 0 : Math.abs(Math.sin(walk)) * 2.5 + joy * 10 * Math.abs(Math.sin(t * 8));
  const foot = (dx: number, phase: number) => {
    const a = Math.sin(walk + phase);
    return `<path d="M${n1(dx + a * 6)} ${n1(-Math.max(0, Math.cos(walk + phase)) * 4)}q5 -5 10 0z" fill="#8a5a3a"/>`;
  };
  const spikes = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (1.04 - i * .083), r = i % 2 ? 33 : 32;
    const cx = -4 + Math.cos(a) * r, cy = -20 - Math.sin(a) * r * .92;
    const b = a + .11, c = a - .11;
    return `M${n1(-4 + Math.cos(b) * 24)} ${n1(-20 - Math.sin(b) * 22)}L${n1(cx)} ${n1(cy)}L${n1(-4 + Math.cos(c) * 24)} ${n1(-20 - Math.sin(c) * 22)}`; }).join("");
  const arm = wobble ? Math.sin(t * 19) * 9 : 0;
  return `<g transform="translate(0 ${n1(-hop)})">${swim ? "" : foot(-16, Math.PI) + foot(8, 0)}
    <path d="${spikes}" fill="#5a4334" stroke="#5a4334" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-30 -18C-32 -48 18 -52 22 -22C22 -4 -28 -2 -30 -18z" fill="#6d5140"/>
    <path d="M-14 -4C-6 -24 10 -32 22 -28C30 -26 36 -17 43 -14C40 -6 22 -2 -14 -4z" fill="#eccba0"/>
    <circle cx="43" cy="-15" r="3.6" fill="#2b2320"/>
    <circle cx="25" cy="-20" r="${wobble ? 4.6 : 3}" fill="${wobble ? "#fff" : "#2b2320"}"/>${wobble ? `<circle cx="26" cy="-19" r="2.4" fill="#2b2320"/>` : `<circle cx="26" cy="-21" r="1" fill="#fff"/>`}
    ${wobble ? `<circle cx="33" cy="-8" r="2.5" fill="#7a3a2a"/>` : `<path d="M29 -9q4 3 8 0" stroke="#7a3a2a" stroke-width="2" fill="none" stroke-linecap="round"/>`}
    <circle cx="10" cy="-29" r="5" fill="#d9ac7c"/>
    <path d="M4 -34C6 -48 28 -46 27 -31z" fill="#286681"/><path d="M1 -33q16 -5 33 2" stroke="#1f5068" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="15" cy="-45" r="3.5" fill="#f4cb83"/>
    <rect x="-37" y="-41" width="19" height="25" rx="6" fill="#eca075"/><path d="M-37 -32h19" stroke="#b9683f" stroke-width="3"/><rect x="-38" y="-48" width="21" height="8" rx="4" fill="#f4cb83"/>
    <path d="M6 -13q8 ${n1(-4 - arm)} 15 ${n1(wobble ? -14 - arm : 1 + Math.sin(walk) * 3)}" stroke="#d9ac7c" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
};
/** La rivière ; cam : ce que la caméra a parcouru. */
export const drawRiver = (cam: number, width: number, t: number) => {
  let out = `<rect x="0" y="${WATER}" width="${width}" height="70" fill="#6fb0b0"/><rect x="0" y="${WATER}" width="${width}" height="5" fill="#c8e8e0"/>`;
  const shift = ((cam + t * 14) % 180 + 180) % 180;
  for (let x = -180 - shift; x < width + 60; x += 90) {
    const k = Math.round((x + shift) / 90);
    out += `<path d="M${n1(x)} ${WATER + 18 + (((k % 2) + 2) % 2) * 20}q14 -6 28 0t28 0" stroke="#a9d8d1" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  return out;
};
/** Un plouf en x, de k = 0 à 1. */
export const drawSplash = (x: number, k: number) => Array.from({ length: 9 }, (_, i) => {
  const a = -Math.PI * (.12 + i * .095), d = 70 * k;
  return `<circle cx="${n1(x + Math.cos(a) * d)}" cy="${n1(WATER + Math.sin(a) * d * 1.5 + 110 * k * k)}" r="${n1(7 * (1 - k))}" fill="#e6f6f2"/>`; }).join("") + `<ellipse cx="${n1(x)}" cy="${WATER + 4}" rx="${n1(20 + 46 * k)}" ry="${n1(5 + 5 * k)}" fill="none" stroke="#e6f6f2" stroke-width="3" opacity="${n1(1 - k)}"/>`;

/** L'eau devant le hérisson quand il nage : elle cache le bas de son corps. */
export const drawWaterline = (x: number) =>
  `<rect x="${n1(x - 52)}" y="${WATER + 11}" width="106" height="60" fill="#6fb0b0"/><path d="M${n1(x - 50)} ${WATER + 11}q13 -6 26 0t26 0t26 0t24 0" stroke="#c8e8e0" stroke-width="3" fill="none"/>`;
