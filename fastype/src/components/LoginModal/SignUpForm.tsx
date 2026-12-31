import { FormEvent, useState } from "react";
import { useDispatch } from "react-redux";
import { createUserThunk, loginUserThunk } from "../../features/user/userThunks";
import type { AppDispatch } from "../../store/store";
import Field from "./Field";
import type { FormProps } from "./index";
import { checkForm, emailError, newPasswordError, PASSWORD_MIN, requiredError } from "./validation";

const SignUpForm = ({ email, onEmail, busy, run }: FormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const clear = (name: string) => setErrors({ ...errors, [name]: "" });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = {
      firstName: requiredError(firstName, "Écris ton prénom."),
      lastName: requiredError(lastName, "Écris ton nom."),
      email: emailError(email),
      password: newPasswordError(password),
    };
    setErrors(found);
    if (!checkForm(event.currentTarget, found)) return;
    void run(async () => {
      const user = { email: email.trim(), password, firstName: firstName.trim(), lastName: lastName.trim() };
      const created = await dispatch(createUserThunk(user));
      if (createUserThunk.rejected.match(created)) return { error: String(created.payload) };
      const action = await dispatch(loginUserThunk({ email: user.email, password }));
      return loginUserThunk.rejected.match(action) ? { error: String(action.payload) } : { done: true };
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="pair">
        <Field
          id="firstName" label="Prénom" autoComplete="given-name" value={firstName} error={errors.firstName}
          onChange={(event) => { setFirstName(event.target.value); clear("firstName"); }}
        />
        <Field
          id="lastName" label="Nom" autoComplete="family-name" value={lastName} error={errors.lastName}
          onChange={(event) => { setLastName(event.target.value); clear("lastName"); }}
        />
      </div>
      <Field
        id="email" label="Email" type="email" autoComplete="email" value={email} error={errors.email}
        onChange={(event) => { onEmail(event.target.value); clear("email"); }}
      />
      <Field
        id="password" label="Mot de passe" type="password" autoComplete="new-password" value={password}
        error={errors.password} hint={`${PASSWORD_MIN} caractères minimum`}
        onChange={(event) => { setPassword(event.target.value); clear("password"); }}
      />
      <button type="submit" className="go" disabled={busy}>{busy ? "Un instant…" : "Créer mon compte"}</button>
    </form>
  );
};

export default SignUpForm;
