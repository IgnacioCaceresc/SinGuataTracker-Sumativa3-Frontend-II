import React, { useState } from 'react';

const FORM_CATEGORIES = ['Cardio', 'Fuerza', 'HIIT', 'Movilidad'];
const FORM_LEVELS = ['Principiante', 'Intermedio', 'Avanzado'];

const createEmptyExercise = () => ({
  name: '',
  sets: '3',
  reps: '12 reps',
});

function WorkoutForm({ onCreateWorkout }) {
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('35');
  const [category, setCategory] = useState('Cardio');
  const [level, setLevel] = useState('Intermedio');
  const [coachNote, setCoachNote] = useState('');
  const [exercises, setExercises] = useState([createEmptyExercise()]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleExerciseChange = (index, field, value) => {
    setExercises((prev) =>
      prev.map((ex, i) => (i === index ? { ...ex, [field]: value } : ex))
    );
  };

  const handleAddExercise = () => {
    setExercises((prev) => [...prev, createEmptyExercise()]);
  };

  const handleRemoveExercise = (index) => {
    setExercises((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedTitle = title.trim();
    const parsedDuration = Number(duration);

    if (!trimmedTitle) {
      setErrorMessage('Ingresa un título para el entrenamiento.');
      return;
    }

    if (Number.isNaN(parsedDuration) || parsedDuration <= 0) {
      setErrorMessage('La duración debe ser un número mayor a 0.');
      return;
    }

    const validExercises = exercises
      .map((ex) => ({
        name: ex.name.trim(),
        sets: Number(ex.sets),
        reps: ex.reps.trim(),
      }))
      .filter((ex) => ex.name && !Number.isNaN(ex.sets) && ex.sets > 0 && ex.reps);

    if (validExercises.length === 0) {
      setErrorMessage(
        'Agrega al menos un ejercicio con nombre, series y repeticiones.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await onCreateWorkout({
        title: trimmedTitle,
        duration: parsedDuration,
        category,
        level,
        coachNote: coachNote.trim(),
        exercises: validExercises,
      });
      setTitle('');
      setDuration('35');
      setCategory('Cardio');
      setLevel('Intermedio');
      setCoachNote('');
      setExercises([createEmptyExercise()]);
      setSuccessMessage('Entrenamiento registrado correctamente.');
    } catch (error) {
      setErrorMessage(
        error?.message || 'No se pudo registrar el entrenamiento.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="form-panel" aria-labelledby="new-workout-heading">
      <h2 id="new-workout-heading">Registrar nuevo entrenamiento</h2>

      {errorMessage && (
        <div
          className="alert alert-error"
          role="alert"
          data-testid="form-error"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          className="alert alert-success"
          role="status"
          data-testid="form-success"
        >
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate data-testid="workout-form">
        <div className="form-group">
          <label htmlFor="workout-title">Título del entrenamiento</label>
          <input
            id="workout-title"
            name="title"
            type="text"
            placeholder="Ej: Rutina Core Express"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            data-testid="input-title"
          />
        </div>

        <div className="form-group">
          <label htmlFor="workout-duration">Duración (minutos)</label>
          <input
            id="workout-duration"
            name="duration"
            type="number"
            min="1"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            data-testid="input-duration"
          />
        </div>

        <div className="form-group">
          <label htmlFor="workout-category">Categoría</label>
          <select
            id="workout-category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            data-testid="select-category"
          >
            {FORM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="workout-level">Nivel</label>
          <select
            id="workout-level"
            name="level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            data-testid="select-level"
          >
            {FORM_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="workout-note">Nota del entrenador (opcional)</label>
          <input
            id="workout-note"
            name="coachNote"
            type="text"
            placeholder="Ej: Mantén la técnica controlada"
            value={coachNote}
            onChange={(e) => setCoachNote(e.target.value)}
            data-testid="input-coach-note"
          />
        </div>

        <fieldset className="exercise-builder">
          <legend>Ejercicios del plan</legend>

          {exercises.map((exercise, index) => (
            <div
              key={index}
              className="exercise-row"
              data-testid={`exercise-row-${index}`}
            >
              <div className="form-group">
                <label htmlFor={`exercise-name-${index}`}>
                  Ejercicio {index + 1}
                </label>
                <input
                  id={`exercise-name-${index}`}
                  type="text"
                  placeholder="Ej: Sentadillas"
                  value={exercise.name}
                  onChange={(e) =>
                    handleExerciseChange(index, 'name', e.target.value)
                  }
                  data-testid={`input-exercise-name-${index}`}
                />
              </div>

              <div className="exercise-row-inline">
                <div className="form-group">
                  <label htmlFor={`exercise-sets-${index}`}>Series</label>
                  <input
                    id={`exercise-sets-${index}`}
                    type="number"
                    min="1"
                    value={exercise.sets}
                    onChange={(e) =>
                      handleExerciseChange(index, 'sets', e.target.value)
                    }
                    data-testid={`input-exercise-sets-${index}`}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor={`exercise-reps-${index}`}>Repeticiones</label>
                  <input
                    id={`exercise-reps-${index}`}
                    type="text"
                    placeholder="Ej: 12 reps"
                    value={exercise.reps}
                    onChange={(e) =>
                      handleExerciseChange(index, 'reps', e.target.value)
                    }
                    data-testid={`input-exercise-reps-${index}`}
                  />
                </div>
              </div>

              {exercises.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger-ghost"
                  onClick={() => handleRemoveExercise(index)}
                  data-testid={`remove-exercise-${index}`}
                >
                  Quitar ejercicio
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            className="btn btn-secondary btn-full"
            onClick={handleAddExercise}
            data-testid="add-exercise-btn"
          >
            + Agregar otro ejercicio
          </button>
        </fieldset>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={submitting}
          data-testid="submit-workout-btn"
        >
          {submitting ? 'Guardando...' : 'Agregar entrenamiento'}
        </button>
      </form>
    </section>
  );
}

export default WorkoutForm;
