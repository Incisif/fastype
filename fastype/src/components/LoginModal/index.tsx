import { MouseEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { loadFirebase } from "../../api/firebase";
import googleLogo from "../../assets/Google__G__logo.svg";
import { googleSignInThunk } from "../../features/user/userThunks";
import type { AppDispatch } from "../../store/store";
import "../../styles/login.css";
import LoginForm from "./LoginForm";
import SignUpForm from "./SignUpForm";

type Outcome = { done?: boolean; error?: string; info?: string };

export interface FormProps {
  email: string;
  onEmail: (email: string) => void;
  busy: boolean;
  /** Lance une demande, puis ferme la fenêtre ou affiche le message. */
  run: (request: () => Promise<Outcome>) => Promise<void>;
}

type LoginModalProps = {
  onClose: () => void;
  initialMode: "login" | "signup";
};

const LoginModal = ({ onClose, initialMode }: LoginModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Outcome>({});
  const isLogin = mode === "login";

  // Le navigateur garde le clavier dans la fenêtre, puis rend sa place au curseur.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  // Prêt avant le clic : un navigateur bloque la fenêtre Google si elle s'ouvre trop tard.
  useEffect(() => {
    loadFirebase().catch(() => undefined);
  }, []);

  const run: FormProps["run"] = async (request) => {
    setBusy(true);
    setMessage({});
    const outcome = await request();
    setBusy(false);
    if (outcome.done) onClose();
    else setMessage(outcome);
  };

  const google = () =>
    run(async () => {
      const action = await dispatch(googleSignInThunk());
      return googleSignInThunk.rejected.match(action) ? { error: String(action.payload) } : { done: true };
    });

  const closeOutside = (event: MouseEvent) => {
    if (event.target === dialog.current) onClose();
  };

  const form = { email, onEmail: setEmail, busy, run };

  return (
    <dialog
      ref={dialog}
      className="fp login"
      aria-labelledby="login-title"
      onMouseDown={closeOutside}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="inside">
        <h2 id="login-title">{isLogin ? "Se connecter" : "Créer un compte"}</h2>
        <p className="why">Retrouve ta progression sur tous tes appareils.</p>

        <button type="button" className="google" onClick={google} disabled={busy}>
          <img src={googleLogo} alt="" />
          Continuer avec Google
        </button>
        <p className="or">ou avec ton email</p>

        {isLogin ? <LoginForm {...form} /> : <SignUpForm {...form} />}

        {message.error && <p className="message error" role="alert">{message.error}</p>}
        {message.info && <p className="message" role="status">{message.info}</p>}

        {!isLogin && (
          <p className="privacy">
            Ton compte garde ton nom, ton email et tes résultats.{" "}
            <a href="/confidentialite" target="_blank" rel="noopener">Tes données en détail</a>
          </p>
        )}

        <p className="switch">
          {isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}{" "}
          <button
            type="button"
            className="link"
            onClick={() => {
              setMode(isLogin ? "signup" : "login");
              setMessage({});
            }}
          >
            {isLogin ? "Créer un compte" : "Se connecter"}
          </button>
        </p>

        <button type="button" className="close" aria-label="Fermer" onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    </dialog>
  );
};

export default LoginModal;
