import React from 'react';

export const CATEGORIES = ['Todas', 'Cardio', 'Fuerza', 'HIIT', 'Movilidad'];

function CategoryFilter({ selectedCategory, onSelectCategory }) {
  return (
    <div
      className="category-filter"
      role="group"
      aria-label="Filtrar entrenamientos por categoría"
      data-testid="category-filter"
    >
      {CATEGORIES.map((category) => {
        const isActive = selectedCategory === category;
        return (
          <button
            key={category}
            type="button"
            className={`filter-btn${isActive ? ' active' : ''}`}
            aria-pressed={isActive}
            data-testid={`filter-${category.toLowerCase()}`}
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}

export default CategoryFilter;
