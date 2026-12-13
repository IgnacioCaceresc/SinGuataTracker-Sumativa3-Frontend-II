import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WorkoutForm from './WorkoutForm';

describe('WorkoutForm', () => {
  test('muestra un mensaje de error si el título está vacío', async () => {
    const user = userEvent.setup();
    const handleCreate = jest.fn();

    render(<WorkoutForm onCreateWorkout={handleCreate} />);

    await user.click(
      screen.getByRole('button', { name: /agregar entrenamiento/i })
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      /ingresa un título para el entrenamiento/i
    );
    expect(handleCreate).not.toHaveBeenCalled();
  });

  test('muestra un mensaje de error si la duración no es válida', async () => {
    const user = userEvent.setup();
    const handleCreate = jest.fn();

    render(<WorkoutForm onCreateWorkout={handleCreate} />);

    await user.type(
      screen.getByLabelText(/título del entrenamiento/i),
      'Rutina Express'
    );
    const durationInput = screen.getByLabelText(/duración/i);
    await user.clear(durationInput);
    await user.type(durationInput, '0');

    await user.click(
      screen.getByRole('button', { name: /agregar entrenamiento/i })
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      /la duración debe ser un número mayor a 0/i
    );
    expect(handleCreate).not.toHaveBeenCalled();
  });

  test('muestra un error si no se ingresa ningún ejercicio', async () => {
    const user = userEvent.setup();
    const handleCreate = jest.fn();

    render(<WorkoutForm onCreateWorkout={handleCreate} />);

    await user.type(
      screen.getByLabelText(/título del entrenamiento/i),
      'Plan Sin Ejercicios'
    );
    await user.click(
      screen.getByRole('button', { name: /agregar entrenamiento/i })
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      /agrega al menos un ejercicio/i
    );
    expect(handleCreate).not.toHaveBeenCalled();
  });

  test('permite agregar/quitar ejercicios y envía los datos correctamente', async () => {
    const user = userEvent.setup();
    const handleCreate = jest.fn().mockResolvedValueOnce({});

    render(<WorkoutForm onCreateWorkout={handleCreate} />);

    await user.type(
      screen.getByLabelText(/título del entrenamiento/i),
      'Sprint en Colina'
    );
    const durationInput = screen.getByLabelText(/duración/i);
    await user.clear(durationInput);
    await user.type(durationInput, '40');
    await user.selectOptions(screen.getByLabelText(/^categoría$/i), 'HIIT');
    await user.selectOptions(screen.getByLabelText(/nivel/i), 'Avanzado');
    await user.type(
      screen.getByLabelText(/nota del entrenador/i),
      'Descansa 30 seg entre series'
    );

    await user.type(screen.getByTestId('input-exercise-name-0'), 'Sprints');
    const setsInput = screen.getByTestId('input-exercise-sets-0');
    await user.clear(setsInput);
    await user.type(setsInput, '5');
    const repsInput = screen.getByTestId('input-exercise-reps-0');
    await user.clear(repsInput);
    await user.type(repsInput, '30 seg');

    // Se agrega una segunda fila y se elimina para probar el botón quitar
    await user.click(screen.getByTestId('add-exercise-btn'));
    expect(screen.getByTestId('exercise-row-1')).toBeInTheDocument();
    await user.click(screen.getByTestId('remove-exercise-1'));
    expect(screen.queryByTestId('exercise-row-1')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /agregar entrenamiento/i })
    );

    await waitFor(() => {
      expect(handleCreate).toHaveBeenCalledWith({
        title: 'Sprint en Colina',
        duration: 40,
        category: 'HIIT',
        level: 'Avanzado',
        coachNote: 'Descansa 30 seg entre series',
        exercises: [{ name: 'Sprints', sets: 5, reps: '30 seg' }],
      });
    });

    expect(screen.getByRole('status')).toHaveTextContent(
      /entrenamiento registrado correctamente/i
    );
    expect(screen.getByLabelText(/título del entrenamiento/i)).toHaveValue('');
  });

  test('muestra error cuando onCreateWorkout rechaza la promesa', async () => {
    const user = userEvent.setup();
    const handleCreate = jest
      .fn()
      .mockRejectedValueOnce(new Error('Error del servidor'));

    render(<WorkoutForm onCreateWorkout={handleCreate} />);

    await user.type(
      screen.getByLabelText(/título del entrenamiento/i),
      'Entrenamiento Fallido'
    );
    await user.type(screen.getByTestId('input-exercise-name-0'), 'Plancha');
    await user.click(
      screen.getByRole('button', { name: /agregar entrenamiento/i })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /error del servidor/i
    );
  });
});
