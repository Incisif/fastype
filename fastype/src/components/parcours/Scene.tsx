import { SCENES } from "../../features/parcours/scenery";

const Scene = ({ chapter, lazy = false }: { chapter: number; lazy?: boolean }) => (
  <img
    className="scene"
    src={SCENES[chapter]}
    alt=""
    decoding="async"
    loading={lazy ? "lazy" : "eager"}
  />
);

export default Scene;
