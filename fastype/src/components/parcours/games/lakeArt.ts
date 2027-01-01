import { clamp, lerp, n1 } from "./catArt";

// Les dessins des « Ricochets », en SVG. La scène fait 440 de haut.
/** Haut de l'eau dessinée, ligne des rebonds, et hauteur du ponton. */
export const LAKE = 372;
export const WATER = 396;
export const DOCK = 34;

export const drawStone = (x: number, y: number, turn: number) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(turn)})"><ellipse rx="17" ry="7.5" fill="#dfe6ea" stroke="#1f3550" stroke-width="2.5"/><path d="M-10 -1.500q9 -4 18 -1" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M-9 3.500q9 2 17 -.5" stroke="#9fb0bd" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
/** Les cercles sur l'eau après un rebond, de k = 0 à 1. */
export const drawRing = (x: number, k: number, big = 1) => [0, .22].map((d) => { const q = clamp((k - d) / (1 - d)); return q > 0 && q < 1 ? `<ellipse cx="${n1(x)}" cy="${WATER + 3}" rx="${n1((8 + 52 * q) * big)}" ry="${n1((2 + 9 * q) * big)}" fill="none" stroke="#dcebf0" stroke-width="${n1(3 * (1 - q) + .6)}" opacity="${n1(1 - q)}"/>` : ""; }).join("");
export const drawDrops = (x: number, k: number, big: number) => k >= 1 ? "" : [-3, -2, -1, 1, 2, 3].map((i) => `<circle cx="${n1(x + i * 11 * k * big)}" cy="${n1(WATER - (58 - Math.abs(i) * 11) * big * 4 * k * (1 - k))}" r="${n1((3.6 - Math.abs(i) * .5) * big * (1 - k * .5))}" fill="#dcebf0"/>`).join("");
/** Les reflets défilent avec la pierre : c'est eux qui donnent la vitesse. */
export const drawWater = (cam: number, width: number) => {
  let out = `<rect x="-5" y="${LAKE}" width="${width + 10}" height="80" fill="url(#lake)"/>`;
  for (let k = Math.floor(cam / 74) - 1; k * 74 < cam + width + 60; k++) {
    const r = ((k * 7919) % 97 + 97) % 97, x = k * 74 - cam + r * .3;
    out += `<path d="M${n1(x)} ${LAKE + 10 + (r % 5) * 12}h${22 + (r % 7) * 6}" stroke="#a9c3cf" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>`;
  }
  return out;
};
/** La rive de départ. */
export const drawBank = (x: number) => `<path d="M${n1(x - 900)} 350H${n1(x - 120)}Q${n1(x - 20)} 350 ${n1(x + 26)} 392Q${n1(x + 44)} 408 ${n1(x + 20)} 450H${n1(x - 900)}z" fill="#24404c"/><path d="M${n1(x - 900)} 350H${n1(x - 120)}Q${n1(x - 20)} 350 ${n1(x + 26)} 392" fill="none" stroke="#4d7068" stroke-width="7" stroke-linecap="round"/><path d="M${n1(x - 150)} 352q-4 -16 -12 -22M${n1(x - 146)} 352q0 -18 4 -26M${n1(x - 138)} 352q5 -12 12 -16" stroke="#4d7068" stroke-width="4" fill="none" stroke-linecap="round"/>`;
/** Le ponton d'arrivée, sa lanterne, et la rive derrière. */
export const drawDock = (x: number) => `<path d="M${n1(x + 120)} 352Q${n1(x + 190)} 338 ${n1(x + 300)} 342H${n1(x + 1000)}V450H${n1(x + 110)}z" fill="#24404c"/><path d="M${n1(x + 120)} 352Q${n1(x + 190)} 338 ${n1(x + 300)} 342H${n1(x + 1000)}" fill="none" stroke="#4d7068" stroke-width="7"/>${[-30, 50, 120].map((d) => `<path d="M${n1(x + d)} ${WATER - DOCK}v62" stroke="#5f412e" stroke-width="9"/>`).join("")}<rect x="${n1(x - 44)}" y="${WATER - DOCK}" width="200" height="12" rx="3" fill="#a8764c"/><path d="M${n1(x - 44)} ${WATER - DOCK + 3}h200" stroke="#cf9d6c" stroke-width="4"/><path d="M${n1(x + 128)} ${WATER - DOCK}v-74h-22v10" fill="none" stroke="#5f412e" stroke-width="5" stroke-linejoin="round"/><path d="M${n1(x + 97)} ${WATER - DOCK - 64}h18v22h-18z" fill="#ffdc7a" stroke="#3b2a22" stroke-width="3.5" stroke-linejoin="round"/>`;
/** La loutre, tournée vers la droite, pieds en 0,0. arm : de 0 (bras en arrière) à 1 (lancé). */
export const drawOtter = (arm: number, t: number, joy: number, held: boolean, scarf: string) => {
  const hop = -9 * joy * Math.abs(Math.sin(t * 7)), breath = Math.sin(t * 2.4) * .8, a = lerp(-150, 28, arm) - joy * 70;
  return `<g transform="translate(0 ${n1(hop)})"><path d="M-14 -10Q-42 -2 -56 -16Q-66 -26 -72 -20Q-66 0 -42 4Q-24 6 -8 -2z" fill="#6a4635"/>
    <path d="M-20 -3Q-25 -40 -8 -62H12Q25 -34 18 -3z" fill="#85593f"/><path d="M-1 -4Q-7 -32 5 -54H13Q22 -32 16 -4z" fill="#dcb78f"/>
    <ellipse cx="-9" cy="-2" rx="12" ry="5" fill="#6a4635"/><ellipse cx="14" cy="-2" rx="12" ry="5" fill="#6a4635"/>
    <g transform="translate(0 ${n1(breath)})"><circle cx="-11" cy="-90" r="6" fill="#6a4635"/><path d="M-18 -74Q-18 -97 6 -97Q29 -96 30 -76Q30 -60 8 -58Q-18 -58 -18 -74z" fill="#85593f"/><path d="M8 -74Q12 -81 22 -80Q33 -78 33 -71Q31 -60 18 -60Q6 -62 8 -74z" fill="#ead0ac"/><ellipse cx="29" cy="-78" rx="5" ry="3.8" fill="#2a1f22"/><circle cx="11" cy="-83" r="3.4" fill="#20202a"/><circle cx="12.2" cy="-84.2" r="1.1" fill="#fff"/><path d="M22 -69q5 ${joy > .3 ? 6 : 3} 8 -1" stroke="#2a1f22" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M17 -70l-12 1M17 -67l-11 4" stroke="#6a4635" stroke-width="1.5" stroke-linecap="round"/></g>
    <path d="M-15 -60Q2 -51 19 -60L18 -51Q2 -43 -15 -51z" fill="${scarf}"/><path d="M-12 -54l-9 17 11 2 5 -17z" fill="${scarf}"/>
    <g transform="translate(2 -45) rotate(${n1(a)})"><path d="M0 0H27" stroke="#6a4635" stroke-width="11" stroke-linecap="round"/>${held ? drawStone(33, 0, 0) : ""}</g></g>`;
};
/** Le petit drapeau qui flotte à l'endroit du record. */
export const drawBuoy = (x: number, t: number) => `<g transform="translate(${n1(x)} ${n1(WATER - 2 + Math.sin(t * 2) * 1.5)}) rotate(${n1(Math.sin(t * 1.6) * 4)})"><path d="M0 0V-46" stroke="#f6f1de" stroke-width="3.5"/><path d="M1 -46L27 -37L1 -28z" fill="#eca075"/><path d="M-12 0q0 -9 12 -9t12 9q-12 7 -24 0z" fill="#f6f1de" stroke="#1f3550" stroke-width="2"/></g>`;
