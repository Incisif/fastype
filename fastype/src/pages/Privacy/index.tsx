import { Link } from "react-router-dom";
import Page from "../../components/parcours/Page";

const Privacy = () => (
  <Page>
    <section className="stats">
      <div className="wrap prose">
        <h1>Données personnelles</h1>
        <p className="demo">
          Ce que Fastype garde, pourquoi, et comment tout effacer. Mis à jour le{" "}
          <time dateTime="2027-01-01">1er janvier 2027</time>.
        </p>

        <section className="panel">
          <h2>Sans compte</h2>
          <p>
            Ta progression, tes étoiles et tes records restent dans ton navigateur. Je ne les reçois pas. Pour les
            effacer, supprime les données du site dans les réglages de ton navigateur.
          </p>
        </section>

        <section className="panel">
          <h2>Avec un compte</h2>
          <p>Fastype garde&nbsp;:</p>
          <ul>
            <li>ton prénom, ton nom et ton adresse e-mail&nbsp;;</li>
            <li>l'adresse de ta photo de profil, si tu te connectes avec Google&nbsp;;</li>
            <li>tes leçons terminées, tes étoiles et ton niveau de départ&nbsp;;</li>
            <li>
              pour chaque séance&nbsp;: la date, la leçon ou le texte, la durée, la vitesse, la précision, et le nombre de
              réussites et d'erreurs par touche dans les leçons.
            </li>
          </ul>
          <p>
            Le texte que tu tapes n'est pas enregistré. Ton mot de passe est géré par Google Firebase&nbsp;: je ne peux pas le
            lire.
          </p>
        </section>

        <section className="panel">
          <h2>À quoi ça sert</h2>
          <p>
            Ces données servent à créer ton compte, à retrouver ta progression sur tous tes appareils et à afficher tes
            progrès. Sans elles, le compte ne peut pas fonctionner (base légale&nbsp;: le service que tu demandes).
          </p>
          <p>
            Ton adresse IP est aussi utilisée pour protéger le site contre les abus, par exemple des créations de comptes
            en masse (base légale&nbsp;: mon intérêt légitime à sécuriser le site).
          </p>
          <p>
            Il n'y a ni publicité, ni mesure des visites, ni revente de données. Fastype n'utilise le stockage de ton
            navigateur que pour ta connexion, ta progression et tes réglages.
          </p>
        </section>

        <section className="panel">
          <h2>Qui y a accès</h2>
          <p>Moi, pour faire fonctionner le site, et deux entreprises qui l'hébergent&nbsp;:</p>
          <ul>
            <li>
              <strong>OVH</strong> (2 rue Kellermann, 59100 Roubaix, France) héberge les pages du site&nbsp;;
            </li>
            <li>
              <strong>Google</strong>, avec son service Firebase, gère les comptes et garde les résultats.
            </li>
          </ul>
          <p>
            Les serveurs de Google qui traitent ces données peuvent se trouver aux États-Unis. Google est certifié pour
            l'accord entre l'Europe et les États-Unis sur la protection des données (Data Privacy Framework). Tu peux
            lire{" "}
            <a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener noreferrer">
              les engagements de Firebase
            </a>{" "}
            (en anglais).
          </p>
        </section>

        <section className="panel">
          <h2>Combien de temps</h2>
          <p>
            Tes données sont gardées tant que ton compte existe. Quand tu le supprimes, elles sont effacées tout de suite
            de Fastype. Des copies de sauvegarde peuvent rester chez Google jusqu'à 180 jours.
          </p>
        </section>

        <section className="panel">
          <h2>Tes droits</h2>
          <p>
            Tu peux effacer ton compte toi-même dans <Link to="/compte">Mon compte</Link>. Tu peux aussi me demander une
            copie de tes données, les faire corriger, ou t'opposer à leur utilisation.{" "}
            <Link to="/contact">Écris-moi</Link>&nbsp;: je réponds en un mois au plus.
          </p>
          <p>
            Si ma réponse ne te convient pas, tu peux t'adresser à la{" "}
            <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer">CNIL</a>.
          </p>
          <p>Tu as moins de 15 ans&nbsp;? Crée ton compte avec l'accord d'un parent.</p>
        </section>

        <section className="panel">
          <h2>Le responsable du site</h2>
          <p>
            Emmanuel Desmortreux, qui a créé Fastype à titre personnel. Pour toute question, passe par{" "}
            <Link to="/contact">la page de contact</Link>.
          </p>
        </section>
      </div>
    </section>
  </Page>
);

export default Privacy;
