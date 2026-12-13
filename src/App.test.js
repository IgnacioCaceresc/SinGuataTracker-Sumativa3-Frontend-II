import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MockedProvider } from '@apollo/client/testing';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: '1',
          title: 'Carrera de Resistencia',
          duration: 45,
          category: 'Cardio',
          level: 'Intermedio',
          completed: false,
        },
      ],
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('renderiza la página principal de entrenamientos en la ruta /', async () => {
    render(
      <MockedProvider mocks={[]} addTypename={false}>
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      </MockedProvider>
    );

    expect(screen.getByText('SinGuataTracker')).toBeInTheDocument();
    expect(
      await screen.findByText('Carrera de Resistencia')
    ).toBeInTheDocument();
  });

  test('muestra la página 404 para una ruta desconocida', () => {
    render(
      <MockedProvider mocks={[]} addTypename={false}>
        <MemoryRouter initialEntries={['/ruta-inexistente']}>
          <App />
        </MemoryRouter>
      </MockedProvider>
    );

    expect(
      screen.getByRole('heading', { name: /página no encontrada/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ir al inicio/i })).toHaveAttribute(
      'href',
      '/'
    );
  });
});
