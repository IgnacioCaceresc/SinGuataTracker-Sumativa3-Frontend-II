import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header';
import WorkoutListPage from './pages/WorkoutListPage';
import WorkoutDetailPage from './pages/WorkoutDetailPage';
import './App.css';

function NotFoundPage() {
  return (
    <section className="status-box" data-testid="not-found-page">
      <h1>Página no encontrada</h1>
      <p>La ruta que intentas visitar no existe en SinGuataTracker.</p>
      <Link to="/" className="btn btn-primary">
        Ir al inicio
      </Link>
    </section>
  );
}

function App() {
  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<WorkoutListPage />} />
          <Route path="/entrenamiento/:id" element={<WorkoutDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="app-footer">
        SinGuataTracker · Por Un Verano Sin Polera
      </footer>
    </div>
  );
}

export default App;
