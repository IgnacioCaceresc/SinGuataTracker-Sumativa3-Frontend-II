import React, { useEffect, useState, useCallback } from 'react';
import CategoryFilter from '../components/CategoryFilter';
import WorkoutCard from '../components/WorkoutCard';
import WorkoutForm from '../components/WorkoutForm';

const API_BASE = `${process.env.PUBLIC_URL}/api/workouts`;

function WorkoutListPage() {
  const [workouts, setWorkouts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');

  const fetchWorkouts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_BASE);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || 'Error al cargar los entrenamientos.'
        );
      }
      const data = await response.json();
      setWorkouts(data);
    } catch (err) {
      setError(err.message || 'Error de conexión al cargar entrenamientos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkouts();
  }, [fetchWorkouts]);

  const handleCreateWorkout = async (payload) => {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        data.message || 'No se pudo registrar el entrenamiento.'
      );
    }

    setWorkouts((prev) => [data, ...prev]);
    setSelectedCategory('Todas');
  };

  const handleToggleComplete = async (id) => {
    setActionFeedback('');
    try {
      const response = await fetch(`${API_BASE}/${id}/toggle`, {
        method: 'PATCH',
      });
      if (!response.ok) {
        throw new Error('No se pudo actualizar el estado del entrenamiento.');
      }
      const updated = await response.json();
      setWorkouts((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      setActionFeedback(
        updated.completed
          ? `Marcaste "${updated.title}" como completado.`
          : `Volviste a activar "${updated.title}".`
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredWorkouts =
    selectedCategory === 'Todas'
      ? workouts
      : workouts.filter((workout) => workout.category === selectedCategory);

  const completedCount = workouts.filter((w) => w.completed).length;

  return (
    <div>
      <section className="hero-section">
        <div>
          <h1>Seguimiento de Entrenamientos</h1>
          <p className="hero-subtitle">
            Explora tus planes de ejercicio, filtra por categoría y registra tu
            progreso diario.
          </p>
        </div>
        <div className="stats-pill" data-testid="completed-counter">
          Completados: {completedCount} / {workouts.length}
        </div>
      </section>

      {actionFeedback && (
        <div
          className="alert alert-success"
          role="status"
          data-testid="action-feedback"
        >
          {actionFeedback}
        </div>
      )}

      <div className="layout-grid">
        <section aria-label="Listado de entrenamientos">
          <CategoryFilter
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          {loading && (
            <div className="status-box" role="status" data-testid="loading-list">
              Cargando entrenamientos...
            </div>
          )}

          {!loading && error && (
            <div
              className="alert alert-error"
              role="alert"
              data-testid="list-error"
            >
              <p>{error}</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={fetchWorkouts}
                data-testid="retry-button"
              >
                Reintentar
              </button>
            </div>
          )}

          {!loading && !error && filteredWorkouts.length === 0 && (
            <div className="status-box" data-testid="empty-list">
              No hay entrenamientos registrados en la categoría seleccionada.
            </div>
          )}

          {!loading && !error && filteredWorkouts.length > 0 && (
            <div className="workout-grid" data-testid="workout-list">
              {filteredWorkouts.map((workout) => (
                <WorkoutCard
                  key={workout.id}
                  workout={workout}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>
          )}
        </section>

        <aside>
          <WorkoutForm onCreateWorkout={handleCreateWorkout} />
        </aside>
      </div>
    </div>
  );
}

export default WorkoutListPage;
