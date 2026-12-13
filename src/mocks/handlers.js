import { http, graphql, HttpResponse } from 'msw';

export const initialWorkouts = [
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
  {
    id: '3',
    title: 'Circuito HIIT Quema Grasa',
    duration: 30,
    category: 'HIIT',
    level: 'Avanzado',
    completed: false,
  },
  {
    id: '4',
    title: 'Movilidad y Estiramiento',
    duration: 25,
    category: 'Movilidad',
    level: 'Principiante',
    completed: false,
  },
];

export const initialWorkoutDetails = {
  '1': {
    id: '1',
    title: 'Carrera de Resistencia',
    category: 'Cardio',
    duration: 45,
    caloriesBurned: 480,
    coachNote: 'Mantén un ritmo constante y controla tu respiración nasal.',
    exercises: [
      { id: 'e1', name: 'Trote de calentamiento', sets: 1, reps: '10 min' },
      { id: 'e2', name: 'Carrera continua zona aeróbica', sets: 1, reps: '25 min' },
      { id: 'e3', name: 'Cambios de ritmo progresivos', sets: 4, reps: '2 min' },
    ],
  },
  '2': {
    id: '2',
    title: 'Fuerza Tren Superior',
    category: 'Fuerza',
    duration: 50,
    caloriesBurned: 390,
    coachNote: 'Prioriza la técnica controlada en cada fase excéntrica.',
    exercises: [
      { id: 'e4', name: 'Flexiones de brazos', sets: 4, reps: '12 reps' },
      { id: 'e5', name: 'Remo con mancuernas', sets: 4, reps: '10 reps' },
      { id: 'e6', name: 'Press militar de hombros', sets: 3, reps: '10 reps' },
      { id: 'e7', name: 'Plancha isométrica', sets: 3, reps: '45 seg' },
    ],
  },
  '3': {
    id: '3',
    title: 'Circuito HIIT Quema Grasa',
    category: 'HIIT',
    duration: 30,
    caloriesBurned: 520,
    coachNote: 'Trabaja al 85% de esfuerzo y respeta los descansos de 20 segundos.',
    exercises: [
      { id: 'e8', name: 'Burpees explosivos', sets: 4, reps: '15 reps' },
      { id: 'e9', name: 'Mountain climbers', sets: 4, reps: '30 seg' },
      { id: 'e10', name: 'Sentadillas con salto', sets: 4, reps: '15 reps' },
    ],
  },
  '4': {
    id: '4',
    title: 'Movilidad y Estiramiento',
    category: 'Movilidad',
    duration: 25,
    caloriesBurned: 160,
    coachNote: 'Realiza cada movimiento sin rebotes y exhala al profundizar.',
    exercises: [
      { id: 'e11', name: 'Rotación torácica en cuadrupedia', sets: 3, reps: '10 reps por lado' },
      { id: 'e12', name: 'Estiramiento de flexores de cadera', sets: 3, reps: '40 seg por lado' },
      { id: 'e13', name: 'Postura gato-vaca', sets: 3, reps: '12 reps' },
    ],
  },
};

let workoutsDb = [...initialWorkouts];
let detailsDb = { ...initialWorkoutDetails };

export const resetMockDb = () => {
  workoutsDb = initialWorkouts.map((item) => ({ ...item }));
  detailsDb = { ...initialWorkoutDetails };
};

export const handlers = [
  // Listado REST (category=error fuerza un 500 para probar manejo de errores)
  http.get('*/api/workouts', ({ request }) => {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');

    if (category === 'error') {
      return HttpResponse.json(
        { message: 'Error al consultar el catálogo de entrenamientos.' },
        { status: 500 }
      );
    }

    const filtered =
      category && category !== 'Todas'
        ? workoutsDb.filter((workout) => workout.category === category)
        : workoutsDb;

    return HttpResponse.json(filtered, { status: 200 });
  }),

  http.post('*/api/workouts', async ({ request }) => {
    const body = await request.json();
    const title = body?.title?.trim();
    const duration = Number(body?.duration);
    const category = body?.category?.trim();
    const level = body?.level?.trim() || 'Intermedio';

    if (!title || !category || Number.isNaN(duration) || duration <= 0) {
      return HttpResponse.json(
        { message: 'Completa todos los campos obligatorios con valores válidos.' },
        { status: 400 }
      );
    }

    if (title.toLowerCase().includes('error')) {
      return HttpResponse.json(
        { message: 'No se pudo guardar el entrenamiento en el servidor.' },
        { status: 500 }
      );
    }

    const newId = String(workoutsDb.length + 1);
    const newWorkout = {
      id: newId,
      title,
      duration,
      category,
      level,
      completed: false,
    };

    const incomingExercises = Array.isArray(body?.exercises)
      ? body.exercises
          .filter((ex) => ex?.name?.trim())
          .map((ex, index) => ({
            id: `e-${newId}-${index + 1}`,
            name: ex.name.trim(),
            sets: Number(ex.sets) > 0 ? Number(ex.sets) : 3,
            reps: ex.reps?.trim() || '12 reps',
          }))
      : [];

    const coachNote =
      body?.coachNote?.trim() ||
      'Plan personalizado creado desde tu panel de seguimiento.';

    workoutsDb = [newWorkout, ...workoutsDb];
    detailsDb[newId] = {
      id: newId,
      title,
      category,
      duration,
      caloriesBurned: duration * 9,
      coachNote,
      exercises:
        incomingExercises.length > 0
          ? incomingExercises
          : [
              {
                id: `e-${newId}-1`,
                name: `Rutina principal de ${category}`,
                sets: 3,
                reps: '12 reps',
              },
            ],
    };

    return HttpResponse.json(newWorkout, { status: 201 });
  }),

  http.patch('*/api/workouts/:id/toggle', ({ params }) => {
    const { id } = params;
    const found = workoutsDb.find((w) => w.id === id);

    if (!found) {
      return HttpResponse.json(
        { message: 'Entrenamiento no encontrado.' },
        { status: 404 }
      );
    }

    workoutsDb = workoutsDb.map((w) =>
      w.id === id ? { ...w, completed: !w.completed } : w
    );

    const updated = workoutsDb.find((w) => w.id === id);
    return HttpResponse.json(updated, { status: 200 });
  }),

  // Detalle GraphQL por id
  graphql.query('GetWorkoutDetails', ({ variables }) => {
    const { id } = variables || {};
    const detail = detailsDb[id];

    if (!detail || id === 'error') {
      return HttpResponse.json({
        errors: [
          {
            message: `No se encontraron detalles para el entrenamiento con ID "${id}".`,
          },
        ],
      });
    }

    return HttpResponse.json({
      data: {
        workoutDetails: detail,
      },
    });
  }),
];
