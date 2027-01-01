import { useEffect, useState } from "react";

/** En dessous, c'est la barre du navigateur qui bouge, pas un clavier. */
const MIN_KEYBOARD = 150;

/** Hauteur visible quand le clavier du téléphone couvre la page, sinon null. */
export const useVisibleHeight = () => {
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const measure = () => {
      // Un zoom réduit aussi la zone visible, sans clavier.
      const covered = window.innerHeight - view.height * view.scale;
      setHeight(covered > MIN_KEYBOARD ? Math.round(view.height) : null);
    };
    measure();
    view.addEventListener("resize", measure);
    return () => view.removeEventListener("resize", measure);
  }, []);

  return height;
};
