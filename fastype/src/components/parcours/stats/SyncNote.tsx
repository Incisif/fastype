import { SyncStatus, useSyncStatus } from "../../../features/parcours/sync";

const TEXTS: Record<SyncStatus, string> = {
  visitor: "Ta progression reste dans ce navigateur. Connecte-toi pour la retrouver sur tes autres appareils.",
  sending: "Enregistrement dans ton compte…",
  saved: "Ta progression est enregistrée dans ton compte.",
  waiting:
    "Ta progression n'est pas encore dans ton compte. Elle est gardée ici et sera envoyée plus tard. Si le message reste, reconnecte-toi.",
};

const SyncNote = () => <p className="demo" role="status">{TEXTS[useSyncStatus()]}</p>;

export default SyncNote;
