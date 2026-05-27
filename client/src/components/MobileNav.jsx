import React from "react";
import { NavLink } from "react-router-dom";

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center h-16 pb-safe px-4 bg-white/90 dark:bg-surface-container/90 backdrop-blur-lg border-t border-outline-variant/30 z-50 rounded-t-2xl shadow-[0_-4px_25px_rgba(0,0,0,0.06)]">
      <NavLink
        to="/"
        className={({ isActive }) =>
          `flex flex-col items-center justify-center font-label-sm text-label-sm transition-colors ${
            isActive ? "text-primary font-bold" : "text-secondary hover:text-primary"
          }`
        }
      >
        <span className="material-symbols-outlined text-[22px]" data-icon="search">
          search
        </span>
        <span>Explore</span>
      </NavLink>

      <NavLink
        to="/explore"
        className={({ isActive }) =>
          `flex flex-col items-center justify-center font-label-sm text-label-sm transition-colors ${
            isActive ? "text-primary font-bold" : "text-secondary hover:text-primary"
          }`
        }
      >
        <span className="material-symbols-outlined text-[22px]" data-icon="travel_explore">
          travel_explore
        </span>
        <span>Stays</span>
      </NavLink>

      <NavLink
        to="/login"
        className={({ isActive }) =>
          `flex flex-col items-center justify-center font-label-sm text-label-sm transition-colors ${
            isActive ? "text-primary font-bold" : "text-secondary hover:text-primary"
          }`
        }
      >
        <span className="material-symbols-outlined text-[22px]" data-icon="account_circle">
          account_circle
        </span>
        <span>Profile</span>
      </NavLink>
    </nav>
  );
}
