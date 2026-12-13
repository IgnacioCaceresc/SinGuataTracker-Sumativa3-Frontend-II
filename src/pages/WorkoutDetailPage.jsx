import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { GET_WORKOUT_DETAILS } from '../apollo/queries';

function WorkoutDetailPage() {
  const { id } = useParams();
  const [completed, setCompleted] = useState(false);

  const { loading, error, data } = useQuery(GET_WORKOUT_DETAILS, {
    variables: { id },
  });

  if (loading) {
    return (
      <div className="status-box" role="status" data-testid="detail-loading">
        Cargando detalles del entrenamiento...
      </div>
    );
  }

  if (error || !data?.workoutDetails) {
    return (
      <section className="detail-card" data-testid="detail-error-section">
        <div className="alert alert-error" role="alert" data-testid="detail-error">
          {error?.message ||
            'No se pudo cargar el detalle del entrenamiento solicitado.'}
        </div>
        <Link to="/" className="btn btn-secondary" data-testid="back-to-list">
          Volver al listado
        </Link>
      </section>
    );
  }

  const { title, category, duration, caloriesBurned, coachNote, exercises } =
    data.workoutDetails;

  return (
    <section className="detail-card" data-testid="workout-detail">
      <div className="detail-top">
        <div>
          <span className="category-tag" data-testid="detail-category">
            {category}
          </span>
          <h1 data-testid="detail-title">{title}</h1>
        </div>
        <Link to="/" className="btn btn-secondary" data-testid="back-to-list">
          Volver al listado
        </Link>
      </div>

      <div className="detail-metrics">
        <div className="metric-box">
          <span className="metric-label">Duración</span>
          <span className="metric-value" data-testid="detail-duration">
            {duration} min
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Calorías estimadas</span>
          <span className="metric-value" data-testid="detail-calories">
            {caloriesBurned} kcal
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Ejercicios</span>
          <span className="metric-value">{exercises.length}</span>
        </div>
      </div>

      <p className="coach-note" data-testid="detail-coach-note">
        <strong>Nota del entrenador:</strong> {coachNote}
      </p>

      <h2>Ejercicios del plan</h2>
      <ul className="exercise-list" data-testid="exercise-list">
        {exercises.map((exercise) => (
          <li
            key={exercise.id}
            className="exercise-item"
            data-testid={`exercise-item-${exercise.id}`}
          >
            <span className="exercise-name">{exercise.name}</span>
            <span className="exercise-reps">
              {exercise.sets} series · {exercise.reps}
            </span>
          </li>
        ))}
      </ul>

      <div className="detail-actions">
        <button
          type="button"
          className={`btn ${completed ? 'btn-success' : 'btn-primary'}`}
          onClick={() => setCompleted((prev) => !prev)}
          aria-pressed={completed}
          data-testid="detail-complete-btn"
        >
          {completed ? 'Entrenamiento completado' : 'Marcar como completado'}
        </button>
      </div>
    </section>
  );
}

export default WorkoutDetailPage;
