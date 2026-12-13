import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';

describe('Header', () => {
  test('renderiza el título de la marca y el enlace de entrenamientos', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );

    expect(screen.getByText('SinGuataTracker')).toBeInTheDocument();
    expect(screen.getByAltText('Logo SinGuataTracker')).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: /navegación principal/i });
    expect(nav).toBeInTheDocument();

    const homeLink = screen.getByRole('link', { name: /entrenamientos/i });
    expect(homeLink).toHaveAttribute('href', '/');
  });
});
