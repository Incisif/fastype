import { SCENES, SMALL_SCENES } from "../../features/parcours/scenery";

const Scene = ({ chapter, lazy = false }: { chapter: number; lazy?: boolean }) => (
  <picture>
    <source media="(max-width: 600px)" srcSet={SMALL_SCENES[chapter]} />
    <img
      className="scene"
      src={SCENES[chapter]}
      alt=""
      decoding="async"
      loading={lazy ? "lazy" : "eager"}
    />
  </picture>
);

export default Scene;
