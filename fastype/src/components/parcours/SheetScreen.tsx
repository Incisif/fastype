import { ReactNode } from "react";
import { skyOf } from "../../features/parcours/scenery";
import Scene from "./Scene";

interface Props {
  chapter: number;
  className?: string;
  children: ReactNode;
}

/** Une feuille blanche posée sur le décor du chapitre. */
const SheetScreen = ({ chapter, className = "", children }: Props) => (
  <section className={`lesson ${className}`} style={skyOf(chapter)}>
    <Scene chapter={chapter} />
    <div className="wrap">
      <div className="sheet">{children}</div>
    </div>
  </section>
);

export default SheetScreen;
