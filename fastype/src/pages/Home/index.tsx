import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import HiddenInput from "../../components/parcours/HiddenInput";
import Keyboard from "../../components/parcours/Keyboard";
import Notice from "../../components/parcours/Notice";
import Page from "../../components/parcours/Page";
import Phrase from "../../components/parcours/Phrase";
import Scene from "../../components/parcours/Scene";
import { LESSONS } from "../../features/parcours/lessons";
import { skyOf } from "../../features/parcours/scenery";
import { totalStars, useProgress } from "../../features/parcours/progress";
import useAuth from "../../hooks";
import { useLessonTyping } from "../../hooks/useLessonTyping";
import { useRedirectNotice } from "../../hooks/useRedirectNotice";

const WORD = "bonjour";
const LAVENDER = 1;

/** Un premier mot à taper, sans rien enregistrer. */
const FirstWord = () => {
  const [message, setMessage] = useState("");
  const { state, over, focus, inputProps } = useLessonTyping(WORD, ({ seconds, accuracy }) => {
    const time = seconds.toFixed(1).replace(".", ",");
    setMessage(
      accuracy === 100
        ? `Bonjour ! ${WORD.length} lettres en ${time} s, sans faute.`
        : `Bonjour ! C'est fait en ${time} s.`
    );
  });

  // Sur mobile, le focus ouvrirait le clavier par-dessus la page.
  useEffect(() => {
    if (window.matchMedia?.("(min-width: 861px)").matches) focus();
  }, [focus]);

  return (
    <div className="try">
      <h2 role="status">{message || "Essaie tout de suite : tape ce mot"}</h2>
      <Phrase text={WORD} state={state} onClick={focus} />
      <HiddenInput {...inputProps} aria-label={`Zone de frappe. Mot à recopier : ${WORD}`} />
      <Keyboard char={over ? undefined : WORD[state.at]} />
    </div>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const started = totalStars(useProgress()) > 0;
  const { isAuthenticated } = useAuth();
  const { notice, clearNotice } = useRedirectNotice();

  return (
    <Page>
      <section className="hero" style={skyOf(LAVENDER)}>
        <Scene chapter={LAVENDER} />
        <div className="wrap">
          <div>
            <h1>Apprends à taper sans regarder tes mains</h1>
            <p>
              {LESSONS.length} leçons et jeux, de tes deux premières touches jusqu'aux longs textes.
            </p>
            <div className="cta">
              <button
                type="button"
                className="go"
                onClick={() => navigate(started ? "/parcours" : "/parcours/1")}
              >
                {started ? "Continuer le parcours" : "Commencer la leçon 1"}
              </button>
              <button type="button" className="quiet" onClick={() => navigate("/niveau")}>
                Je tape déjà : trouver mon niveau
              </button>
            </div>
          </div>
          <FirstWord />
        </div>
      </section>
      <Notice text={isAuthenticated ? "" : notice} onClose={clearNotice} />
    </Page>
  );
};

export default Home;
