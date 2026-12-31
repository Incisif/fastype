import { PERIODS } from "./period";

const PeriodPicker = ({ value, onChange }: { value: number; onChange: (days: number) => void }) => (
  <div className="period" role="group" aria-label="Période">
    {PERIODS.map(({ days, label }) => (
      <button key={days} type="button" aria-pressed={days === value} onClick={() => onChange(days)}>
        {label}
      </button>
    ))}
  </div>
);

export default PeriodPicker;
