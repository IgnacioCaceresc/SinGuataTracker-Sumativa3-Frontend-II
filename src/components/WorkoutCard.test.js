import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import WorkoutCard from './WorkoutCard';

const sampleWorkout = {
  id: '1',
  title: 'Carrera de Resistencia',
  duration: 45,
  category: 'Cardio',
  level: 'Intermedio',
  completed: false,
};

describe('WorkoutCard', () => {
  test('renderiza la información del entrenamiento y el enlace de detalle', () => {
    render(
      <MemoryRouter>
        <WorkoutCard workout={sampleWorkout} onToggleComplete={jest.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText('Carrera de Resistencia')).toBeInTheDocument();
    expect(screen.getByText('Cardio')).toBeInTheDocument();
    expect(screen.getByText('Intermedio')).toBeInTheDocument();
    expect(screen.getByText(/45 min/i)).toBeInTheDocument();

    const detailLink = screen.getByRole('link', { name: /ver detalle/i });
    expect(detailLink).toHaveAttribute('href', '/entrenamiento/1');
  });

  test('permite alternar el estado de seguimiento del plan', async () => {
    const user = userEvent.setup();
    const handleToggle = jest.fn();

    render(
      <MemoryRouter>
        <WorkoutCard workout={sampleWorkout} onToggleComplete={handleToggle} />
      </MemoryRouter>
    );

    const toggleBtn = screen.getByRole('button', { name: /seguir plan/i });
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(toggleBtn);
    expect(handleToggle).toHaveBeenCalledWith('1');
  });

  test('muestra el estado completado cuando completed es true', () => {
    render(
      <MemoryRouter>
        <WorkoutCard
          workout={{ ...sampleWorkout, completed: true }}
          onToggleComplete={jest.fn()}
        />
      </MemoryRouter>
    );

    const completedBtn = screen.getByRole('button', { name: /completado/i });
    expect(completedBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
