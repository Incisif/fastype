import { COURSE, LESSONS } from "../../../features/parcours/lessons";
import { SMALL_SCENES } from "../../../features/parcours/scenery";
import Bar from "./Bar";

/** Les étoiles gagnées dans chaque chapitre, avec son paysage. */
const CoursePanel = ({ stars }: { stars: Record<number, number> }) => (
  <section className="panel">
    <h2>Ton parcours</h2>
    <p>Étoiles gagnées, sur 45 par chapitre</p>
    {COURSE.map((chapter, c) => {
      const won = LESSONS.filter((l) => l.chapter === c)
        .reduce((sum, l) => sum + (stars[l.index] ?? 0), 0);
      return (
        <Bar
          key={chapter.name}
          image={SMALL_SCENES[c]}
          label={`${c + 1}. ${chapter.name}`}
          size={`${(won / (chapter.lessons.length * 3)) * 100}%`}
          value={String(won)}
        />
      );
    })}
  </section>
);

export default CoursePanel;
