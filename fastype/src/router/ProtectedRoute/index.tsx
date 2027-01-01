import { ElementType, useRef } from "react";
import { Navigate } from "react-router-dom";
import useAuth from "../../hooks/index";
import { NoticeState } from "../../hooks/useRedirectNotice";

interface ProtectedRouteProps {
  component: ElementType;
}

const ProtectedRoute = ({ component: Component }: ProtectedRouteProps) => {
  const { isAuthenticated } = useAuth();
  // Après une déconnexion volontaire, demander de se reconnecter n'aurait pas de sens.
  const wasAuthenticated = useRef(isAuthenticated);

  if (!isAuthenticated) {
    const state: NoticeState | null = wasAuthenticated.current
      ? null
      : { notice: "Cette page demande un compte. Connecte-toi avec le bouton en haut à droite." };
    return <Navigate to="/" replace state={state} />;
  }

  return <Component />;
};

export default ProtectedRoute;
