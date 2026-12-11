import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import Header from "./components/ui/Header";

import AppLayout from "./pages/AppLayout";
import LandingPage from "./pages/LandingPage";
import ComponentPage from "./pages/ComponentPage";
import TemplatesPage from "./pages/TemplatesPage";
import TemplatePage from "./pages/TemplatePage";
import InstallationPage from "./components/ui/Installation";
import Contact from "./components/ui/Contact";
import TestPage from "./playground/Test";
import ScrollToTop from "./components/ui/ScrollToTop";


function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-brand-bg text-brand-text transition-colors duration-300">
          <ScrollToTop />
          <Header />

          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/contact" element={<Contact />} />

            <Route element={<AppLayout />}>
              <Route path="/installation" element={<InstallationPage />} />
              <Route path="/components/:id" element={<ComponentPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/templates/:id" element={<TemplatePage />} />
              <Route path="/test" element={<TestPage />} />
            </Route>
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;