import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { choose, useConsent } from "../../features/consent/consent";
import "../../styles/parcours.css";

/** Pages où l'on tape : le bandeau cacherait le clavier, il attend la page suivante. */
const TYPING = /^\/(parcours\/|training|niveau)/;

const ConsentBanner = () => {
  const { choice, reopened } = useConsent();
  const { pathname } = useLocation();
  const banner = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reopened) banner.current?.focus();
  }, [reopened]);

  if (!reopened && (choice || TYPING.test(pathname))) return null;

  return (
    <section ref={banner} tabIndex={-1} className="fp consent" aria-label="Mesure des visites">
      <p>
        <strong>Acceptes-tu la mesure des visites ?</strong> Un outil de Google peut compter les visites et déposer des
        cookies. Fastype marche pareil si tu refuses, et tu peux changer d'avis en bas de page.
      </p>
      <div>
        <button type="button" onClick={() => choose("non")}>Refuser</button>
        <button type="button" onClick={() => choose("oui")}>Accepter</button>
      </div>
    </section>
  );
};

export default ConsentBanner;
