import Link from "next/link";
import styles from "./page.module.css";

const features = [
  {
    title: "Collecte",
    text: "Entre dans la zone cyan pour charger automatiquement le colis."
  },
  {
    title: "Course",
    text: "Pilote le hovercraft entre routes, obstacles et bâtiments."
  },
  {
    title: "Livraison",
    text: "Atteins la zone magenta avant la fin du chronomètre."
  }
];

const controls = [
  "Z/W ou fleche haut: accelerer",
  "S ou fleche bas: freiner",
  "Q/A et D: tourner",
  "Echap: pause",
  "R: recommencer"
];

export default function Home() {
  return (
    <main className={styles.home}>
      <section className={styles.hero}>
        <div className={styles.heroBackdrop} />
        <div className={styles.heroContent}>
          <p className={styles.kicker}>Mission express en ville neon</p>
          <h1>Neon Courrier</h1>
          <p className={styles.tagline}>
            Pilote un hovercraft de livraison dans une petite ville cyberpunk.
            Chaque seconde compte, chaque collision réduit ton score, et ton
            meilleur run est sauvegardé.
          </p>
          <div className={styles.actions}>
            <Link className={styles.playButton} href="/play">
              Jouer
            </Link>
            <a className={styles.secondaryButton} href="#mission">
              Voir la mission
            </a>
          </div>
        </div>
      </section>

      <section className={styles.panel} id="mission">
        <div className={styles.sectionHeader}>
          <p>Objectif</p>
          <h2>Une livraison, peu de temps, zéro détour.</h2>
        </div>
        <div className={styles.featureGrid}>
          {features.map((feature) => (
            <article className={styles.feature} key={feature.title}>
              <span>{feature.title}</span>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.details}>
        <div>
          <p className={styles.detailLabel}>Score</p>
          <h2>Plus tu livres vite, plus tu marques.</h2>
          <p>
            Le score dépend du temps restant et du nombre de collisions. Une
            course propre vaut mieux qu’un sprint contre les murs.
          </p>
        </div>
        <ul className={styles.controls}>
          {controls.map((control) => (
            <li key={control}>{control}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
