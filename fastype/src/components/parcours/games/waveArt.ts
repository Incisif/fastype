import { clamp, lerp, n1 } from "./catArt";

// Les dessins de « Avant la vague », en SVG. La scène fait 440 de haut.
/** Où l'eau attend, où elle touche le mot, et le pied du château. */
export const REST = 172;
export const TOUCH = 238;
export const BASE = 430;

/** Bord d'eau ondulé, de gauche à droite. */
const edge = (width: number, y: number, size: number, t: number, step = 46) => {
  let out = "";
  for (let x = -step; x <= width + step; x += step) out += `${x === -step ? "" : "L"}${x} ${n1(y + Math.sin(x * .021 + t) * size + Math.sin(x * .047 - t * 1.4) * size * .55)} `;
  return out;
};

/** La vague : front = où elle touche le sable, high = sa hauteur. */
export const drawWave = (width: number, front: number, high: number, t: number) => {
  const top = front - high, curl = Math.min(1, high / 40);
  const body = `M${edge(width, front, 3.5, t)}L${width + 60} ${n1(top - 20)}L`;
  let crest = "";
  for (let x = width + 46; x >= -46; x -= 46) crest += `${x} ${n1(top + Math.sin(x * .013 + t * .8) * 9 * curl)} L`;
  const line = `M${crest.slice(0, -2)}`;
  return `<path d="${body}${crest.slice(0, -2)}Z" fill="url(#deep)"/>`
    + (high > 12 ? `<path d="M${edge(width, lerp(front, top, .42), 4 * curl, t * 1.3)}" fill="none" stroke="#9ad6d3" stroke-width="${n1(5 * curl)}" opacity=".7"/><path d="M${edge(width, lerp(front, top, .7), 4 * curl, -t)}" fill="none" stroke="#bfe8e2" stroke-width="${n1(4 * curl)}" opacity=".6"/>` : "")
    + `<path d="${line}" fill="none" stroke="#fff" stroke-width="${n1(3 + 11 * curl)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M${edge(width, front, 3.5, t)}" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="M${edge(width, front + 7, 4.5, t + .5)}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".65" stroke-linejoin="round"/>`;
};

const tower = (x: number, y: number, w = 38, h = 32) => `<path d="M${x - w / 2} ${y}L${x - w / 2 + 4} ${y - h}h${(w - 8) / 5}v5h${(w - 8) / 5}v-5h${(w - 8) / 5}v5h${(w - 8) / 5}v-5h${(w - 8) / 5}L${x + w / 2} ${y}Z" fill="#d9ab62"/><path d="M${x} ${y}L${x + 2} ${y - h + 5}h${(w - 8) / 10}v-5h${(w - 8) / 5}v0h2L${x + w / 2} ${y}Z" fill="#bd8c48"/>`;
const shell = (x: number, y: number, color: string) => `<path d="M${x} ${y}l-7 -7q1 -7 7 -7t7 7z" fill="${color}"/><path d="M${x} ${y}v-12M${x} ${y}l-4 -10M${x} ${y}l4 -10" stroke="#fff" stroke-width="1.2" opacity=".7"/>`;
/** Un morceau par mot sauvé, du bas vers le drapeau. */
export const PIECES = [
  tower(-57, 0), tower(-19, 0), tower(19, 0), tower(57, 0),
  tower(-38, -30), tower(0, -30), tower(38, -30),
  `<path d="M-9 0v-13a9 9 0 0 1 18 0V0z" fill="#7a5228"/>`,
  tower(-19, -60, 36), tower(19, -60, 36),
  shell(-38, -38, "#f08f72"), shell(38, -38, "#f4cb83"),
  tower(0, -90, 32, 30),
  shell(0, -68, "#e9a0b4"),
  `<path d="M0 -117v-34" stroke="#6b4a28" stroke-width="3" stroke-linecap="round"/><path d="M1 -150l26 9l-26 9z" fill="#286681"/>`,
];
/** Le chantier, visible dès le départ : un socle de sable, un seau et une pelle. */
const SITE = `<path d="M-92 3C-84 -5 -70 -3 -58 -6C-30 -10 30 -10 58 -6C70 -3 84 -5 92 3Z" fill="#c9974f"/><path d="M111 3L119 -36" stroke="#6b4a28" stroke-width="4" stroke-linecap="round"/><path d="M104 4l3 -17h11l-1 17z" fill="#286681"/><path d="M78 3l-4 -25h28l-4 25z" fill="#286681"/><path d="M74 -22h28l-1 6h-26z" fill="#1f5068"/><path d="M75 -22q13 -17 26 0" fill="none" stroke="#20374a" stroke-width="2.5"/>`;
/** n morceaux posés ; le dernier tombe en place quand drop va de 0 à 1. */
export const drawCastle = (n: number, drop = 1) => {
  const fall = drop < .6 ? -46 * (1 - (drop / .6) ** 2) : -7 * Math.sin(((drop - .6) / .4) * Math.PI);
  return SITE + PIECES.slice(0, n).map((piece, i) => (i === n - 1 && drop < 1 ? `<g transform="translate(0 ${n1(fall)})" opacity="${n1(clamp(drop * 5))}">${piece}</g>` : piece)).join("");
};

/** Le crabe, pattes en (0, 0). fear : il se tasse ; joy : il lève les pinces. */
export const drawCrab = ({ fear = 0, joy = 0, t = 0, look = 0 }) => {
  const y = -20 + 7 * fear - 8 * joy * Math.abs(Math.sin(t * 9)),
    shake = fear > .6 ? Math.sin(t * 38) * 1.6 * fear : 0;
  const legs = [-1, 1].map((s) => [0, 1, 2].map((i) => `<path d="M${s * (14 + i * 4)} ${n1(y + 6)}Q${s * (30 + i * 5)} ${n1(y - 2 + i * 5)} ${n1(s * (29 + i * 6) + Math.sin(t * 7 + i * 2) * 1.5)} 0" fill="none" stroke="#b5432c" stroke-width="4.5" stroke-linecap="round"/>`).join("")).join("");
  const claw = (s: number) => {
    const cx = s * lerp(36, 21, fear), cy = lerp(y - 12, y - 4, fear) - 22 * joy + Math.sin(t * 5 + s) * 2, open = 6 + 5 * joy;
    return `<path d="M${s * 20} ${n1(y)}Q${s * 34} ${n1(y + 2)} ${n1(cx)} ${n1(cy + 6)}" fill="none" stroke="#b5432c" stroke-width="6" stroke-linecap="round"/><path d="M${n1(cx)} ${n1(cy + 8)}C${n1(cx - 15)} ${n1(cy + 4)} ${n1(cx - 13)} ${n1(cy - 13)} ${n1(cx - open)} ${n1(cy - 15)}L${n1(cx)} ${n1(cy - 4)}L${n1(cx + open)} ${n1(cy - 15)}C${n1(cx + 13)} ${n1(cy - 13)} ${n1(cx + 15)} ${n1(cy + 4)} ${n1(cx)} ${n1(cy + 8)}Z" fill="#dd6444"/>`;
  };
  const eye = (s: number) => `<path d="M${s * 8} ${n1(y - 8)}V${n1(y - 21 + 5 * fear)}" stroke="#b5432c" stroke-width="3.5"/><circle cx="${s * 8}" cy="${n1(y - 23 + 5 * fear)}" r="6" fill="#fff"/><circle cx="${n1(s * 8 - 1)}" cy="${n1(y - 23 + 5 * fear - 2.4 * look)}" r="2.8" fill="#20374a"/>`;
  const mouth = joy > .4 ? `<path d="M-6 ${n1(y + 3)}q6 8 12 0z" fill="#7a2416"/>` : fear > .5 ? `<circle cx="0" cy="${n1(y + 6)}" r="3" fill="#7a2416"/>` : `<path d="M-5 ${n1(y + 4)}q5 4 10 0" fill="none" stroke="#7a2416" stroke-width="2.2" stroke-linecap="round"/>`;
  return `<g transform="translate(${n1(shake)} 0)"><ellipse cx="0" cy="1" rx="40" ry="5" fill="#a87d42" opacity=".4"/>${legs}${claw(-1)}${claw(1)}${eye(-1)}${eye(1)}<path d="M-27 ${n1(y + 1)}C-27 ${n1(y - 17)} 27 ${n1(y - 17)} 27 ${n1(y + 1)}C25 ${n1(y + 17)} -25 ${n1(y + 17)} -27 ${n1(y + 1)}Z" fill="#dd6444"/><path d="M-19 ${n1(y - 5)}q8 -6 17 -6" fill="none" stroke="#f3a184" stroke-width="3.5" stroke-linecap="round"/>${mouth}</g>`;
};

export const SEA_COLORS = `<defs><linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b7f8c"/><stop offset=".6" stop-color="#4aa3a8"/><stop offset="1" stop-color="#8fd0cc"/></linearGradient><linearGradient id="flood" x1="0" y1="135" x2="0" y2="190" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3f98a0" stop-opacity="0"/><stop offset="1" stop-color="#3f98a0"/></linearGradient></defs>`;

/** L'eau qui recouvre la plage derrière la vague, quand elle emporte un mot. */
export const drawFlood = (width: number, front: number, high: number) =>
  `<rect x="-20" y="135" width="${width + 40}" height="${n1(Math.max(0, front - high - 150) + 37)}" fill="url(#flood)"/>`;

export const drawBeach = (width: number) => {
  let out = `<rect x="-20" y="150" width="${width + 40}" height="300" fill="#ecd5a4"/>`;
  for (let i = 0; i < width / 26; i++) {
    const x = (i * 97) % width, y = 250 + ((i * 53) % 180);
    out += `<ellipse cx="${x}" cy="${y}" rx="${2 + (i % 3)}" ry="1.5" fill="${i % 2 ? "#d3b47a" : "#f8e9c6"}"/>`;
  }
  return out + shell(width * .07, 412, "#e9a0b4") + `<path d="M${n1(width * .36)} 408l5 -9l5 9l10 1l-8 6l3 9l-10 -5l-9 5l2 -9l-8 -6z" fill="#eca075"/>`;
};
