import { useState } from "react";
import { CalendarDay } from "../../../features/parcours/stats";
import { dateText, longDate, plural, practiceTime } from "./format";

const WATER = ["#e4edf1", "#b9d8e2", "#7fb3c5", "#286681", "#20374a"];

// Le nom du mois au-dessus de la première semaine qui commence dans ce mois.
const monthsOf = (days: CalendarDay[]) => {
  const mondays = days.filter((_, i) => i % 7 === 0);
  return mondays.map(({ date }, i) => {
    const month = dateText(date, { month: "short" });
    const isNew = i > 0 && dateText(mondays[i - 1].date, { month: "short" }) !== month;
    return { date, name: isNew ? month : "" };
  });
};

const CalendarPanel = ({ days }: { days: CalendarDay[] }) => {
  const [hovered, setHovered] = useState<CalendarDay | null>(null);
  const practised = days.filter((day) => day.seconds > 0).length;
  const describe = ({ date, seconds }: CalendarDay) =>
    `${longDate(date)} : ${seconds ? practiceTime(seconds) : "pas de séance"}`;

  return (
    <section className="panel">
      <h2>Ta régularité</h2>
      <p>Temps de frappe par jour, sur 12 semaines</p>
      <div className="months" aria-hidden="true">
        {monthsOf(days).map(({ date, name }) => <span key={date}>{name}</span>)}
      </div>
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
      <div className="scale" aria-hidden="true">
        <span>aucune séance</span>
        {WATER.map((color) => (
          <i key={color} style={{ background: color }} />
        ))}
        <span>12 minutes et plus</span>
      </div>
      <p className="keyinfo">
        {hovered ? describe(hovered) : `${plural(practised, "jour")} de pratique en 12 semaines.`}
      </p>
    </section>
  );
};

export default CalendarPanel;
