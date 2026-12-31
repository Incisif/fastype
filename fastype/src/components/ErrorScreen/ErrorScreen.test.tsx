import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import ErrorScreen from "./index";

const Broken = () => {
  throw new Error("fichier introuvable");
};

test("une erreur affiche un message et un bouton, pas une page blanche", () => {
  const log = jest.spyOn(console, "error").mockImplementation(() => undefined);
  render(<ErrorScreen><Broken /></ErrorScreen>);
  expect(screen.getByRole("alert")).toHaveTextContent("La page n'a pas pu s'afficher");
  expect(screen.getByRole("button", { name: "Recharger la page" })).toBeInTheDocument();
  log.mockRestore();
});

test("sans erreur, la page s'affiche normalement", () => {
  render(<ErrorScreen><p>Bonjour</p></ErrorScreen>);
  expect(screen.getByText("Bonjour")).toBeInTheDocument();
});
