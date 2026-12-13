import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { MockedProvider } from '@apollo/client/testing';
import WorkoutDetailPage from './WorkoutDetailPage';
import { GET_WORKOUT_DETAILS } from '../apollo/queries';

const successMock = [
  {
    request: {
      query: GET_WORKOUT_DETAILS,
      variables: { id: '1' },
    },
    result: {
      data: {
        workoutDetails: {
          id: '1',
          title: 'Carrera de Resistencia',
          category: 'Cardio',
          duration: 45,
          caloriesBurned: 480,
          coachNote: 'Mantén un ritmo constante.',
          exercises: [
            { id: 'e1', name: 'Trote de calentamiento', sets: 1, reps: '10 min' },
            { id: 'e2', name: 'Carrera continua', sets: 1, reps: '25 min' },
          ],
        },
      },
    },
  },
];

const errorMock = [
  {
    request: {
      query: GET_WORKOUT_DETAILS,
      variables: { id: '999' },
    },
    error: new Error('No se encontraron detalles para el entrenamiento con ID "999".'),
  },
];

function renderWithRoute(mocks, initialEntry) {
  return render(
    <MockedProvider mocks={mocks} addTypename={false}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/entrenamiento/:id" element={<WorkoutDetailPage />} />
          <Route path="/" element={<div>Listado principal</div>} />
        </Routes>
      </MemoryRouter>
    </MockedProvider>
  );
}

describe('WorkoutDetailPage', () => {
  test('muestra el estado de carga y luego los detalles del entrenamiento desde GraphQL', async () => {
    renderWithRoute(successMock, '/entrenamiento/1');

    expect(
      screen.getByText(/cargando detalles del entrenamiento/i)
    ).toBeInTheDocument();

    expect(
      await screen.findByRole('heading', { name: 'Carrera de Resistencia' })
    ).toBeInTheDocument();
    expect(screen.getByTestId('detail-calories')).toHaveTextContent('480 kcal');
    expect(screen.getByTestId('detail-duration')).toHaveTextContent('45 min');
    expect(screen.getByText('Trote de calentamiento')).toBeInTheDocument();
    expect(screen.getByText('Carrera continua')).toBeInTheDocument();
  });

  test('permite marcar el entrenamiento como completado en la vista de detalle', async () => {
    const user = userEvent.setup();
    renderWithRoute(successMock, '/entrenamiento/1');

    const completeBtn = await screen.findByRole('button', {
      name: /marcar como completado/i,
    });
    expect(completeBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(completeBtn);
    expect(
      screen.getByRole('button', { name: /entrenamiento completado/i })
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('muestra un mensaje de error amigable cuando falla la consulta GraphQL', async () => {
    renderWithRoute(errorMock, '/entrenamiento/999');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/no se encontraron detalles/i);
    expect(
      screen.getByRole('link', { name: /volver al listado/i })
    ).toHaveAttribute('href', '/');
  });
});
