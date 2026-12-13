import React from 'react';
import { Link } from 'react-router-dom';

function Header() {
  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/" className="brand" data-testid="brand-link">
          <img
            src={`${process.env.PUBLIC_URL}/logo.png`}
            alt="Logo SinGuataTracker"
            className="brand-logo"
          />
          <span>SinGuataTracker</span>
        </Link>
        <nav aria-label="Navegación principal" className="header-nav">
          <Link to="/" className="nav-link" data-testid="nav-home">
            Entrenamientos
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
