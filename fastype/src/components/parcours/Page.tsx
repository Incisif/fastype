import { ReactNode } from "react";
import LoginStateMessage from "../LoginStateMessage";
import "../../styles/parcours.css";

/** Enveloppe des pages du parcours : la classe fp active leurs styles. */
const Page = ({ children }: { children: ReactNode }) => (
  <>
    <main className="fp">{children}</main>
    <LoginStateMessage />
  </>
);

export default Page;
