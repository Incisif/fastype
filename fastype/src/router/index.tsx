import React, { Suspense, useLayoutEffect } from "react";
import {
  BrowserRouter, Route, Routes, useLocation, useNavigationType,
} from "react-router-dom";
import Header from "../components/header";
import Footer from "../components/footer";

import PageMeta from "./PageMeta";
import ProtectedRoute from "./ProtectedRoute";

// Importations dynamiques
const Home = React.lazy(() => import("../pages/Home"));
const Parcours = React.lazy(() => import("../pages/Parcours"));
const Lesson = React.lazy(() => import("../pages/Lesson"));
const Level = React.lazy(() => import("../pages/Level"));
const Progress = React.lazy(() => import("../pages/Progress"));
const Training = React.lazy(() => import("../pages/Training"));
const About = React.lazy(() => import("../pages/About"));
const Contact = React.lazy(() => import("../pages/Contact"));
const Privacy = React.lazy(() => import("../pages/Privacy"));
const Account = React.lazy(() => import("../pages/Account"));
const NotFound = React.lazy(() => import("../pages/NotFound"));
const Results = React.lazy(() => import("../pages/Results"));

// Une nouvelle page s'ouvre en haut. Le bouton « retour » garde sa position.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const type = useNavigationType();
  useLayoutEffect(() => {
    if (type !== "POP") window.scrollTo(0, 0);
  }, [pathname, type]);
  return null;
};

const Router: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <PageMeta />
      <Header />
      <Suspense fallback={<main className="fp loading" aria-busy="true"><p>Chargement…</p></main>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/parcours" element={<Parcours />} />
          <Route path="/parcours/:number" element={<Lesson />} />
          <Route path="/niveau" element={<Level />} />
          <Route path="/progres" element={<Progress />} />
          <Route
            path="/training"
            element={<ProtectedRoute component={Training} />}
          />
          <Route
            path="/compte"
            element={<ProtectedRoute component={Account} />}
          />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/confidentialite" element={<Privacy />} />
          <Route
            path="/results"
            element={<ProtectedRoute component={Results} />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
    </BrowserRouter>
  );
};

export default Router;
