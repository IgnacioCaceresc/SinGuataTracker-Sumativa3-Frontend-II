# SinGuataTracker

Aplicación web de seguimiento de entrenamientos desarrollada en **React** que permite explorar rutinas, filtrar por categoría, registrar planes personalizados con sus propios ejercicios y consultar el detalle completo de cada sesión.

**Demo en vivo:** https://ignaciocaceresc.github.io/SinGuataTracker-Sumativa3-Frontend-II/

---

## Características

- **Catálogo de entrenamientos (REST):** Listado con título, duración, categoría y nivel de dificultad, más contador global de progreso.
- **Filtro por categoría:** Filtrado instantáneo por `Todas`, `Cardio`, `Fuerza`, `HIIT` y `Movilidad`.
- **Creador de rutinas personalizadas:** Formulario con validación y constructor dinámico de ejercicios (nombre, series, repeticiones/tiempo y nota del entrenador).
- **Seguimiento de avance:** Marcado interactivo de planes completados con actualización inmediata de estado.
- **Vista de detalle (GraphQL):** Ruta individual `/entrenamiento/:id` con calorías estimadas, nota del entrenador, listado de ejercicios y manejo de estados de carga y error.
- **Backend simulado en el navegador (MSW):** Intercepta tanto peticiones REST como consultas GraphQL sin necesidad de levantar un servidor externo.

---

## Stack tecnológico

| Área | Tecnologías |
| :--- | :--- |
| **UI & Enrutamiento** | React 18, React Router DOM v6, CSS moderno responsivo |
| **Datos & APIs** | Fetch API (REST), Apollo Client + GraphQL, Mock Service Worker (MSW v2) |
| **Calidad & Pruebas** | ESLint, Jest, React Testing Library, Cypress (E2E) |
| **Despliegue** | GitHub Actions -> GitHub Pages |

---

## Estructura del proyecto

```text
├── .github/workflows/
│   └── deploy.yml                # Build y despliegue automático a GitHub Pages
├── cypress/
│   └── e2e/
│       └── fitness.cy.js         # Pruebas End-to-End de flujos principales
├── public/
│   ├── index.html
│   ├── logo.png
│   └── mockServiceWorker.js      # Service Worker de MSW
├── src/
│   ├── apollo/
│   │   ├── client.js             # Cliente Apollo apuntando a /graphql
│   │   └── queries.js            # Consulta GetWorkoutDetails
│   ├── components/
│   │   ├── CategoryFilter.jsx
│   │   ├── Header.jsx
│   │   ├── WorkoutCard.jsx
│   │   └── WorkoutForm.jsx
│   ├── mocks/
│   │   ├── browser.js
│   │   └── handlers.js           # Endpoints REST y resolver GraphQL
│   ├── pages/
│   │   ├── WorkoutDetailPage.jsx
│   │   └── WorkoutListPage.jsx
│   ├── App.js
│   └── index.js
├── .eslintrc.json
├── cypress.config.js
└── package.json
```

---

## Instalación y uso local

### Requisitos previos
- Node.js 18 o superior
- npm

### Pasos
```bash
git clone https://github.com/IgnacioCaceresc/SinGuataTracker-Sumativa3-Frontend-II.git
cd SinGuataTracker-Sumativa3-Frontend-II
npm install --legacy-peer-deps
npm start
```

La aplicación quedará disponible en `http://localhost:3000`.

---

## Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm start` | Inicia el servidor de desarrollo con MSW habilitado. |
| `npm run build` | Genera la compilación optimizada de producción en `build/`. |
| `npm run lint` | Ejecuta ESLint sobre `src/`. |
| `npm run test:coverage` | Ejecuta todas las pruebas unitarias/integración con reporte de cobertura. |
| `npx cypress run --browser edge --headed` | Ejecuta las pruebas E2E en navegador (requiere `npm start` activo). |
| `npx cypress open` | Abre el runner interactivo de Cypress. |

---

## API simulada (MSW)

### Endpoints REST
- `GET /api/workouts` — Retorna el listado de entrenamientos disponibles.
- `POST /api/workouts` — Registra un nuevo entrenamiento junto a sus ejercicios personalizados.
- `PATCH /api/workouts/:id/toggle` — Alterna el estado completado de un entrenamiento.

### Consulta GraphQL (`/graphql`)
- `GetWorkoutDetails(id: ID!)` — Retorna título, categoría, duración, calorías estimadas, nota del entrenador y listado de ejercicios (series y repeticiones).

---

## Pruebas y despliegue

- **Pruebas unitarias e integración (Jest + RTL):** 7 suites / 23 tests cubriendo renderizado, filtros, validaciones del formulario, manejo de errores REST/GraphQL y navegación, con cobertura superior al 90% en sentencias, ramas, funciones y líneas.
- **Pruebas E2E (Cypress):** 5 escenarios que validan carga inicial, listado y filtrado REST, detalle GraphQL, creación de rutina con ejercicios propios y manejo de rutas inexistentes.
- **CI/CD:** Cada push a `main` dispara el workflow de GitHub Actions que compila el proyecto y actualiza la rama `gh-pages`.
