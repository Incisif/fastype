import { ReactNode } from "react";
import { BackArrow } from "./icons";

interface Props {
  title: ReactNode;
  onBack: () => void;
  children?: ReactNode;
}

const LessonHead = ({ title, onBack, children }: Props) => (
  <div className="lhead">
    <button type="button" className="back" onClick={onBack} aria-label="Retour">
      <BackArrow />
    </button>
    <h1>{title}</h1>
    <span className="live">{children}</span>
  </div>
);

export default LessonHead;
