import { useLocation, useNavigate } from "react-router-dom";

/** À passer à <Navigate state={…}> pour expliquer un renvoi à la page d'arrivée. */
export interface NoticeState {
  notice: string;
}

/** L'explication laissée par la page qui a renvoyé ici, et de quoi l'effacer. */
export const useRedirectNotice = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  return {
    notice: (state as NoticeState | null)?.notice ?? "",
    clearNotice: () => navigate(".", { replace: true, state: null }),
  };
};
