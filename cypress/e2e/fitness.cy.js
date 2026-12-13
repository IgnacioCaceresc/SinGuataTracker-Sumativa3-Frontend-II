/* eslint-disable no-undef */

describe('SinGuataTracker - Pruebas End-to-End (E2E)', () => {
  it('carga la aplicación correctamente y muestra el encabezado y título principal', () => {
    cy.visit('/');

    cy.get('[data-testid="brand-link"]').should('contain.text', 'SinGuataTracker');
    cy.get('[data-testid="nav-home"]').should('be.visible');
    cy.contains('h1', 'Seguimiento de Entrenamientos').should('be.visible');
    cy.get('[data-testid="category-filter"]').should('be.visible');
    cy.get('[data-testid="workout-form"]').should('be.visible');
  });

  it('lista los entrenamientos desde la API REST (MSW) y permite filtrar por categoría', () => {
    cy.visit('/');

    cy.get('[data-testid="workout-list"]').should('be.visible');
    cy.get('[data-testid="workout-card-1"]').within(() => {
      cy.contains('Carrera de Resistencia').should('be.visible');
      cy.contains('45 min').should('be.visible');
      cy.contains('Cardio').should('be.visible');
    });

    cy.get('[data-testid="filter-fuerza"]').click();
    cy.contains('Fuerza Tren Superior').should('be.visible');
    cy.contains('Carrera de Resistencia').should('not.exist');

    cy.get('[data-testid="filter-todas"]').click();
    cy.contains('Carrera de Resistencia').should('be.visible');
    cy.contains('Circuito HIIT Quema Grasa').should('be.visible');
  });

  it('navega al detalle de un entrenamiento y muestra ejercicios, repeticiones y calorías desde GraphQL', () => {
    cy.visit('/');

    cy.get('[data-testid="workout-detail-link-2"]').click();
    cy.url().should('include', '/entrenamiento/2');

    cy.get('[data-testid="detail-title"]').should(
      'contain.text',
      'Fuerza Tren Superior'
    );
    cy.get('[data-testid="detail-calories"]').should('contain.text', '390 kcal');
    cy.get('[data-testid="exercise-list"]')
      .should('be.visible')
      .within(() => {
        cy.contains('Flexiones de brazos').should('be.visible');
        cy.contains('4 series · 12 reps').should('be.visible');
      });

    cy.get('[data-testid="detail-complete-btn"]')
      .click()
      .should('contain.text', 'Entrenamiento completado');

    cy.get('[data-testid="back-to-list"]').click();
    cy.url().should('eq', `${Cypress.config().baseUrl}/`);
  });

  it('permite registrar un nuevo entrenamiento con sus ejercicios y verificarlos en el detalle', () => {
    cy.visit('/');

    cy.get('[data-testid="input-title"]').type('Core Funcional E2E');
    cy.get('[data-testid="input-duration"]').clear().type('35');
    cy.get('[data-testid="select-category"]').select('Fuerza');
    cy.get('[data-testid="select-level"]').select('Intermedio');
    cy.get('[data-testid="input-coach-note"]').type('Activa el abdomen en todo momento');
    cy.get('[data-testid="input-exercise-name-0"]').type('Plancha frontal');
    cy.get('[data-testid="input-exercise-sets-0"]').clear().type('4');
    cy.get('[data-testid="input-exercise-reps-0"]').clear().type('45 seg');

    cy.get('[data-testid="add-exercise-btn"]').click();
    cy.get('[data-testid="input-exercise-name-1"]').type('Crunch bicicleta');
    cy.get('[data-testid="input-exercise-sets-1"]').clear().type('3');
    cy.get('[data-testid="input-exercise-reps-1"]').clear().type('20 reps');

    cy.get('[data-testid="submit-workout-btn"]').click();

    cy.get('[data-testid="form-success"]').should(
      'contain.text',
      'Entrenamiento registrado correctamente.'
    );
    cy.contains('Core Funcional E2E').should('be.visible');

    cy.get('[data-testid="workout-toggle-1"]').click();
    cy.get('[data-testid="workout-toggle-1"]').should(
      'contain.text',
      'Completado'
    );
    cy.get('[data-testid="action-feedback"]').should(
      'contain.text',
      'Carrera de Resistencia'
    );

    // Revisa en la vista de detalle que GraphQL devuelva los ejercicios ingresados
    cy.contains('article', 'Core Funcional E2E')
      .find('a')
      .click();
    cy.get('[data-testid="exercise-list"]')
      .should('contain.text', 'Plancha frontal')
      .and('contain.text', '4 series · 45 seg')
      .and('contain.text', 'Crunch bicicleta')
      .and('contain.text', '3 series · 20 reps');
  });

  it('muestra un mensaje de error claro al acceder a un entrenamiento inexistente', () => {
    cy.visit('/entrenamiento/9999');

    cy.get('[data-testid="detail-error"]')
      .should('be.visible')
      .and('contain.text', 'No se encontraron detalles');

    cy.get('[data-testid="back-to-list"]').click();
    cy.contains('h1', 'Seguimiento de Entrenamientos').should('be.visible');
  });
});
