import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CategoryFilter, { CATEGORIES } from './CategoryFilter';

describe('CategoryFilter', () => {
  test('renderiza todas las categorías y marca la categoría seleccionada', () => {
    render(
      <CategoryFilter
        selectedCategory="Cardio"
        onSelectCategory={jest.fn()}
      />
    );

    CATEGORIES.forEach((category) => {
      const btn = screen.getByRole('button', { name: category });
      expect(btn).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Cardio' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  test('invoca onSelectCategory al seleccionar una categoría', async () => {
    const user = userEvent.setup();
    const handleSelect = jest.fn();

    render(
      <CategoryFilter
        selectedCategory="Todas"
        onSelectCategory={handleSelect}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Fuerza' }));
    expect(handleSelect).toHaveBeenCalledTimes(1);
    expect(handleSelect).toHaveBeenCalledWith('Fuerza');
  });
});
