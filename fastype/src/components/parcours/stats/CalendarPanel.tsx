import { useState } from "react";
import { CalendarDay } from "../../../features/parcours/stats";
import { longDate, plural, practiceTime } from "./format";

const WATER = ["#e6edf2", "#b5d6ec", "#6cadd9", "#2b78b5", "#144f82"];

const CalendarPanel = ({ days }: { days: CalendarDay[] }) => {
  const [hovered, setHovered] = useState<CalendarDay | null>(null);
  const practised = days.filter((day) => day.seconds > 0).length;
  const describe = ({ date, seconds }: CalendarDay) =>
    `${longDate(date)} : ${seconds ? practiceTime(seconds) : "pas de séance"}`;

  return (
    <section className="panel">
      <h2>Ta régularité</h2>
      <p>Temps de frappe par jour, sur 12 semaines</p>
      <div className="cal">
        <div className="days" aria-hidden="true">
          <span>lun.</span>
          <span>mer.</span>
          <span>ven.</span>
          <span>dim.</span>
        </div>
        <div className="grid" aria-hidden="true">
          {days.map((day) => (
            <i
              key={day.date}
              title={describe(day)}
              style={{ background: WATER[day.step] }}
              onPointerEnter={() => setHovered(day)}
            />
          ))}
        </div>
      </div>
      <p className="keyinfo">
        {hovered ? describe(hovered) : `${plural(practised, "jour")} de pratique en 12 semaines.`}
      </p>
    </section>
  );
};

export default CalendarPanel;
