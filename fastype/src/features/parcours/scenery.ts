import coast from "../../assets/decors/1.webp";
import coastSmall from "../../assets/decors/1-petit.webp";
import lavender from "../../assets/decors/2.webp";
import lavenderSmall from "../../assets/decors/2-petit.webp";
import lake from "../../assets/decors/3.webp";
import lakeSmall from "../../assets/decors/3-petit.webp";
import forest from "../../assets/decors/4.webp";
import forestSmall from "../../assets/decors/4-petit.webp";
import cliffs from "../../assets/decors/5.webp";
import cliffsSmall from "../../assets/decors/5-petit.webp";
import village from "../../assets/decors/6.webp";
import villageSmall from "../../assets/decors/6-petit.webp";
import roofs from "../../assets/decors/7.webp";
import roofsSmall from "../../assets/decors/7-petit.webp";
import night from "../../assets/decors/8.webp";
import nightSmall from "../../assets/decors/8-petit.webp";

// Une image par chapitre au format 20:9, avec son propre ciel.
export const SCENES = [coast, lavender, lake, forest, cliffs, village, roofs, night];

// Les mêmes images, deux fois moins larges, pour les téléphones.
export const SMALL_SCENES = [
  coastSmall, lavenderSmall, lakeSmall, forestSmall, cliffsSmall, villageSmall, roofsSmall, nightSmall,
];

// Les couleurs du ciel en haut de chaque image, à gauche et à droite.
// Le fond de la page les reprend pour prolonger le ciel sans raccord visible.
const SKY = [
  ["#c7e2e7", "#f7e0d0"],
  ["#c2e2ed", "#e9ebdb"],
  ["#b5d8e8", "#f7e7d3"],
  ["#b7d7d3", "#dce5c9"],
  ["#c7e2ea", "#e5ede1"],
  ["#afacca", "#f3b79e"],
  ["#889dbf", "#b6a4c7"],
  ["#243a5c", "#395b80"],
];

export const skyOf = (chapter: number) => ({
  background: `linear-gradient(100deg, ${SKY[chapter].join(", ")})`,
});
