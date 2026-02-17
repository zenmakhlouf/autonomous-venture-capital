import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Projects from "./pages/Projects.jsx";
import About from "./pages/About.jsx";
import LiveDemo from "./pages/LiveDemo.jsx";

const App = () => {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 transition-colors duration-300 dark:bg-slate-900 dark:text-slate-100">
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-60 blur-3xl filter dark:opacity-40" />
        <Navbar />
      </div>
      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/about" element={<About />} />
          <Route path="/live" element={<LiveDemo />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default App;
