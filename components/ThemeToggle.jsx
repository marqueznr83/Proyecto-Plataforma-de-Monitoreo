"use client";

import { useState, useEffect } from "react";
import { SunIcon, MoonIcon } from "@/components/PhosphorIcons";

export default function ThemeToggle() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem("growatt_theme") || "dark";
    setTheme(savedTheme);
    if (savedTheme === "light") {
      document.documentElement.classList.add("light");
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("growatt_theme", nextTheme);

    if (nextTheme === "light") {
      document.documentElement.classList.add("light");
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    }
  };

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="h-9 w-9 rounded-full surface-pill flex items-center justify-center active:scale-95 cursor-pointer shrink-0"
      title={theme === "dark" ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
      aria-label={theme === "dark" ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
    >
      {theme === "dark" ? (
        <SunIcon className="w-[18px] h-[18px] text-amber-400" />
      ) : (
        <MoonIcon className="w-[18px] h-[18px] text-indigo-600" />
      )}
    </button>
  );
}
