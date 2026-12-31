import Page from "../../components/parcours/Page";

const Contact = () => (
  <Page>
    <section className="stats">
      <div className="wrap prose">
        <h1>Me contacter</h1>
        <p className="demo">Une question, un bug ou une idée ? Choisis le moyen qui te convient.</p>

        <section className="panel">
          <h2>Écrire un message</h2>
          <p>Pour une question, ou pour faire supprimer ton compte et tes données, écris-moi en privé sur LinkedIn.</p>
          <a
            href="https://www.linkedin.com/in/emmanuel-desmortreux-1223a5257/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ouvrir mon profil LinkedIn
          </a>
        </section>

        <section className="panel">
          <h2>Signaler un bug ou proposer une idée</h2>
          <p>
            Décris ce que tu faisais, ce qui s'est passé, et le navigateur que tu utilises. Le message sera public : n'y
            mets pas d'information personnelle. Il faut un compte GitHub.
          </p>
          <a href="https://github.com/Incisif/fastype/issues/new" target="_blank" rel="noopener noreferrer">
            Écrire sur GitHub
          </a>
        </section>
      </div>
    </section>
  </Page>
);

export default Contact;
