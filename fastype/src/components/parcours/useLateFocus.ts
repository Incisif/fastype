import { useEffect, useRef } from "react";

const DELAY = 500;

/** Place le curseur sur le bouton principal. Le délai évite que la dernière frappe l'active. */
export const useLateFocus = () => {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => button.current?.focus({ preventScroll: true }), DELAY);
    return () => clearTimeout(timer);
  }, []);
  return button;
};
