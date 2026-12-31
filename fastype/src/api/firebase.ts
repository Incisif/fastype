/**
 * Charge Firebase seulement quand on en a besoin : un visiteur sans compte
 * n'a pas à le télécharger.
 */
export const loadFirebase = async () => (await import("../firebaseConfig")).initFirebase();
