import { n1 } from "./catArt";

// Les dessins des « Fenêtres du soir », en SVG. La scène fait 440 de haut.
export const HOUSES = 7;
/** Une fenêtre par mot : chaque phrase du jeu a trois mots. */
export const PANES = 3;
/** Largeur réservée à une maison, et hauteur du sol. */
export const LOT = 118;
const GROUND = 402;
// Mur, ombre, toit, largeur, hauteur : sept maisons différentes.
const LOOKS: [string, string, string, number, number][] = [["#f3cf9b", "#d9ab78", "#c8663f", 92, 84], ["#f0dcc0", "#d3b996", "#7d566b", 84, 104], ["#efbf96", "#d39a72", "#b5533a", 98, 78], ["#f5dfb4", "#dcc08d", "#c8663f", 86, 98], ["#eac4a0", "#cda27e", "#6a5a78", 94, 82], ["#f3d3a6", "#d8b07f", "#b5533a", 82, 106], ["#f0cfa8", "#d2a981", "#c8663f", 96, 86]];

/** Place de la fenêtre k de la maison i : une sous le toit, deux en bas. */
export const paneAt = (i: number, k: number) => {
  const [, , , w, h] = LOOKS[i], x = (i + .5) * LOT;
  return k === 2 ? [x, GROUND - h - 11] : [x + (k ? 1 : -1) * (w / 2 - 20), GROUND - h * .56];
};
const house = (i: number) => {
  const [wall, shade, roof, w, h] = LOOKS[i], x = (i + .5) * LOT, l = x - w / 2, top = GROUND - h;
  return `<path d="M${x + w * .2} ${top - 50}h13v34h-13z" fill="${shade}"/><path d="M${l} ${GROUND}V${top}L${x} ${top - 44}L${l + w} ${top}V${GROUND}z" fill="${wall}"/><path d="M${l + w - 9} ${GROUND}V${top - 8}l9 8V${GROUND}z" fill="${shade}"/><path d="M${l - 9} ${top + 5}L${x} ${top - 49}L${l + w + 9} ${top + 5}" fill="none" stroke="${roof}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path d="M${x - 9} ${GROUND}v-30a9 9 0 0 1 18 0v30z" fill="${roof}"/><circle cx="${x + 5}" cy="${GROUND - 15}" r="1.6" fill="#f4cb83"/>`;
};
const SIZE = [[11, 14], [11, 14], [9, 9]];
export const drawPane = (i: number, k: number, on: boolean) => {
  const [x, y] = paneAt(i, k), [a, b] = SIZE[k];
  return `<rect x="${n1(x - a - 2.5)}" y="${n1(y - b - 2.5)}" width="${2 * a + 5}" height="${2 * b + 5}" rx="3" fill="${on ? "#8a5a34" : "#6d5350"}"/><rect x="${n1(x - a)}" y="${n1(y - b)}" width="${2 * a}" height="${2 * b}" rx="1.5" fill="${on ? "#ffdc7a" : "#46405c"}"/><path d="M${n1(x)} ${n1(y - b)}v${2 * b}M${n1(x - a)} ${n1(y)}h${2 * a}" stroke="${on ? "#8a5a34" : "#6d5350"}" stroke-width="2.5"/>`;
};
/** La lueur au sol, devant une maison allumée. */
export const drawGlow = (i: number, n: number) => `<ellipse cx="${(i + .5) * LOT}" cy="${GROUND + 13}" rx="${20 + n * 11}" ry="${4 + n * 1.5}" fill="#ffdc7a" opacity="${(.1 + n * .07).toFixed(2)}"/>`;
/** La fumée d'une lampe soufflée, de k = 0 à 1. */
export const drawSmoke = (x: number, y: number, k: number) => [0, 1, 2].map((i) => `<circle cx="${n1(x + Math.sin(k * 5 + i) * 6 + i * 3)}" cy="${n1(y - 8 - k * (26 + i * 11))}" r="${n1((4 + i * 1.5) * (1 - k * .5))}" fill="#e9e3ee" opacity="${n1(.85 * (1 - k))}"/>`).join("");

/** La luciole qui porte la lumière. */
export const drawFirefly = (t: number, fear: number, joy: number) => {
  const flap = Math.sin(t * 34) * 14, bob = Math.sin(t * 3.2) * 4 - joy * 10 * Math.abs(Math.sin(t * 7));
  return `<g transform="translate(0 ${n1(bob)})"><g fill="#dbe6ef" opacity=".8"><ellipse cx="-6" cy="-17" rx="7" ry="15" transform="rotate(${n1(-28 + flap)} -2 -6)"/><ellipse cx="6" cy="-17" rx="7" ry="15" transform="rotate(${n1(22 - flap)} 2 -6)"/></g>
    <path d="M-26 2C-28 -9 -12 -12 -4 -8V12C-14 15 -25 12 -26 2z" fill="#ffdc4f"/><path d="M-22 -2q5 -6 12 -5" stroke="#fff3b8" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-9 -8Q0 -15 8 -9V11Q0 16 -9 11z" fill="#b5533a"/><circle cx="12" cy="0" r="13" fill="#5f4a6b"/>
    <path d="M9 -11q-1 -11 -8 -14M17 -11q3 -10 10 -12" stroke="#4c3a55" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="1" cy="-25" r="2.6" fill="#ffdc4f"/><circle cx="27" cy="-23" r="2.6" fill="#ffdc4f"/>
    <circle cx="10" cy="-2" r="${4 + fear}" fill="#fff"/><circle cx="19" cy="-2" r="${3.6 + fear}" fill="#fff"/><circle cx="11" cy="-2" r="2.2" fill="#20203a"/><circle cx="20" cy="-2" r="2.2" fill="#20203a"/>
    ${fear > .5 ? `<circle cx="15" cy="7" r="2.3" fill="#2a1f33"/>` : `<path d="M11 5q4 4 8 0" stroke="#2a1f33" stroke-width="2" fill="none" stroke-linecap="round"/>`}</g>`;
};
/** La rue et les maisons, dessinées une fois. */
export const drawStreet = (from: number, to: number) => `<path d="M${from} ${GROUND - 20}Q${(from + to) / 2} ${GROUND - 52} ${to} ${GROUND - 18}V460H${from}z" fill="#7d7259"/><rect x="${from}" y="${GROUND - 1}" width="${to - from}" height="60" fill="#a98a72"/><rect x="${from}" y="${GROUND - 1}" width="${to - from}" height="5" fill="#c9a98a"/>` + LOOKS.map((_, i) => house(i) + [0, 1, 2].map((k) => drawPane(i, k, false)).join("")).join("");
