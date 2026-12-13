import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import WorkoutListPage from './WorkoutListPage';

const mockWorkouts = [
  {
    id: '1',
    title: 'Carrera de Resistencia',
    duration: 45,
    category: 'Cardio',
    level: 'Intermedio',
    completed: false,
  },
  {
    id: '2',
    title: 'Fuerza Tren Superior',
    duration: 50,
    category: 'Fuerza',
    level: 'Avanzado',
    completed: false,
  },
];

describe('WorkoutListPage', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('carga y muestra la lista de entrenamientos desde la API REST', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockWorkouts,
    });

    render(
      <MemoryRouter>
        <WorkoutListPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/cargando entrenamientos/i)).toBeInTheDocument();

    expect(
      await screen.findByText('Carrera de Resistencia')
    ).toBeInTheDocument();
    expect(screen.getByText('Fuerza Tren Superior')).toBeInTheDocument();
    expect(screen.getByTestId('completed-counter')).toHaveTextContent(
      'Completados: 0 / 2'
    );
  });

  test('permite filtrar entrenamientos por categoría y muestra mensaje vacío si no hay resultados', async () => {
    const user = userEvent.setup();
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockWorkouts,
    });

    render(
      <MemoryRouter>
        <WorkoutListPage />
      </MemoryRouter>
    );

    await screen.findByText('Carrera de Resistencia');

    await user.click(screen.getByRole('button', { name: 'Cardio' }));
    expect(screen.getByText('Carrera de Resistencia')).toBeInTheDocument();
    expect(screen.queryByText('Fuerza Tren Superior')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Movilidad' }));
    expect(
      screen.getByText(/no hay entrenamientos registrados/i)
    ).toBeInTheDocument();
  });

  test('registra un nuevo entrenamiento y lo agrega al listado', async () => {
    const user = userEvent.setup();
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockWorkouts,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: '3',
          title: 'Yoga Restaurativo',
          duration: 30,
          category: 'Movilidad',
          level: 'Principiante',
          completed: false,
        }),
      });

    render(
      <MemoryRouter>
        <WorkoutListPage />
      </MemoryRouter>
    );

    await screen.findByText('Carrera de Resistencia');

    await user.type(
      screen.getByLabelText(/título del entrenamiento/i),
      'Yoga Restaurativo'
    );
    const durationInput = screen.getByLabelText(/duración/i);
    await user.clear(durationInput);
    await user.type(durationInput, '30');
    await user.selectOptions(screen.getByLabelText(/^categoría$/i), 'Movilidad');
    await user.selectOptions(screen.getByLabelText(/nivel/i), 'Principiante');
    await user.type(
      screen.getByTestId('input-exercise-name-0'),
      'Respiración diafragmática'
    );

    await user.click(
      screen.getByRole('button', { name: /agregar entrenamiento/i })
    );

    expect(await screen.findByText('Yoga Restaurativo')).toBeInTheDocument();
    expect(screen.getByTestId('completed-counter')).toHaveTextContent(
      'Completados: 0 / 3'
    );
  });

  test('muestra un error en el formulario cuando falla la creación en el servidor', async () => {
    const user = userEvent.setup();
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockWorkouts,
      })
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          message: 'No se pudo guardar el entrenamiento en el servidor.',
        }),
      });

    render(
      <MemoryRouter>
        <WorkoutListPage />
      </MemoryRouter>
    );

    await screen.findByText('Carrera de Resistencia');

    await user.type(
      screen.getByLabelText(/título del entrenamiento/i),
      'Rutina Error'
    );
    await user.type(
      screen.getByTestId('input-exercise-name-0'),
      'Flexiones'
    );
    await user.click(
      screen.getByRole('button', { name: /agregar entrenamiento/i })
    );

    expect(await screen.findByTestId('form-error')).toHaveTextContent(
      /no se pudo guardar el entrenamiento en el servidor/i
    );
  });

  test('permite marcar y desmarcar un entrenamiento como completado', async () => {
    const user = userEvent.setup();
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockWorkouts,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ...mockWorkouts[0], completed: true }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ...mockWorkouts[0], completed: false }),
      });

    render(
      <MemoryRouter>
        <WorkoutListPage />
      </MemoryRouter>
    );

    await screen.findByText('Carrera de Resistencia');

    await user.click(screen.getByTestId('workout-toggle-1'));

    await waitFor(() => {
      expect(screen.getByTestId('completed-counter')).toHaveTextContent(
        'Completados: 1 / 2'
      );
    });
    expect(screen.getByTestId('action-feedback')).toHaveTextContent(
      /marcaste "Carrera de Resistencia" como completado/i
    );

    await user.click(screen.getByTestId('workout-toggle-1'));

    await waitFor(() => {
      expect(screen.getByTestId('completed-counter')).toHaveTextContent(
        'Completados: 0 / 2'
      );
    });
    expect(screen.getByTestId('action-feedback')).toHaveTextContent(
      /volviste a activar "Carrera de Resistencia"/i
    );
  });

  test('muestra error si falla la actualización de estado del entrenamiento', async () => {
    const user = userEvent.setup();
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockWorkouts,
      })
      .mockResolvedValueOnce({
        ok: false,
      });

    render(
      <MemoryRouter>
        <WorkoutListPage />
      </MemoryRouter>
    );

    await screen.findByText('Carrera de Resistencia');
    await user.click(screen.getByTestId('workout-toggle-1'));

    expect(await screen.findByTestId('list-error')).toHaveTextContent(
      /no se pudo actualizar el estado del entrenamiento/i
    );
  });

  test('muestra mensaje de error si falla GET /api/workouts y permite reintentar', async () => {
    const user = userEvent.setup();
    global.fetch
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          message: 'Error al consultar el catálogo de entrenamientos.',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockWorkouts,
      });

    render(
      <MemoryRouter>
        <WorkoutListPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /error al consultar el catálogo de entrenamientos/i
    );

    await user.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(
      await screen.findByText('Carrera de Resistencia')
    ).toBeInTheDocument();
  });
});
