import { render } from "@testing-library/react";
import "@testing-library/jest-dom";
import MultiMetricTimeChart from "./index";
describe("MyChart Component", () => {
  it("renders correctly for a week interval", () => {
    const data = [
      { date: new Date(2024, 0, 1), wpm: 20, accuracy: 90 },
      { date: new Date(2024, 0, 2), wpm: 25, accuracy: 95 },
    ];
    const { getByText } = render(
      <MultiMetricTimeChart data={data} interval="week" />
    );

    expect(getByText("7 derniers jours")).toBeInTheDocument();
  });

  it("renders correctly for a month interval", () => {
    const data = [
      { date: new Date(2024, 0, 1), wpm: 20, accuracy: 90 },
      { date: new Date(2024, 0, 2), wpm: 25, accuracy: 95 },
    ];
    const { getByText } = render(
      <MultiMetricTimeChart data={data} interval="month" />
    );
    expect(getByText("30 derniers jours")).toBeInTheDocument();
  });
});
