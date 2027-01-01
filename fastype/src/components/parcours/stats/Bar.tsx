interface Props {
  label: string;
  /** Longueur de la barre, en pourcentage CSS. */
  size: string;
  value: string;
  /** Petit paysage devant le nom. */
  image?: string;
}

const Bar = ({ label, size, value, image }: Props) => (
  <div className={`barrow ${image ? "gold" : ""}`}>
    {image && <img src={image} alt="" width="74" height="33" />}
    <span>{label}</span>
    <i>
      <u style={{ width: size }} />
    </i>
    <b>{value}</b>
  </div>
);

export default Bar;
