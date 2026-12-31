import { forwardRef, InputHTMLAttributes } from "react";

/** Champ invisible qui reçoit la frappe. */
const HiddenInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>((props, ref) => (
  <input
    ref={ref}
    className="sr"
    type="text"
    autoComplete="off"
    autoCapitalize="off"
    autoCorrect="off"
    spellCheck={false}
    onPaste={(event) => event.preventDefault()}
    {...props}
  />
));
HiddenInput.displayName = "HiddenInput";

export default HiddenInput;
