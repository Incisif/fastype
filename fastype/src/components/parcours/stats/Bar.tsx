interface Props {
  label: string;
  /** Longueur de la barre, de 0 à 1. */
  size: number;
  value: string;
  gold?: boolean;
}

const Bar = ({ label, size, value, gold = false }: Props) => (
  <div className={`barrow ${gold ? "gold" : ""}`}>
    <span>{label}</span>
    <i>
      <u style={{ width: `${Math.min(100, size * 100)}%` }} />
    </i>
    <b>{value}</b>
  </div>
);

export default Bar;
