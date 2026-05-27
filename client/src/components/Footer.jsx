import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="w-full py-12 bg-surface-bright dark:bg-surface-dim border-t border-outline-variant/30 mt-auto">
      <div className="max-w-max-width mx-auto px-margin-mobile md:px-margin-desktop flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex flex-col items-center md:items-start gap-3">
          <span className="font-title-lg text-title-lg text-primary font-bold">Wanderlust</span>
          <p className="font-body-md text-body-md text-secondary/60">
            © 2026 Wanderlust India. All rights reserved.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-6 md:gap-8">
          <a
            className="text-secondary hover:text-primary transition-colors font-body-md text-body-md"
            href="#privacy"
            onClick={(e) => e.preventDefault()}
          >
            Privacy
          </a>
          <a
            className="text-secondary hover:text-primary transition-colors font-body-md text-body-md"
            href="#terms"
            onClick={(e) => e.preventDefault()}
          >
            Terms
          </a>
          <a
            className="text-secondary hover:text-primary transition-colors font-body-md text-body-md"
            href="#sitemap"
            onClick={(e) => e.preventDefault()}
          >
            Sitemap
          </a>
          <a
            className="text-secondary hover:text-primary transition-colors font-body-md text-body-md"
            href="#company"
            onClick={(e) => e.preventDefault()}
          >
            Company Details
          </a>
        </div>
      </div>
    </footer>
  );
}
