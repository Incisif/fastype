import coast from "../../assets/decors/1.webp";
import lavender from "../../assets/decors/2.webp";
import lake from "../../assets/decors/3.webp";
import forest from "../../assets/decors/4.webp";
import cliffs from "../../assets/decors/5.webp";
import village from "../../assets/decors/6.webp";
import roofs from "../../assets/decors/7.webp";
import night from "../../assets/decors/8.webp";

// Une image par chapitre, transparente en haut : le ciel est un dégradé CSS.
export const SCENES = [coast, lavender, lake, forest, cliffs, village, roofs, night];

// Le ciel d'un chapitre finit sur la couleur où commence le suivant.
export const SKY = [
  "#d6edfa", "#bfe3f8", "#9bd3f3", "#84c8ee", "#a9d2ec", "#f8bd9c", "#73588f", "#2b3c7a", "#101c42",
];

export const skyOf = (chapter: number) => ({
  background: `linear-gradient(${SKY[chapter]}, ${SKY[chapter + 1]})`,
});
