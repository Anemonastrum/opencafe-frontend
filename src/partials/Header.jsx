import {useLanguage} from '../context/LanguageContext';
import React from "react";
import LanguageSwitcher from '../components/LanguageSwitcher';
import ThemeToggle from "../components/ThemeToggle";
import DropdownNotifications from "../components/DropdownNotifications";

function Header({ sidebarOpen, setSidebarOpen, variant = "default" }) {const {t}=useLanguage();

  return (
    <header
      className={`sticky top-0 before:absolute before:inset-0 before:backdrop-blur-md max-lg:before:bg-header-light/90 dark:max-lg:before:bg-header-dark/90 before:-z-10 z-30 ${
        variant === "v2" || variant === "v3"
          ? "before:bg-header-light after:absolute after:h-px after:inset-x-0 after:top-full after:bg-gray-200 dark:after:bg-gray-700/60 after:-z-10"
          : "max-lg:shadow-xs lg:before:bg-header-desktop-light/90 dark:lg:before:bg-header-desktop-dark/90"
      } ${variant === "v2" ? "dark:before:bg-header-dark" : ""} ${
        variant === "v3" ? "dark:before:bg-header-desktop-dark" : ""
      }`}
    >
      <div className="px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between h-16 ${
            variant === "v2" || variant === "v3"
              ? ""
              : "lg:border-b border-gray-200 dark:border-gray-700/60"
          }`}
        >
          {/* Header: Left side */}
          <div className="flex">
            {/* Hamburger button */}
            <button
              className="text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 lg:hidden"
              aria-controls="sidebar"
              aria-expanded={sidebarOpen}
              onClick={(e) => {
                e.stopPropagation();
                setSidebarOpen(!sidebarOpen);
              }}
            >
              <span className="sr-only">{t("Open sidebar")}</span>
              <svg
                className="w-6 h-6 fill-current"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="4" y="5" width="16" height="2" />
                <rect x="4" y="11" width="16" height="2" />
                <rect x="4" y="17" width="16" height="2" />
              </svg>
            </button>
          </div>

          {/* Header: Right side */}
          <div className="flex items-center space-x-3">
            <LanguageSwitcher /><ThemeToggle />
            <DropdownNotifications />

          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
