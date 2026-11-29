import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const PublicNavbar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [darkMode, setDarkMode] = useState(() =>
    document.documentElement.classList.contains("dark")
  );
  const sectionHref = (section) =>
    pathname === "/" ? `#${section}` : `/#${section}`;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", darkMode);
    root.style.colorScheme = darkMode ? "dark" : "light";
    root.style.backgroundColor = darkMode ? "#000000" : "";
    document.body.style.backgroundColor = darkMode ? "#000000" : "";
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-amber-900/20 bg-[#E3F0A3] px-4 py-3.5 shadow-sm shadow-amber-900/10 backdrop-blur-md md:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex shrink-0 items-center gap-2"
          aria-label="Collabrix home"
        >
          <img
            src="https://img.icons8.com/ios-filled/50/0284c7/brain.png"
            alt=""
            className="h-7 w-7 object-contain"
          />
          <span className="select-none text-base font-black tracking-wider text-slate-800 md:text-lg">
            colla<span className="text-sky-600">BRIX</span>
          </span>
        </button>

        <ul className="landing-nav-links hidden items-center space-x-8 text-sm font-medium">
          <li>
            <a href={sectionHref("about")} className="text-slate-600 transition-colors hover:text-sky-600">
              About
            </a>
          </li>
          <li>
            <a href={sectionHref("features")} className="text-slate-600 transition-colors hover:text-sky-600">
              How It Works
            </a>
          </li>
          <li>
            <a href={sectionHref("contact")} className="text-slate-600 transition-colors hover:text-sky-600">
              Contact Us
            </a>
          </li>
        </ul>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setDarkMode((mode) => !mode)}
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-700 transition-colors hover:bg-black/5 dark:text-zinc-200 dark:hover:bg-white/10"
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-sky-600"
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-600 active:translate-y-0 md:text-sm"
          >
            Get Started
          </button>
        </div>
      </div>
    </nav>
  );
};

export default PublicNavbar;
