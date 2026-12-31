import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ConsentBanner from "./index";

const KEY = "fastype-mesure";
const script = () => document.getElementById("gtm");

/** Recharge le module, comme une nouvelle visite. */
const visit = () => {
  jest.resetModules();
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const consent = require("../../features/consent/consent");
  return { consent };
};

describe("Bandeau de mesure des visites", () => {
  beforeEach(() => {
    localStorage.clear();
    script()?.remove();
  });

  test("ne charge rien sans choix, ni après un refus", () => {
    const { consent } = visit();
    consent.startMeasure();
    expect(script()).toBeNull();
    consent.choose("non");
    consent.startMeasure();
    expect(script()).toBeNull();
    expect(JSON.parse(localStorage.getItem(KEY) ?? "{}").choice).toBe("non");
  });

  test("charge l'outil une seule fois après un accord, et s'en souvient", () => {
    visit().consent.choose("oui");
    expect(script()).toHaveAttribute("src", expect.stringContaining("GTM-PCZGBQFW"));
    script()?.remove();
    const { consent } = visit();
    consent.startMeasure();
    consent.startMeasure();
    expect(document.querySelectorAll("#gtm")).toHaveLength(1);
  });

  test("oublie un choix de plus de six mois ou illisible", () => {
    const old = Date.now() - 200 * 24 * 60 * 60 * 1000;
    for (const saved of [JSON.stringify({ choice: "oui", date: old }), "abîmé", "null"]) {
      localStorage.setItem(KEY, saved);
      visit().consent.startMeasure();
      expect(script()).toBeNull();
    }
  });
});

describe("Affichage", () => {
  test("attend la fin d'une leçon, puis disparaît après le choix", () => {
    const show = (path: string) =>
      render(<MemoryRouter initialEntries={[path]}><ConsentBanner /></MemoryRouter>);
    const lesson = show("/parcours/3");
    expect(screen.queryByText("Refuser")).not.toBeInTheDocument();
    lesson.unmount();
    show("/");
    expect(screen.getByText("Accepter")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Refuser"));
    expect(screen.queryByText("Refuser")).not.toBeInTheDocument();
  });
});
