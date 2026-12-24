# Práctica diaria: SQL avanzado y videos con IA

Sitio estático que corre en el navegador (sirve para Chromebook, sin instalar nada).

- `sql/`: 29 ejercicios de SQL avanzado sobre SQLite ([sql.js](https://sql.js.org/), incluido en `sql/vendor/`, licencia MIT). Comprueba la respuesta comparando tu resultado con el de una solución de referencia, da pistas, guarda tu código y tu avance en `localStorage`, y tiene un reloj de sesión de 30 minutos con racha de días.
- `videos/`: guía para practicar creación y evaluación de videos y música con IA: herramientas con opción gratis (revisadas en diciembre de 2026), retos cortos, casos para evaluar descripciones en español, rúbrica con registro (exporta CSV y Markdown) y guía de portafolio.

Los datos de los ejercicios de SQL son **inventados**: están inspirados en la vigilancia de la calidad del agua en Colombia (IRCA) y en domicilios en Medellín, pero no son datos reales. Se generan siempre iguales a partir de una semilla fija (`sql/datos.js`).

## Agregar un ejercicio

Edita `sql/ejercicios.js` y agrega un objeto con `id`, `nivel`, `base`, `titulo`, `enunciado`, `concepto`, `pistas`, `solucion` y `orden` (si el orden de las filas cuenta al comprobar).
