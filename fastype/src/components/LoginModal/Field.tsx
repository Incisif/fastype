import { InputHTMLAttributes, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

/** Un champ, son nom, et son erreur ou son conseil, reliés pour les lecteurs d'écran. */
const Field = ({ id, label, error, hint, type = "text", ...input }: FieldProps) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const note = error || hint;

  return (
    <div className="entry">
      <label htmlFor={id}>{label}</label>
      <div className="box">
        <input
          {...input}
          id={id}
          name={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
        />
        {isPassword && (
          <button
            type="button"
            className="eye"
            aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            onClick={() => setVisible(!visible)}
          >
            <FontAwesomeIcon icon={visible ? faEyeSlash : faEye} />
          </button>
        )}
      </div>
      {note && <p id={`${id}-note`} className={error ? "note error" : "note"}>{note}</p>}
    </div>
  );
};

export default Field;
