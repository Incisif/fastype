import { ReactNode } from "react";
import { Balloon } from "../games/art";
import Scene from "../Scene";

const LAKE = 2;

/** Le bandeau illustré en haut des pages de statistiques. */
const Summit = ({ title, children }: { title: string; children: ReactNode }) => (
  <header className="summit">
    <div className="skyline">
      <Scene chapter={LAKE} />
      <Balloon id={0} />
    </div>
    <div className="wrap">
      <h1>{title}</h1>
      {children}
    </div>
  </header>
);

export default Summit;
