import React from "react";
import { NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle.jsx";

const linkClasses = ({ isActive }) =>
  `rounded-full px-4 py-1.5 text-sm font-medium transition ${
    isActive
      ? "bg-brand text-white shadow-soft"
      : "text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-700/60"
  }`;

const Navbar = () => {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-lg shadow-[0_10px_50px_-25px_rgba(99,102,241,0.6)] dark:bg-slate-900/90">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-brand text-white shadow-soft">
            AI
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-semibold">AI Crowdfund</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Empowering Ventures</span>
          </div>
        </NavLink>
        <div className="flex items-center gap-3">
          <div className="hidden rounded-full bg-slate-100 p-1 shadow-inner dark:bg-slate-800 sm:flex">
            <NavLink to="/" className={linkClasses}>
              Home
            </NavLink>
            <NavLink to="/projects" className={linkClasses}>
              Projects
            </NavLink>
            <NavLink to="/live" className={linkClasses}>
              Live Demo
            </NavLink>
            <NavLink to="/about" className={linkClasses}>
              About
            </NavLink>
          </div>
          <div className="flex rounded-full bg-slate-100 p-1 shadow-inner dark:bg-slate-800 sm:hidden">
            <NavLink to="/" className={linkClasses}>
              Home
            </NavLink>
            <NavLink to="/projects" className={linkClasses}>
              Projects
            </NavLink>
            <NavLink to="/live" className={linkClasses}>
              Live Demo
            </NavLink>
            <NavLink to="/about" className={linkClasses}>
              About
            </NavLink>
          </div>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
