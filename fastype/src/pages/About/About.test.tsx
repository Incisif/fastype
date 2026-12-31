import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { store } from "../../store/store";
import Contact from "../Contact";
import About from "./index";

const show = (page: JSX.Element) =>
  render(
    <Provider store={store}>
      <MemoryRouter>{page}</MemoryRouter>
    </Provider>
  );

describe("Pages d'information", () => {
  test("À propos présente le parcours et mène aux exercices", () => {
    show(<About />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("À propos de Fastype");
    expect(screen.getByText(/120 leçons en 8 chapitres/)).toBeInTheDocument();
    expect(screen.getByText("Voir le parcours")).toHaveAttribute("href", "/");
    expect(screen.getByText("me le demander")).toHaveAttribute("href", "/contact");
  });

  test("Contact donne un moyen privé et un moyen public", () => {
    show(<Contact />);
    expect(screen.getByText("Ouvrir mon profil LinkedIn")).toHaveAttribute("href", expect.stringContaining("linkedin.com"));
    expect(screen.getByText("Écrire sur GitHub")).toHaveAttribute("href", expect.stringContaining("/issues/new"));
  });
});
