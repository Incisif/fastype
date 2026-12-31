export const PASSWORD_MIN = 8;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailError = (email: string) => {
  if (!email.trim()) return "Écris ton email.";
  return EMAIL.test(email.trim()) ? "" : "Cet email n'est pas complet.";
};

export const newPasswordError = (password: string) =>
  password.length < PASSWORD_MIN ? `Choisis au moins ${PASSWORD_MIN} caractères.` : "";

export const requiredError = (value: string, message: string) => (value.trim() ? "" : message);

/** Place le curseur dans le premier champ en erreur. Répond vrai s'il n'y en a aucun. */
export const checkForm = (form: HTMLFormElement, errors: Record<string, string>) => {
  const first = Object.keys(errors).find((name) => errors[name]);
  if (first) form.querySelector<HTMLInputElement>(`#${first}`)?.focus();
  return !first;
};
