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

// Une image par chapitre, transparente en haut : le ciel est un dégradé CSS.
export const SCENES = [coast, lavender, lake, forest, cliffs, village, roofs, night];

// Les mêmes images, deux fois moins larges, pour les téléphones.
export const SMALL_SCENES = [
  coastSmall, lavenderSmall, lakeSmall, forestSmall, cliffsSmall, villageSmall, roofsSmall, nightSmall,
];

// Le ciel d'un chapitre finit sur la couleur où commence le suivant.
export const SKY = [
  "#d6edfa", "#bfe3f8", "#9bd3f3", "#84c8ee", "#a9d2ec", "#f8bd9c", "#73588f", "#2b3c7a", "#101c42",
];

export const skyOf = (chapter: number) => ({
  background: `linear-gradient(${SKY[chapter]}, ${SKY[chapter + 1]})`,
});
