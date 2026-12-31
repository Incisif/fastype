import { FormEvent, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { rememberMe } from "../../features/user/userSlice";
import { loginUserThunk, resetPasswordThunk } from "../../features/user/userThunks";
import type { AppDispatch, RootState } from "../../store/store";
import Field from "./Field";
import type { FormProps } from "./index";
import { checkForm, emailError, requiredError } from "./validation";

const LoginForm = ({ email, onEmail, busy, run }: FormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const remember = useSelector((state: RootState) => state.login.rememberMe);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = { email: emailError(email), password: requiredError(password, "Écris ton mot de passe.") };
    setErrors(found);
    if (!checkForm(event.currentTarget, found)) return;
    void run(async () => {
      const action = await dispatch(loginUserThunk({ email: email.trim(), password }));
      return loginUserThunk.rejected.match(action) ? { error: String(action.payload) } : { done: true };
    });
  };

  const forgot = () => {
    const error = emailError(email);
    setErrors({ email: error });
    if (error) {
      document.getElementById("email")?.focus();
      return;
    }
    void run(async () => {
      const action = await dispatch(resetPasswordThunk(email.trim()));
      return resetPasswordThunk.rejected.match(action)
        ? { error: String(action.payload) }
        : { info: "Si un compte existe avec cet email, un lien vient d'être envoyé. Regarde aussi tes spams." };
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <Field
        id="email" label="Email" type="email" autoComplete="email" value={email} error={errors.email}
        onChange={(event) => { onEmail(event.target.value); setErrors({ ...errors, email: "" }); }}
      />
      <Field
        id="password" label="Mot de passe" type="password" autoComplete="current-password" value={password}
        error={errors.password}
        onChange={(event) => { setPassword(event.target.value); setErrors({ ...errors, password: "" }); }}
      />
      <button type="button" className="link" onClick={forgot} disabled={busy}>Mot de passe oublié ?</button>
      <label className="check">
        <input type="checkbox" checked={remember} onChange={(event) => dispatch(rememberMe(event.target.checked))} />
        Rester connecté
      </label>
      <button type="submit" className="go" disabled={busy}>{busy ? "Un instant…" : "Se connecter"}</button>
    </form>
  );
};

export default LoginForm;
