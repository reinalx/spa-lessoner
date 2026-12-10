## Purpose

El marco común de las pantallas privadas de la SPA: menú lateral, cabecera y zona de contenido, y cómo se comportan al navegar entre secciones y al desplazar.

## ADDED Requirements

### Requirement: Secciones todavía no disponibles
Las secciones de la navegación que aún no están hechas («Métricas» y «Etiquetas») SHALL mostrar su título y, debajo,
«Todavía no está disponible» y una frase de lo que habrá: en «Métricas», «Aquí verás qué tipo de error repites más y
cómo evolucionan tus errores con el tiempo.»; en «Etiquetas», «Aquí podrás crear, renombrar y eliminar tus
etiquetas.». El texto SHALL ir alineado a la izquierda, sin tarjeta ni icono, y MUST NOT mencionar historias, el MVP ni
otros términos del desarrollo.

#### Scenario: Métricas
- **WHEN** se abre «Métricas»
- **THEN** se ven «Métricas», «Todavía no está disponible» y «Aquí verás qué tipo de error repites más y cómo
  evolucionan tus errores con el tiempo.», sin icono ni la palabra «MVP»
