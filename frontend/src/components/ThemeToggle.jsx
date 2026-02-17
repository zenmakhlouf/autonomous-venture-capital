import React from "react";
import { useTheme } from "../context/ThemeContext.jsx";
import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center gap-2 rounded-full bg-slate-200/70 px-4 py-1.5 text-sm font-medium text-slate-700 shadow-inner transition hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:bg-slate-700/50 dark:text-slate-100 dark:hover:bg-slate-700"
    >
      {theme === "dark" ? (
        <>
          <SunIcon className="h-4 w-4" />
          Light
        </>
      ) : (
        <>
          <MoonIcon className="h-4 w-4" />
          Dark
        </>
      )}
    </button>
  );
};

export default ThemeToggle;
