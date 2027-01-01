import { ReactNode } from "react";

interface Figure {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  unit?: string;
  note: string;
}

/** Les chiffres clés de la période. */
const Figures = ({ items }: { items: Figure[] }) => (
  <dl className="lead">
    {items.map(({ icon, label, value, unit, note }) => (
      <div key={label}>
        <dt>{icon}{label}</dt>
        <dd>{value}{unit && <> <small>{unit}</small></>}</dd>
        <dd className={`vs ${note.startsWith("+") ? "gain" : ""}`}>{note}</dd>
      </div>
    ))}
  </dl>
);

export default Figures;
