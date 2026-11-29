import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useCustomerAuth } from "./auth-context";

export function PrototypeLayout({ children }: { children: ReactNode }) {
  const user = useCustomerAuth();

  return (
    <div className="store-page">
      <a className="store-skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="store-header">
        <Link to="/" className="store-wordmark" aria-label="protogo home">
          protogo
          <span className="brand-dot" aria-hidden="true">
            .
          </span>
        </Link>
        <nav className="store-nav" aria-label="Main navigation">
          <Link to="/" hash="product" activeOptions={{ exact: true, includeHash: true }}>
            The shake
          </Link>
          <Link to="/subscribe" activeOptions={{ includeSearch: false }}>
            Compare plans
          </Link>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="store-footer">
        <span>protogo · Student concept in Karachi</span>
        <Link to={user ? "/account" : "/auth"}>
          {user ? "My account" : "Existing account sign-in"}
        </Link>
      </footer>
    </div>
  );
}
