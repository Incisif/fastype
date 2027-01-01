import { useEffect, useState } from "react";

/** Un court message en bas de l'écran, visible même si la page a défilé. */
const Notice = ({ text, onClose }: { text: string; onClose: () => void }) => {
  // Le texte arrive après la zone, sinon les lecteurs d'écran ne l'annoncent pas.
  const [shown, setShown] = useState("");
  useEffect(() => setShown(text), [text]);

  return (
    <div className={shown ? "notice" : undefined}>
      <p role="status">{shown}</p>
      {shown && <button type="button" onClick={onClose}>Fermer</button>}
    </div>
  );
};

export default Notice;
