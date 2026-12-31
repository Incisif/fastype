interface KeyInput {
  key: string;
  ctrlKey: boolean;
  altKey: boolean;
  metaKey: boolean;
}

// Only keys that produce a character count as typing. Navigation and editing
// keys (Tab, Backspace, arrows...) and shortcuts are left to the browser.
export const isTypedCharacter = ({
  key,
  ctrlKey,
  altKey,
  metaKey,
}: KeyInput): boolean => {
  // Windows reports AltGr as Ctrl+Alt, which is needed for characters like "@".
  const isShortcut = metaKey || (ctrlKey && !altKey);
  return [...key].length === 1 && !isShortcut;
};

// After a dead key (^ or ¨), some browsers report the composed character ("ê")
// and others only the base letter ("e"). The event doesn't say which accent was
// pressed, so the base letter is accepted for any accented version of it.
export const isExpectedCharacter = (
  key: string,
  expected: string,
  afterDeadKey: boolean
): boolean => {
  if (key === expected || key === expected.toUpperCase()) return true;
  if (!afterDeadKey) return false;

  const [base, accent] = expected.normalize("NFD");
  return accent !== undefined && (key === base || key === base.toUpperCase());
};
