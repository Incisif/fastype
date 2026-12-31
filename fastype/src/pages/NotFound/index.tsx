import { Link } from "react-router-dom";
import Page from "../../components/parcours/Page";

const NotFound = () => (
  <Page>
    <section className="stats">
      <div className="wrap prose">
        <h1>Cette page n'existe pas</h1>
        <p className="demo">L'adresse est peut-être incomplète, ou la page a changé de place.</p>
        <section className="panel">
          <h2>Où aller ?</h2>
          <p><Link to="/">Retourner à l'accueil</Link></p>
          <p><Link to="/parcours">Ouvrir le parcours</Link></p>
        </section>
      </div>
    </section>
  </Page>
);

export default NotFound;
