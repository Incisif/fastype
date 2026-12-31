import { Component, ReactNode } from "react";
import "../../styles/parcours.css";

/** Remplace la page blanche quand un composant plante ou qu'un fichier ne se charge pas. */
class ErrorScreen extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="fp">
        <section className="stats">
          <div className="wrap prose" role="alert">
            <h1>La page n'a pas pu s'afficher</h1>
            <p className="demo">Vérifie ta connexion, puis recharge la page. Ta progression est gardée.</p>
            <button type="button" className="go" style={{ marginTop: 18 }} onClick={() => window.location.reload()}>
              Recharger la page
            </button>
          </div>
        </section>
      </main>
    );
  }
}

export default ErrorScreen;
