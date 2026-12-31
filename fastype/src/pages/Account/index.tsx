import { useState } from "react";
import { useDispatch } from "react-redux";
import Page from "../../components/parcours/Page";
import { deleteAccountThunk } from "../../features/user/userThunks";
import useAuth from "../../hooks";
import type { AppDispatch } from "../../store/store";

const Account = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useAuth();
  const [step, setStep] = useState<"start" | "confirm" | "deleting">("start");
  const [error, setError] = useState("");

  const remove = async () => {
    if (!user?.uid) return;
    setStep("deleting");
    setError("");
    const action = await dispatch(deleteAccountThunk(user.uid));
    // En cas de succès, l'utilisateur est déconnecté et la page se ferme seule.
    if (deleteAccountThunk.rejected.match(action)) {
      setError(String(action.payload));
      setStep("confirm");
    }
  };

  return (
    <Page>
      <section className="stats">
        <div className="wrap prose">
          <h1>Mon compte</h1>
          {user?.email && <p className="demo">Connecté avec {user.email}</p>}

          <section className="panel">
            <h2>Supprimer mon compte</h2>
            <p>
              Ton compte, ta progression, tes étoiles et tes entraînements seront effacés sur tous tes appareils. On ne
              pourra pas les récupérer.
            </p>
            {step === "start" ? (
              <button type="button" className="quiet" onClick={() => setStep("confirm")}>
                Supprimer mon compte
              </button>
            ) : (
              <>
                <p>Veux-tu vraiment tout effacer ?</p>
                <button type="button" className="go" onClick={remove} disabled={step === "deleting"}>
                  {step === "deleting" ? "Suppression…" : "Oui, tout effacer"}
                </button>{" "}
                <button type="button" className="quiet" onClick={() => setStep("start")} disabled={step === "deleting"}>
                  Annuler
                </button>
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </section>
        </div>
      </section>
    </Page>
  );
};

export default Account;
