import React from 'react';
import { Link } from 'react-router-dom';

function WorkoutCard({ workout, onToggleComplete }) {
  const { id, title, duration, category, level, completed } = workout;

  return (
    <article
      className={`workout-card${completed ? ' completed' : ''}`}
      data-testid={`workout-card-${id}`}
    >
      <div className="card-header">
        <span className="category-tag" data-testid={`workout-category-${id}`}>
          {category}
        </span>
        <span className="level-tag">{level}</span>
      </div>

      <h3 className="workout-title">{title}</h3>
      <p className="workout-meta" data-testid={`workout-duration-${id}`}>
        Duración: <strong>{duration} min</strong>
      </p>

      <div className="card-actions">
        <Link
          to={`/entrenamiento/${id}`}
          className="btn btn-primary"
          data-testid={`workout-detail-link-${id}`}
        >
          Ver detalle
        </Link>
        <button
          type="button"
          className={`btn ${completed ? 'btn-success' : 'btn-secondary'}`}
          onClick={() => onToggleComplete(id)}
          aria-pressed={completed}
          data-testid={`workout-toggle-${id}`}
        >
          {completed ? 'Completado' : 'Seguir plan'}
        </button>
      </div>
    </article>
  );
}

export default WorkoutCard;
