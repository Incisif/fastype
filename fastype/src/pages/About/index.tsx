import { Link } from "react-router-dom";
import Page from "../../components/parcours/Page";
import { COURSE, LESSONS } from "../../features/parcours/lessons";

const About = () => (
  <Page>
    <section className="stats">
      <div className="wrap prose">
        <h1>À propos de Fastype</h1>
        <p className="demo">Fastype t'apprend à taper au clavier avec tes dix doigts, sans regarder tes mains.</p>

        <section className="panel">
          <h2>Un parcours, du plus simple au plus rapide</h2>
          <p>
            Le parcours compte {LESSONS.length} leçons en {COURSE.length} chapitres. Tu commences par deux touches, puis
            chaque leçon n'utilise que des touches que tu connais déjà. Des jeux reviennent régulièrement pour changer
            de rythme.
          </p>
          <p>Le clavier affiché est un AZERTY français. Un vrai clavier est nécessaire pour bien progresser.</p>
          <Link to="/">Voir le parcours</Link>
        </section>

        <section className="panel">
          <h2>L'entraînement libre</h2>
          <p>
            Avec un compte, tu peux aussi taper des textes complets, sur trois niveaux : des mots simples, des phrases
            du quotidien, puis des textes avec des chiffres et des symboles.
          </p>
          <Link to="/training">Choisir un niveau</Link>
        </section>

        <section className="panel">
          <h2>Tes données</h2>
          <p>Sans compte, ta progression reste dans ton navigateur.</p>
          <p>
            Avec un compte, Fastype garde ton nom, ton adresse e-mail et tes résultats, pour que tu les retrouves sur
            tous tes appareils. Tu peux tout effacer toi-même dans « Mon compte », ou{" "}
            <Link to="/contact">me le demander</Link>.
          </p>
          <p>Fastype ne mesure pas les visites et n'affiche pas de publicité.</p>
          <Link to="/confidentialite">Tout savoir sur tes données</Link>
        </section>

        <section className="panel">
          <h2>Qui a fait Fastype ?</h2>
          <p>
            Fastype est un projet personnel de développeur. Le code est public sur{" "}
            <a href="https://github.com/Incisif/fastype" target="_blank" rel="noopener noreferrer">GitHub</a>, et mes
            autres projets sont sur mon{" "}
            <a href="https://portfolio.desem.dev/" target="_blank" rel="noopener noreferrer">portfolio</a>.
          </p>
        </section>
      </div>
    </section>
  </Page>
);

export default About;
