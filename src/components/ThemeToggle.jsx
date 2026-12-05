import {useLanguage} from '../context/LanguageContext';
import React from "react";
import {SunIcon, MoonIcon} from "@heroicons/react/24/outline";
import { useThemeProvider } from "../utils/ThemeContext";

export default function ThemeToggle() {const {t}=useLanguage();
  const { currentTheme, changeCurrentTheme } = useThemeProvider();

  return (
    <div>
      <input
        type="checkbox"
        name="light-switch"
        id="light-switch"
        className="light-switch sr-only"
        checked={currentTheme === "light"}
        onChange={() => changeCurrentTheme(currentTheme === "light" ? "dark" : "light")}
      />
      <label
        className="flex items-center justify-center cursor-pointer w-8 h-8 hover:bg-gray-100 lg:hover:bg-gray-200 dark:hover:bg-gray-700/50 dark:lg:hover:bg-gray-800 rounded-full"
        htmlFor="light-switch"
      >
        <SunIcon aria-hidden="true" className="h-6 w-6 dark:hidden text-gray-500/80 dark:text-gray-400/80" />
        <MoonIcon aria-hidden="true" className="h-6 w-6 hidden dark:block text-gray-500/80 dark:text-gray-400/80" />
        <span className="sr-only">{t("Switch to light / dark version")}</span>
      </label>
    </div>
  );
}
