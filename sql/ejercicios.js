// Ejercicios de SQL avanzado. Cada uno trae enunciado, pistas, solución y
// si el orden de las filas cuenta al comprobar ("orden": true).
(function (global) {
  "use strict";
  const NIVELES = [
    { id: 1, nombre: "Calentamiento", descripcion: "SELECT, WHERE, ORDER BY y fechas en texto." },
    { id: 2, nombre: "Uniones (JOIN)", descripcion: "INNER JOIN, LEFT JOIN y encontrar lo que falta." },
    { id: 3, nombre: "Agrupar y clasificar", descripcion: "GROUP BY, HAVING, CASE y porcentajes." },
    { id: 4, nombre: "Subconsultas y CTE", descripcion: "WITH, subconsultas, EXISTS y NOT EXISTS." },
    { id: 5, nombre: "Funciones de ventana", descripcion: "ROW_NUMBER, RANK, LAG, sumas acumuladas, promedios móviles y NTILE." },
    { id: 6, nombre: "Retos tipo entrevista", descripcion: "CTE recursivos, rachas, pivotes y medianas." },
    { id: 7, nombre: "Entrevista: contact center", descripcion: "Indicadores de un contact center: tasa de error, FCR, AHT, CSAT y si un piloto de IA funcionó." }
  ];

  const E = [
    // ---------------- NIVEL 1 ----------------
    {
      id: "n1-01", nivel: 1, base: "agua", titulo: "Muestras con E. coli en 2026",
      enunciado: "Lista las muestras de 2026 que tuvieron E. coli mayor que 0. Muestra las columnas <code>id</code>, <code>acueducto_id</code>, <code>fecha</code> y <code>e_coli</code>, ordenadas por fecha y luego por id.",
      concepto: "En Colombia el agua apta para consumo debe tener 0 UFC/100 mL de E. coli. Las fechas están guardadas como texto 'AAAA-MM-DD', así que se pueden comparar como texto.",
      pistas: ["Filtra el año con <code>fecha &gt;= '2026-01-01'</code> o con <code>fecha LIKE '2026%'</code>.", "Combina dos condiciones con AND y usa <code>ORDER BY fecha, id</code>."],
      solucion: "SELECT id, acueducto_id, fecha, e_coli\nFROM muestras\nWHERE fecha >= '2026-01-01' AND e_coli > 0\nORDER BY fecha, id;",
      orden: true
    },
    {
      id: "n1-02", nivel: 1, base: "agua", titulo: "Acueductos veredales sin planta",
      enunciado: "¿Qué acueductos veredales no tienen planta de tratamiento y atienden a más de 300 usuarios? Muestra <code>nombre</code> y <code>usuarios</code>, de mayor a menor número de usuarios (si empatan, por nombre).",
      concepto: "En la tabla, <code>tiene_planta</code> vale 1 o 0. Es la forma más común de guardar un sí/no en SQLite.",
      pistas: ["Necesitas tres condiciones: tipo, tiene_planta y usuarios.", "<code>ORDER BY usuarios DESC, nombre</code>."],
      solucion: "SELECT nombre, usuarios\nFROM acueductos\nWHERE tipo = 'veredal' AND tiene_planta = 0 AND usuarios > 300\nORDER BY usuarios DESC, nombre;",
      orden: true
    },
    {
      id: "n1-03", nivel: 1, base: "domicilios", titulo: "Pedidos de noche",
      enunciado: "¿Cuántos pedidos <b>entregados</b> se hicieron entre las 19:00 y las 23:59? Devuelve un solo número.",
      concepto: "<code>fecha_hora</code> es texto 'AAAA-MM-DD HH:MM'. Con <code>strftime('%H', fecha_hora)</code> o <code>substr(fecha_hora, 12, 2)</code> sacas la hora como texto.",
      pistas: ["La hora como número: <code>CAST(strftime('%H', fecha_hora) AS INTEGER)</code>.", "Usa <code>COUNT(*)</code> con un WHERE que pida estado = 'entregado' y hora &gt;= 19."],
      solucion: "SELECT COUNT(*) AS pedidos_noche\nFROM pedidos\nWHERE estado = 'entregado'\n  AND CAST(strftime('%H', fecha_hora) AS INTEGER) >= 19;",
      orden: false
    },
    {
      id: "n1-04", nivel: 1, base: "domicilios", titulo: "Los 10 envíos más largos",
      enunciado: "Muestra los 10 pedidos entregados con mayor <code>distancia_km</code>: <code>id</code>, <code>distancia_km</code> y <code>minutos_entrega</code>. Si dos empatan en distancia, primero el de menor id.",
      concepto: "LIMIT corta el resultado después de ordenar. Sin un desempate claro, dos personas pueden obtener filas distintas con la misma consulta.",
      pistas: ["<code>ORDER BY distancia_km DESC, id</code>", "Termina con <code>LIMIT 10</code>."],
      solucion: "SELECT id, distancia_km, minutos_entrega\nFROM pedidos\nWHERE estado = 'entregado'\nORDER BY distancia_km DESC, id\nLIMIT 10;",
      orden: true
    },

    // ---------------- NIVEL 2 ----------------
    {
      id: "n2-01", nivel: 2, base: "agua", titulo: "Muestras inviables con su lugar",
      enunciado: "Para las muestras con IRCA mayor que 80 (riesgo inviable sanitariamente), muestra <code>fecha</code>, nombre del acueducto, nombre del municipio, nombre del departamento e <code>irca</code>. Ordena por fecha y luego por nombre del acueducto.",
      concepto: "Las uniones encadenadas siguen las llaves: muestras → acueductos → municipios → departamentos.",
      pistas: ["Usa alias cortos: <code>m</code>, <code>a</code>, <code>mu</code>, <code>d</code>.", "<code>JOIN acueductos a ON a.id = m.acueducto_id</code> y así con las otras dos tablas."],
      solucion: "SELECT m.fecha, a.nombre AS acueducto, mu.nombre AS municipio, d.nombre AS departamento, m.irca\nFROM muestras m\nJOIN acueductos a ON a.id = m.acueducto_id\nJOIN municipios mu ON mu.id = a.municipio_id\nJOIN departamentos d ON d.id = mu.departamento_id\nWHERE m.irca > 80\nORDER BY m.fecha, a.nombre;",
      orden: true
    },
    {
      id: "n2-02", nivel: 2, base: "agua", titulo: "Acueductos sin vigilancia",
      enunciado: "¿Qué acueductos no tienen <b>ninguna</b> muestra registrada? Muestra el nombre del acueducto y el de su municipio, ordenados por nombre del acueducto.",
      concepto: "LEFT JOIN conserva todas las filas de la izquierda; donde no hay pareja, las columnas de la derecha quedan en NULL. Así se encuentra 'lo que falta'.",
      pistas: ["<code>FROM acueductos a LEFT JOIN muestras m ON m.acueducto_id = a.id</code>", "Quédate con las filas donde <code>m.id IS NULL</code>."],
      solucion: "SELECT a.nombre AS acueducto, mu.nombre AS municipio\nFROM acueductos a\nJOIN municipios mu ON mu.id = a.municipio_id\nLEFT JOIN muestras m ON m.acueducto_id = a.id\nWHERE m.id IS NULL\nORDER BY a.nombre;",
      orden: true
    },
    {
      id: "n2-03", nivel: 2, base: "domicilios", titulo: "Repartidor sin pedidos",
      enunciado: "Hay repartidores registrados que nunca han tenido un pedido asignado. Muestra su <code>nombre</code> y <code>vehiculo</code>.",
      concepto: "Mismo patrón de LEFT JOIN ... IS NULL. También sirve <code>WHERE id NOT IN (SELECT repartidor_id ...)</code>, pero cuidado: NOT IN falla si la subconsulta trae NULL.",
      pistas: ["En <code>pedidos</code>, <code>repartidor_id</code> puede ser NULL. Por eso LEFT JOIN es más seguro que NOT IN.", "<code>LEFT JOIN pedidos p ON p.repartidor_id = r.id WHERE p.id IS NULL</code>"],
      solucion: "SELECT r.nombre, r.vehiculo\nFROM repartidores r\nLEFT JOIN pedidos p ON p.repartidor_id = r.id\nWHERE p.id IS NULL;",
      orden: false
    },
    {
      id: "n2-04", nivel: 2, base: "domicilios", titulo: "Pedidos que salen de la zona",
      enunciado: "Cuenta, por categoría de comercio, cuántos pedidos entregados fueron a una zona distinta a la zona donde está el comercio. Columnas: <code>categoria</code> y <code>pedidos</code>, de mayor a menor.",
      concepto: "Puedes comparar columnas de dos tablas unidas en el WHERE: <code>p.zona_destino_id &lt;&gt; c.zona_id</code>.",
      pistas: ["Une <code>pedidos</code> con <code>comercios</code>.", "Agrupa por <code>c.categoria</code> y cuenta."],
      solucion: "SELECT c.categoria, COUNT(*) AS pedidos\nFROM pedidos p\nJOIN comercios c ON c.id = p.comercio_id\nWHERE p.estado = 'entregado' AND p.zona_destino_id <> c.zona_id\nGROUP BY c.categoria\nORDER BY pedidos DESC;",
      orden: true
    },

    // ---------------- NIVEL 3 ----------------
    {
      id: "n3-01", nivel: 3, base: "agua", titulo: "IRCA promedio por departamento en 2026",
      enunciado: "Calcula el IRCA promedio de las muestras de 2026 en cada departamento, redondeado a 1 decimal. Columnas: <code>departamento</code> e <code>irca_promedio</code>, de mayor a menor.",
      concepto: "AVG ignora los NULL. ROUND(x, 1) redondea a un decimal.",
      pistas: ["Necesitas unir las cuatro tablas de agua.", "<code>ROUND(AVG(m.irca), 1)</code> y <code>GROUP BY d.nombre</code>."],
      solucion: "SELECT d.nombre AS departamento, ROUND(AVG(m.irca), 1) AS irca_promedio\nFROM muestras m\nJOIN acueductos a ON a.id = m.acueducto_id\nJOIN municipios mu ON mu.id = a.municipio_id\nJOIN departamentos d ON d.id = mu.departamento_id\nWHERE m.fecha >= '2026-01-01'\nGROUP BY d.nombre\nORDER BY irca_promedio DESC;",
      orden: true
    },
    {
      id: "n3-02", nivel: 3, base: "agua", titulo: "Niveles de riesgo del IRCA",
      enunciado: "Clasifica cada muestra según el nivel de riesgo del IRCA y cuenta cuántas hay en cada nivel. Usa estos nombres exactos: 'sin riesgo' (0 a 5), 'bajo' (más de 5 hasta 14), 'medio' (más de 14 hasta 35), 'alto' (más de 35 hasta 80) e 'inviable' (más de 80). Columnas: <code>nivel</code> y <code>muestras</code>.",
      concepto: "Los rangos siguen la Resolución 2115 de 2007. CASE evalúa las condiciones en orden y se queda con la primera que se cumple, así que basta con <code>irca &lt;= 5</code>, luego <code>irca &lt;= 14</code>, etc.",
      pistas: ["<code>CASE WHEN irca &lt;= 5 THEN 'sin riesgo' WHEN irca &lt;= 14 THEN 'bajo' ... ELSE 'inviable' END</code>", "Puedes agrupar por el alias: <code>GROUP BY nivel</code>."],
      solucion: "SELECT CASE\n         WHEN irca <= 5 THEN 'sin riesgo'\n         WHEN irca <= 14 THEN 'bajo'\n         WHEN irca <= 35 THEN 'medio'\n         WHEN irca <= 80 THEN 'alto'\n         ELSE 'inviable'\n       END AS nivel,\n       COUNT(*) AS muestras\nFROM muestras\nGROUP BY nivel;",
      orden: false
    },
    {
      id: "n3-03", nivel: 3, base: "agua", titulo: "Municipios con E. coli repetido",
      enunciado: "¿Qué municipios tuvieron al menos 3 muestras con E. coli mayor que 0 en 2026? Columnas: <code>municipio</code> y <code>muestras_con_ecoli</code>. Ordena de mayor a menor y, si empatan, por nombre.",
      concepto: "WHERE filtra filas antes de agrupar; HAVING filtra grupos después de agrupar.",
      pistas: ["El filtro de E. coli y de año va en WHERE.", "El 'al menos 3' va en <code>HAVING COUNT(*) &gt;= 3</code>."],
      solucion: "SELECT mu.nombre AS municipio, COUNT(*) AS muestras_con_ecoli\nFROM muestras m\nJOIN acueductos a ON a.id = m.acueducto_id\nJOIN municipios mu ON mu.id = a.municipio_id\nWHERE m.e_coli > 0 AND m.fecha >= '2026-01-01'\nGROUP BY mu.nombre\nHAVING COUNT(*) >= 3\nORDER BY muestras_con_ecoli DESC, municipio;",
      orden: true
    },
    {
      id: "n3-04", nivel: 3, base: "domicilios", titulo: "Ganancias de noviembre por repartidor",
      enunciado: "Para noviembre de 2026, muestra por repartidor: <code>nombre</code>, número de pedidos entregados (<code>pedidos</code>) y <code>ganancias</code> = suma de tarifa_envio + propina. Solo pedidos entregados. Ordena por ganancias de mayor a menor.",
      concepto: "Puedes sumar una expresión: <code>SUM(tarifa_envio + propina)</code>.",
      pistas: ["Filtra con <code>fecha_hora LIKE '2026-11%'</code>.", "Une con repartidores y agrupa por <code>r.id, r.nombre</code> (dos personas podrían llamarse igual)."],
      solucion: "SELECT r.nombre, COUNT(*) AS pedidos, SUM(p.tarifa_envio + p.propina) AS ganancias\nFROM pedidos p\nJOIN repartidores r ON r.id = p.repartidor_id\nWHERE p.estado = 'entregado' AND p.fecha_hora LIKE '2026-11%'\nGROUP BY r.id, r.nombre\nORDER BY ganancias DESC;",
      orden: true
    },
    {
      id: "n3-05", nivel: 3, base: "domicilios", titulo: "Cancelaciones por franja horaria",
      enunciado: "Agrupa los pedidos por franja: 'mañana' (hasta las 11 h), 'almuerzo' (12 a 14), 'tarde' (15 a 17) y 'noche' (18 a 23). Para cada franja muestra <code>franja</code>, <code>pedidos</code> (todos), <code>cancelados</code> y <code>porcentaje</code> de cancelados redondeado a 1 decimal.",
      concepto: "Truco muy usado en entrevistas: contar con condición usando <code>SUM(CASE WHEN ... THEN 1 ELSE 0 END)</code>. Ojo con la división entera: multiplica por 100.0.",
      pistas: ["Primero saca la hora con <code>CAST(strftime('%H', fecha_hora) AS INTEGER)</code>.", "<code>ROUND(100.0 * SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 1)</code>"],
      solucion: "SELECT CASE\n         WHEN h <= 11 THEN 'mañana'\n         WHEN h <= 14 THEN 'almuerzo'\n         WHEN h <= 17 THEN 'tarde'\n         ELSE 'noche'\n       END AS franja,\n       COUNT(*) AS pedidos,\n       SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) AS cancelados,\n       ROUND(100.0 * SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 1) AS porcentaje\nFROM (SELECT estado, CAST(strftime('%H', fecha_hora) AS INTEGER) AS h FROM pedidos)\nGROUP BY franja;",
      orden: false
    },

    // ---------------- NIVEL 4 ----------------
    {
      id: "n4-01", nivel: 4, base: "agua", titulo: "Acueductos peores que el promedio",
      enunciado: "Lista los acueductos cuyo IRCA promedio (de todas sus muestras) es mayor que el IRCA promedio de <b>todas</b> las muestras. Columnas: <code>acueducto</code> e <code>irca_promedio</code> redondeado a 1 decimal, de mayor a menor (desempate por nombre).",
      concepto: "Una subconsulta escalar devuelve un solo valor y se puede usar dentro de HAVING.",
      pistas: ["<code>HAVING AVG(m.irca) &gt; (SELECT AVG(irca) FROM muestras)</code>", "Compara con el promedio sin redondear; redondea solo al mostrar."],
      solucion: "SELECT a.nombre AS acueducto, ROUND(AVG(m.irca), 1) AS irca_promedio\nFROM acueductos a\nJOIN muestras m ON m.acueducto_id = a.id\nGROUP BY a.id, a.nombre\nHAVING AVG(m.irca) > (SELECT AVG(irca) FROM muestras)\nORDER BY AVG(m.irca) DESC, a.nombre;",
      orden: true
    },
    {
      id: "n4-02", nivel: 4, base: "agua", titulo: "Nunca apta en 2026",
      enunciado: "Con un CTE (<code>WITH</code>), calcula para cada acueducto cuántas muestras tuvo en 2026 y cuántas fueron aptas (IRCA ≤ 5). Luego lista los que tuvieron <b>al menos 4</b> muestras en 2026 y <b>ninguna</b> apta. Columnas: <code>acueducto</code> y <code>muestras_2026</code>, de mayor a menor número de muestras (desempate por nombre).",
      concepto: "Un CTE es una consulta con nombre que usas después como si fuera una tabla. Hace que las consultas largas se lean de arriba hacia abajo.",
      pistas: ["<code>WITH resumen AS (SELECT acueducto_id, COUNT(*) AS n, SUM(CASE WHEN irca &lt;= 5 THEN 1 ELSE 0 END) AS aptas FROM muestras WHERE ... GROUP BY acueducto_id)</code>", "Después: <code>SELECT ... FROM resumen JOIN acueductos ... WHERE n &gt;= 4 AND aptas = 0</code>."],
      solucion: "WITH resumen AS (\n  SELECT acueducto_id,\n         COUNT(*) AS n,\n         SUM(CASE WHEN irca <= 5 THEN 1 ELSE 0 END) AS aptas\n  FROM muestras\n  WHERE fecha >= '2026-01-01'\n  GROUP BY acueducto_id\n)\nSELECT a.nombre AS acueducto, r.n AS muestras_2026\nFROM resumen r\nJOIN acueductos a ON a.id = r.acueducto_id\nWHERE r.n >= 4 AND r.aptas = 0\nORDER BY r.n DESC, a.nombre;",
      orden: true
    },
    {
      id: "n4-03", nivel: 4, base: "domicilios", titulo: "Comercios por encima de su categoría",
      enunciado: "Usa dos CTE: el primero calcula el valor promedio de los pedidos entregados de cada comercio (ticket promedio); el segundo, el promedio de esos tickets por categoría. Lista los comercios cuyo ticket promedio supera el promedio de su categoría. Columnas: <code>comercio</code>, <code>categoria</code> y <code>ticket_promedio</code> redondeado a 0 decimales. Ordena por categoría y luego por ticket de mayor a menor.",
      concepto: "Los CTE se pueden encadenar: el segundo puede leer del primero. <code>WITH a AS (...), b AS (SELECT ... FROM a)</code>.",
      pistas: ["CTE 1: <code>tickets</code> con comercio_id, categoria y AVG(valor_pedido).", "CTE 2: <code>por_categoria</code> con AVG(ticket) agrupado por categoria. Luego únelos por categoria."],
      solucion: "WITH tickets AS (\n  SELECT c.id, c.nombre, c.categoria, AVG(p.valor_pedido) AS ticket\n  FROM pedidos p\n  JOIN comercios c ON c.id = p.comercio_id\n  WHERE p.estado = 'entregado'\n  GROUP BY c.id, c.nombre, c.categoria\n),\npor_categoria AS (\n  SELECT categoria, AVG(ticket) AS ticket_cat\n  FROM tickets\n  GROUP BY categoria\n)\nSELECT t.nombre AS comercio, t.categoria, ROUND(t.ticket, 0) AS ticket_promedio\nFROM tickets t\nJOIN por_categoria pc ON pc.categoria = t.categoria\nWHERE t.ticket > pc.ticket_cat\nORDER BY t.categoria, t.ticket DESC;",
      orden: true
    },
    {
      id: "n4-04", nivel: 4, base: "agua", titulo: "Veredales que nunca dieron 'sin riesgo'",
      enunciado: "Lista los acueductos veredales que <b>sí</b> tienen muestras, pero ninguna de ellas con IRCA ≤ 5. Columna: <code>acueducto</code>, ordenada por nombre.",
      concepto: "EXISTS pregunta '¿hay al menos una fila?'. NOT EXISTS pregunta '¿no hay ninguna?'. Son claras y no sufren el problema de NOT IN con NULL.",
      pistas: ["<code>WHERE EXISTS (SELECT 1 FROM muestras m WHERE m.acueducto_id = a.id)</code>", "y <code>AND NOT EXISTS (SELECT 1 FROM muestras m WHERE m.acueducto_id = a.id AND m.irca &lt;= 5)</code>."],
      solucion: "SELECT a.nombre AS acueducto\nFROM acueductos a\nWHERE a.tipo = 'veredal'\n  AND EXISTS (SELECT 1 FROM muestras m WHERE m.acueducto_id = a.id)\n  AND NOT EXISTS (SELECT 1 FROM muestras m WHERE m.acueducto_id = a.id AND m.irca <= 5)\nORDER BY a.nombre;",
      orden: true
    },

    // ---------------- NIVEL 5 ----------------
    {
      id: "n5-01", nivel: 5, base: "agua", titulo: "La última muestra de cada acueducto",
      enunciado: "Para cada acueducto con muestras, trae solo su muestra más reciente. Columnas: <code>acueducto_id</code>, <code>fecha</code> e <code>irca</code>, ordenadas por acueducto_id.",
      concepto: "Patrón clásico 'el último de cada grupo': numerar con <code>ROW_NUMBER() OVER (PARTITION BY grupo ORDER BY fecha DESC)</code> y quedarse con el 1.",
      pistas: ["En un CTE calcula <code>ROW_NUMBER() OVER (PARTITION BY acueducto_id ORDER BY fecha DESC) AS rn</code>.", "Afuera: <code>WHERE rn = 1</code>."],
      solucion: "WITH numeradas AS (\n  SELECT acueducto_id, fecha, irca,\n         ROW_NUMBER() OVER (PARTITION BY acueducto_id ORDER BY fecha DESC) AS rn\n  FROM muestras\n)\nSELECT acueducto_id, fecha, irca\nFROM numeradas\nWHERE rn = 1\nORDER BY acueducto_id;",
      orden: true
    },
    {
      id: "n5-02", nivel: 5, base: "agua", titulo: "Top 3 municipios por departamento",
      enunciado: "En cada departamento, encuentra los 3 municipios con mayor IRCA promedio (todas las muestras). Columnas: <code>departamento</code>, <code>municipio</code>, <code>irca_promedio</code> (1 decimal) y <code>puesto</code> (1, 2, 3). Ordena por departamento y puesto. Calcula el puesto con el promedio sin redondear.",
      concepto: "RANK y ROW_NUMBER numeran dentro de cada partición. RANK repite el número cuando hay empate; ROW_NUMBER no.",
      pistas: ["Primero un CTE con el promedio por municipio y su departamento.", "Luego <code>RANK() OVER (PARTITION BY departamento ORDER BY promedio DESC)</code> y filtra puesto &lt;= 3 en otra capa."],
      solucion: "WITH prom AS (\n  SELECT d.nombre AS departamento, mu.nombre AS municipio, AVG(m.irca) AS promedio\n  FROM muestras m\n  JOIN acueductos a ON a.id = m.acueducto_id\n  JOIN municipios mu ON mu.id = a.municipio_id\n  JOIN departamentos d ON d.id = mu.departamento_id\n  GROUP BY d.nombre, mu.nombre\n),\nranking AS (\n  SELECT departamento, municipio, promedio,\n         RANK() OVER (PARTITION BY departamento ORDER BY promedio DESC) AS puesto\n  FROM prom\n)\nSELECT departamento, municipio, ROUND(promedio, 1) AS irca_promedio, puesto\nFROM ranking\nWHERE puesto <= 3\nORDER BY departamento, puesto;",
      orden: true
    },
    {
      id: "n5-03", nivel: 5, base: "agua", titulo: "¿Mejoró o empeoró? (LAG)",
      enunciado: "Para el acueducto con id 59 (Ráquira), muestra cada muestra con su IRCA, el IRCA de la muestra anterior y el cambio. Columnas: <code>fecha</code>, <code>irca</code>, <code>irca_anterior</code> y <code>cambio</code> (irca − irca_anterior, 2 decimales). La primera fila tendrá NULL. Ordena por fecha.",
      concepto: "LAG(columna) trae el valor de la fila anterior según el ORDER BY de la ventana. LEAD trae el de la siguiente.",
      pistas: ["<code>LAG(irca) OVER (ORDER BY fecha) AS irca_anterior</code>", "Para el cambio repite la expresión: <code>ROUND(irca - LAG(irca) OVER (ORDER BY fecha), 2)</code>."],
      solucion: "SELECT fecha, irca,\n       LAG(irca) OVER (ORDER BY fecha) AS irca_anterior,\n       ROUND(irca - LAG(irca) OVER (ORDER BY fecha), 2) AS cambio\nFROM muestras\nWHERE acueducto_id = 59\nORDER BY fecha;",
      orden: true
    },
    {
      id: "n5-04", nivel: 5, base: "domicilios", titulo: "Ganancia acumulada en octubre",
      enunciado: "Para el repartidor con id 3, muestra lo que ganó cada día de octubre de 2026 (tarifa_envio + propina de pedidos entregados) y el acumulado del mes. Columnas: <code>dia</code> ('AAAA-MM-DD'), <code>ganancia_dia</code> y <code>acumulado</code>. Solo los días en que trabajó, ordenados por día.",
      concepto: "Suma acumulada: <code>SUM(x) OVER (ORDER BY dia)</code>. Se puede aplicar una función de ventana sobre un resultado ya agrupado.",
      pistas: ["El día es <code>date(fecha_hora)</code> o <code>substr(fecha_hora, 1, 10)</code>.", "Agrupa por día en un CTE y después aplica <code>SUM(ganancia_dia) OVER (ORDER BY dia)</code>."],
      solucion: "WITH diario AS (\n  SELECT date(fecha_hora) AS dia, SUM(tarifa_envio + propina) AS ganancia_dia\n  FROM pedidos\n  WHERE repartidor_id = 3 AND estado = 'entregado' AND fecha_hora LIKE '2026-10%'\n  GROUP BY dia\n)\nSELECT dia, ganancia_dia,\n       SUM(ganancia_dia) OVER (ORDER BY dia) AS acumulado\nFROM diario\nORDER BY dia;",
      orden: true
    },
    {
      id: "n5-05", nivel: 5, base: "domicilios", titulo: "Promedio móvil de 7 días",
      enunciado: "Para noviembre de 2026, cuenta los pedidos entregados por día y agrega el promedio móvil de los últimos 7 días (el día actual y los 6 anteriores <b>dentro de noviembre</b>), redondeado a 1 decimal. Columnas: <code>dia</code>, <code>pedidos</code> y <code>promedio_7d</code>. Ordena por día.",
      concepto: "El marco de la ventana define qué filas entran: <code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code>. Los primeros días promedian menos de 7 filas.",
      pistas: ["CTE con <code>date(fecha_hora) AS dia, COUNT(*) AS pedidos</code>.", "<code>ROUND(AVG(pedidos) OVER (ORDER BY dia ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1)</code>"],
      solucion: "WITH diario AS (\n  SELECT date(fecha_hora) AS dia, COUNT(*) AS pedidos\n  FROM pedidos\n  WHERE estado = 'entregado' AND fecha_hora LIKE '2026-11%'\n  GROUP BY dia\n)\nSELECT dia, pedidos,\n       ROUND(AVG(pedidos) OVER (ORDER BY dia ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS promedio_7d\nFROM diario\nORDER BY dia;",
      orden: true
    },
    {
      id: "n5-06", nivel: 5, base: "domicilios", titulo: "Cuartiles de velocidad",
      enunciado: "Calcula el tiempo promedio de entrega de cada repartidor (solo pedidos entregados) y divídelos en 4 grupos con NTILE, del más rápido (1) al más lento (4). Columnas: <code>nombre</code>, <code>minutos_promedio</code> (1 decimal) y <code>cuartil</code>. Ordena por el promedio sin redondear.",
      concepto: "NTILE(n) reparte las filas ordenadas en n grupos lo más parejos posible.",
      pistas: ["CTE con <code>r.nombre, AVG(p.minutos_entrega) AS prom</code> agrupado por repartidor.", "<code>NTILE(4) OVER (ORDER BY prom)</code>"],
      solucion: "WITH prom AS (\n  SELECT r.id, r.nombre, AVG(p.minutos_entrega) AS prom\n  FROM pedidos p\n  JOIN repartidores r ON r.id = p.repartidor_id\n  WHERE p.estado = 'entregado'\n  GROUP BY r.id, r.nombre\n)\nSELECT nombre, ROUND(prom, 1) AS minutos_promedio,\n       NTILE(4) OVER (ORDER BY prom) AS cuartil\nFROM prom\nORDER BY prom;",
      orden: true
    },
    {
      id: "n5-07", nivel: 5, base: "domicilios", titulo: "Participación dentro de la categoría",
      enunciado: "Para cada comercio, muestra cuántos pedidos entregados tuvo y qué porcentaje representa dentro de su categoría (1 decimal). Columnas: <code>categoria</code>, <code>comercio</code>, <code>pedidos</code> y <code>participacion</code>. Ordena por categoría y luego por pedidos de mayor a menor (desempate por nombre del comercio).",
      concepto: "Una función de ventana sobre un agregado: <code>SUM(COUNT(*)) OVER (PARTITION BY categoria)</code> da el total de la categoría en cada fila, sin perder el detalle.",
      pistas: ["Agrupa por categoría y comercio.", "<code>ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY c.categoria), 1)</code>"],
      solucion: "SELECT c.categoria, c.nombre AS comercio, COUNT(*) AS pedidos,\n       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY c.categoria), 1) AS participacion\nFROM pedidos p\nJOIN comercios c ON c.id = p.comercio_id\nWHERE p.estado = 'entregado'\nGROUP BY c.categoria, c.nombre\nORDER BY c.categoria, pedidos DESC, c.nombre;",
      orden: true
    },

    // ---------------- NIVEL 6 ----------------
    {
      id: "n6-01", nivel: 6, base: "agua", titulo: "Calendario completo (CTE recursivo)",
      enunciado: "Para La Guajira, cuenta las muestras de cada mes desde 2025-01 hasta 2026-11, <b>incluyendo los meses con 0 muestras</b>. Columnas: <code>mes</code> ('AAAA-MM') y <code>muestras</code>. Ordena por mes.",
      concepto: "Un CTE recursivo genera filas que no existen en ninguna tabla, como un calendario. Luego haces LEFT JOIN de los datos contra ese calendario.",
      pistas: ["<code>WITH RECURSIVE meses(m) AS (SELECT '2025-01-01' UNION ALL SELECT date(m, '+1 month') FROM meses WHERE m &lt; '2026-11-01')</code>", "En el LEFT JOIN, cuenta <code>COUNT(g.id)</code> (no COUNT(*)) para que los meses vacíos den 0."],
      solucion: "WITH RECURSIVE meses(m) AS (\n  SELECT '2025-01-01'\n  UNION ALL\n  SELECT date(m, '+1 month') FROM meses WHERE m < '2026-11-01'\n),\nguajira AS (\n  SELECT mu2.id, mu2.fecha\n  FROM muestras mu2\n  JOIN acueductos a ON a.id = mu2.acueducto_id\n  JOIN municipios mu ON mu.id = a.municipio_id\n  JOIN departamentos d ON d.id = mu.departamento_id\n  WHERE d.nombre = 'La Guajira'\n)\nSELECT substr(meses.m, 1, 7) AS mes, COUNT(g.id) AS muestras\nFROM meses\nLEFT JOIN guajira g ON substr(g.fecha, 1, 7) = substr(meses.m, 1, 7)\nGROUP BY mes\nORDER BY mes;",
      orden: true
    },
    {
      id: "n6-02", nivel: 6, base: "agua", titulo: "Rachas de riesgo alto (islas)",
      enunciado: "Para cada acueducto, ordena sus muestras por fecha y encuentra la racha más larga de muestras <b>seguidas</b> con IRCA mayor que 35. Muestra los 5 acueductos con la racha más larga. Columnas: <code>acueducto_id</code> y <code>racha</code>. Ordena por racha de mayor a menor y, si empatan, por acueducto_id.",
      concepto: "Problema de 'huecos e islas'. Truco: <code>ROW_NUMBER() sobre todas las muestras − ROW_NUMBER() solo de las malas</code> da el mismo número dentro de cada racha. Agrupa por ese número.",
      pistas: ["Capa 1: <code>ROW_NUMBER() OVER (PARTITION BY acueducto_id ORDER BY fecha) AS rn_todas</code> y una columna <code>alto = irca &gt; 35</code>.", "Capa 2: solo filas altas, con <code>rn_todas - ROW_NUMBER() OVER (PARTITION BY acueducto_id ORDER BY fecha) AS grupo</code>. Capa 3: COUNT(*) por acueducto y grupo, y luego MAX por acueducto."],
      solucion: "WITH ordenadas AS (\n  SELECT acueducto_id, fecha, irca,\n         ROW_NUMBER() OVER (PARTITION BY acueducto_id ORDER BY fecha) AS rn_todas\n  FROM muestras\n),\naltas AS (\n  SELECT acueducto_id,\n         rn_todas - ROW_NUMBER() OVER (PARTITION BY acueducto_id ORDER BY fecha) AS grupo\n  FROM ordenadas\n  WHERE irca > 35\n),\nrachas AS (\n  SELECT acueducto_id, grupo, COUNT(*) AS largo\n  FROM altas\n  GROUP BY acueducto_id, grupo\n)\nSELECT acueducto_id, MAX(largo) AS racha\nFROM rachas\nGROUP BY acueducto_id\nORDER BY racha DESC, acueducto_id\nLIMIT 5;",
      orden: true
    },
    {
      id: "n6-03", nivel: 6, base: "domicilios", titulo: "Pedidos encadenados",
      enunciado: "Un repartidor 'encadena' un pedido cuando lo recibe menos de 10 minutos después de su pedido anterior (en el tiempo, contando todos sus pedidos). Cuenta cuántos pedidos encadenados tuvo cada repartidor. Columnas: <code>repartidor_id</code> y <code>encadenados</code>. Solo los que tengan al menos uno, de mayor a menor y desempate por id.",
      concepto: "LAG con fechas: <code>(julianday(a) - julianday(b)) * 24 * 60</code> da la diferencia en minutos.",
      pistas: ["Ignora pedidos sin repartidor (repartidor_id NULL).", "<code>LAG(fecha_hora) OVER (PARTITION BY repartidor_id ORDER BY fecha_hora, id) AS anterior</code>, luego filtra diferencia &lt; 10 y cuenta."],
      solucion: "WITH con_anterior AS (\n  SELECT repartidor_id, fecha_hora,\n         LAG(fecha_hora) OVER (PARTITION BY repartidor_id ORDER BY fecha_hora, id) AS anterior\n  FROM pedidos\n  WHERE repartidor_id IS NOT NULL\n)\nSELECT repartidor_id, COUNT(*) AS encadenados\nFROM con_anterior\nWHERE (julianday(fecha_hora) - julianday(anterior)) * 24 * 60 < 10\nGROUP BY repartidor_id\nORDER BY encadenados DESC, repartidor_id;",
      orden: true
    },
    {
      id: "n6-04", nivel: 6, base: "agua", titulo: "Pivote: 2025 contra 2026",
      enunciado: "Haz una tabla con una fila por departamento y una columna por año: <code>departamento</code>, <code>irca_2025</code>, <code>irca_2026</code> (promedios, 1 decimal) y <code>diferencia</code> = ROUND(promedio 2026 − promedio 2025, 1) calculada con los promedios sin redondear. Ordena por diferencia de mayor a menor.",
      concepto: "Pivotar sin PIVOT: <code>AVG(CASE WHEN año = 2025 THEN irca END)</code>. Los valores que no cumplen quedan NULL y AVG los ignora.",
      pistas: ["El año es <code>substr(fecha, 1, 4)</code> (texto) o <code>strftime('%Y', fecha)</code>.", "<code>ROUND(AVG(CASE WHEN fecha LIKE '2026%' THEN irca END) - AVG(CASE WHEN fecha LIKE '2025%' THEN irca END), 1)</code>"],
      solucion: "SELECT d.nombre AS departamento,\n       ROUND(AVG(CASE WHEN m.fecha LIKE '2025%' THEN m.irca END), 1) AS irca_2025,\n       ROUND(AVG(CASE WHEN m.fecha LIKE '2026%' THEN m.irca END), 1) AS irca_2026,\n       ROUND(AVG(CASE WHEN m.fecha LIKE '2026%' THEN m.irca END)\n           - AVG(CASE WHEN m.fecha LIKE '2025%' THEN m.irca END), 1) AS diferencia\nFROM muestras m\nJOIN acueductos a ON a.id = m.acueducto_id\nJOIN municipios mu ON mu.id = a.municipio_id\nJOIN departamentos d ON d.id = mu.departamento_id\nGROUP BY d.nombre\nORDER BY diferencia DESC;",
      orden: true
    },
    {
      id: "n6-05", nivel: 6, base: "domicilios", titulo: "Mediana sin función MEDIAN",
      enunciado: "SQLite no trae MEDIAN. Calcula la mediana de <code>minutos_entrega</code> de los pedidos entregados para cada tipo de vehículo. Si hay un número par de pedidos, la mediana es el promedio de los dos del centro. Columnas: <code>vehiculo</code> y <code>mediana</code> (1 decimal). Ordena por vehículo.",
      concepto: "Numera con ROW_NUMBER y cuenta con COUNT(*) OVER (PARTITION BY ...). Las filas del centro son las que cumplen <code>rn IN ((n + 1) / 2, (n + 2) / 2)</code> con división entera.",
      pistas: ["CTE: <code>ROW_NUMBER() OVER (PARTITION BY vehiculo ORDER BY minutos_entrega) AS rn, COUNT(*) OVER (PARTITION BY vehiculo) AS n</code>.", "Afuera: <code>AVG(minutos_entrega)</code> de las filas con <code>rn IN ((n + 1) / 2, (n + 2) / 2)</code>, agrupado por vehículo."],
      solucion: "WITH numerados AS (\n  SELECT r.vehiculo, p.minutos_entrega,\n         ROW_NUMBER() OVER (PARTITION BY r.vehiculo ORDER BY p.minutos_entrega) AS rn,\n         COUNT(*) OVER (PARTITION BY r.vehiculo) AS n\n  FROM pedidos p\n  JOIN repartidores r ON r.id = p.repartidor_id\n  WHERE p.estado = 'entregado'\n)\nSELECT vehiculo, ROUND(AVG(minutos_entrega), 1) AS mediana\nFROM numerados\nWHERE rn IN ((n + 1) / 2, (n + 2) / 2)\nGROUP BY vehiculo\nORDER BY vehiculo;",
      orden: true
    },

    // ---------------- NIVEL 7: CONTACT CENTER ----------------
    {
      id: "n7-01", nivel: 7, base: "contacto", titulo: "Tasa de error por asesor",
      enunciado: "Calidad revisa cada llamada y marca <code>error_proceso = 1</code> si el asesor se equivocó. Para cada asesor muestra <code>asesor</code> (nombre), <code>llamadas</code>, <code>errores</code> y <code>tasa_error</code> en porcentaje con 1 decimal. Ordena de mayor a menor tasa y, si empatan, por nombre.",
      concepto: "La pregunta más típica de una entrevista de analítica en contact center. Como error_proceso vale 0 o 1, <code>AVG(error_proceso)</code> ya es la proporción de errores, y <code>SUM</code> es el número de errores.",
      pistas: ["Une <code>llamadas</code> con <code>asesores</code> y agrupa por asesor.", "<code>ROUND(100.0 * AVG(l.error_proceso), 1)</code> o <code>ROUND(100.0 * SUM(l.error_proceso) / COUNT(*), 1)</code>."],
      solucion: "SELECT a.nombre AS asesor,\n       COUNT(*) AS llamadas,\n       SUM(l.error_proceso) AS errores,\n       ROUND(100.0 * SUM(l.error_proceso) / COUNT(*), 1) AS tasa_error\nFROM llamadas l\nJOIN asesores a ON a.id = l.asesor_id\nGROUP BY a.id, a.nombre\nORDER BY 100.0 * SUM(l.error_proceso) / COUNT(*) DESC, a.nombre;",
      orden: true
    },
    {
      id: "n7-02", nivel: 7, base: "contacto", titulo: "FCR y AHT por campaña",
      enunciado: "Dos indicadores clásicos: <b>FCR</b> (resolución en el primer contacto, % de llamadas con <code>resuelta_primer_contacto = 1</code>) y <b>AHT</b> (tiempo promedio de atención, en minutos). Por campaña muestra <code>campana</code>, <code>llamadas</code>, <code>fcr</code> (% con 1 decimal) y <code>aht_min</code> (minutos con 1 decimal). Ordena por nombre de campaña.",
      concepto: "En entrevistas suelen preguntar qué significan FCR, AHT y CSAT. FCR alto y AHT bajo es lo ideal, pero bajar el AHT a la fuerza suele bajar el FCR: es un equilibrio.",
      pistas: ["Necesitas llamadas → asesores → campanas.", "AHT en minutos: <code>ROUND(AVG(duracion_seg) / 60.0, 1)</code>."],
      solucion: "SELECT c.nombre AS campana,\n       COUNT(*) AS llamadas,\n       ROUND(100.0 * AVG(l.resuelta_primer_contacto), 1) AS fcr,\n       ROUND(AVG(l.duracion_seg) / 60.0, 1) AS aht_min\nFROM llamadas l\nJOIN asesores a ON a.id = l.asesor_id\nJOIN campanas c ON c.id = a.campana_id\nGROUP BY c.id, c.nombre\nORDER BY c.nombre;",
      orden: true
    },
    {
      id: "n7-03", nivel: 7, base: "contacto", titulo: "Mejor CSAT de cada campaña",
      enunciado: "En cada campaña, encuentra los 2 asesores con mejor satisfacción promedio (<code>csat</code>), contando solo asesores con al menos 100 encuestas respondidas. Columnas: <code>campana</code>, <code>asesor</code>, <code>csat_promedio</code> (2 decimales), <code>encuestas</code> y <code>puesto</code>. Calcula el puesto con el promedio sin redondear y ordena por campaña y puesto.",
      concepto: "Las encuestas no siempre se responden: <code>csat</code> tiene NULL. <code>COUNT(csat)</code> cuenta solo las respondidas y <code>AVG(csat)</code> ignora los NULL. Exigir un mínimo de respuestas evita premiar a alguien con 3 encuestas buenas.",
      pistas: ["CTE 1: por asesor, <code>AVG(l.csat)</code> y <code>COUNT(l.csat)</code>, con <code>HAVING COUNT(l.csat) &gt;= 100</code>.", "CTE 2: <code>RANK() OVER (PARTITION BY campana ORDER BY promedio DESC)</code>. Afuera, <code>puesto &lt;= 2</code>."],
      solucion: "WITH prom AS (\n  SELECT c.nombre AS campana, a.nombre AS asesor, AVG(l.csat) AS promedio, COUNT(l.csat) AS encuestas\n  FROM llamadas l\n  JOIN asesores a ON a.id = l.asesor_id\n  JOIN campanas c ON c.id = a.campana_id\n  GROUP BY a.id, c.nombre, a.nombre\n  HAVING COUNT(l.csat) >= 100\n),\nranking AS (\n  SELECT campana, asesor, promedio, encuestas,\n         RANK() OVER (PARTITION BY campana ORDER BY promedio DESC) AS puesto\n  FROM prom\n)\nSELECT campana, asesor, ROUND(promedio, 2) AS csat_promedio, encuestas, puesto\nFROM ranking\nWHERE puesto <= 2\nORDER BY campana, puesto;",
      orden: true
    },
    {
      id: "n7-04", nivel: 7, base: "contacto", titulo: "¿Qué motivos causan más errores?",
      enunciado: "Para cada <code>motivo</code> de llamada muestra <code>llamadas</code>, <code>tasa_error</code> (% con 1 decimal) y <code>diferencia_pp</code>: cuántos puntos porcentuales está por encima o por debajo de la tasa general de todas las llamadas (1 decimal, calculada con las tasas sin redondear). Ordena por tasa de error de mayor a menor.",
      concepto: "\"Puntos porcentuales\" (pp) es la resta de dos porcentajes: de 7 % a 14 % hay 7 pp de diferencia, aunque la tasa se duplicó (+100 %). En entrevistas suma mucho usar la palabra correcta.",
      pistas: ["La tasa general sale de una subconsulta escalar: <code>(SELECT 100.0 * AVG(error_proceso) FROM llamadas)</code>.", "<code>ROUND(100.0 * AVG(error_proceso) - (SELECT ...), 1)</code>"],
      solucion: "SELECT motivo,\n       COUNT(*) AS llamadas,\n       ROUND(100.0 * AVG(error_proceso), 1) AS tasa_error,\n       ROUND(100.0 * AVG(error_proceso) - (SELECT 100.0 * AVG(error_proceso) FROM llamadas), 1) AS diferencia_pp\nFROM llamadas\nGROUP BY motivo\nORDER BY AVG(error_proceso) DESC;",
      orden: true
    },
    {
      id: "n7-05", nivel: 7, base: "contacto", titulo: "¿Funcionó el piloto de IA?",
      enunciado: "Desde el 1 de noviembre de 2026 algunos asesores (<code>en_piloto = 1</code>) usan un asistente de IA. Compara la tasa de error de cada grupo antes (octubre) y después (noviembre). Columnas: <code>grupo</code> ('piloto' o 'control'), <code>tasa_octubre</code>, <code>tasa_noviembre</code> (% con 2 decimales) y <code>cambio_pp</code> (noviembre − octubre, 2 decimales, con las tasas sin redondear). Ordena por grupo.",
      concepto: "Si solo miras al grupo piloto, no sabes si bajó por la IA o porque noviembre fue más fácil. Por eso se compara con un <b>grupo de control</b>. La diferencia entre los dos cambios (cambio del piloto − cambio del control) se llama <b>diferencia en diferencias</b>. Es justo lo que pide un cargo que monta pilotos.",
      pistas: ["Pivote con CASE: <code>AVG(CASE WHEN fecha_hora LIKE '2026-10%' THEN error_proceso END)</code>.", "El grupo: <code>CASE WHEN a.en_piloto = 1 THEN 'piloto' ELSE 'control' END</code>."],
      solucion: "SELECT CASE WHEN a.en_piloto = 1 THEN 'piloto' ELSE 'control' END AS grupo,\n       ROUND(100.0 * AVG(CASE WHEN l.fecha_hora LIKE '2026-10%' THEN l.error_proceso END), 2) AS tasa_octubre,\n       ROUND(100.0 * AVG(CASE WHEN l.fecha_hora LIKE '2026-11%' THEN l.error_proceso END), 2) AS tasa_noviembre,\n       ROUND(100.0 * (AVG(CASE WHEN l.fecha_hora LIKE '2026-11%' THEN l.error_proceso END)\n                    - AVG(CASE WHEN l.fecha_hora LIKE '2026-10%' THEN l.error_proceso END)), 2) AS cambio_pp\nFROM llamadas l\nJOIN asesores a ON a.id = l.asesor_id\nGROUP BY grupo\nORDER BY grupo;",
      orden: true
    },
    {
      id: "n7-06", nivel: 7, base: "contacto", titulo: "Novatos contra antiguos",
      enunciado: "Calcula la antigüedad del asesor <b>el día de cada llamada</b> en meses de 30 días: (julianday de la fecha de la llamada − julianday de <code>fecha_ingreso</code>) / 30. Clasifica en 'menos de 3 meses', '3 a 8 meses' y 'más de 8 meses' (menos de 3, menos de 8, el resto) y muestra por segmento <code>antiguedad</code>, <code>llamadas</code> y <code>tasa_error</code> (% con 1 decimal).",
      concepto: "La antigüedad cambia con el tiempo, así que se calcula en la fecha de cada evento, no hoy. Esto sostiene una recomendación concreta: reforzar la formación o el acompañamiento de los primeros meses.",
      pistas: ["<code>(julianday(date(l.fecha_hora)) - julianday(a.fecha_ingreso)) / 30</code>", "Mete ese cálculo en un CASE y agrupa por el resultado."],
      solucion: "SELECT CASE\n         WHEN (julianday(date(l.fecha_hora)) - julianday(a.fecha_ingreso)) / 30 < 3 THEN 'menos de 3 meses'\n         WHEN (julianday(date(l.fecha_hora)) - julianday(a.fecha_ingreso)) / 30 < 8 THEN '3 a 8 meses'\n         ELSE 'más de 8 meses'\n       END AS antiguedad,\n       COUNT(*) AS llamadas,\n       ROUND(100.0 * AVG(l.error_proceso), 1) AS tasa_error\nFROM llamadas l\nJOIN asesores a ON a.id = l.asesor_id\nGROUP BY antiguedad;",
      orden: false
    },
    {
      id: "n7-07", nivel: 7, base: "contacto", titulo: "Tendencia semanal con LAG",
      enunciado: "Agrupa las llamadas por semana con <code>strftime('%Y-%W', fecha_hora)</code>. Muestra <code>semana</code>, <code>llamadas</code>, <code>tasa_error</code> (% con 2 decimales) y <code>cambio_pp</code> contra la semana anterior (2 decimales, con tasas sin redondear; NULL en la primera). Ordena por semana.",
      concepto: "Un tablero de operación casi siempre muestra el indicador de la semana y cuánto cambió contra la anterior. LAG sobre un resultado agrupado lo resuelve en una consulta.",
      pistas: ["CTE: <code>strftime('%Y-%W', fecha_hora) AS semana, COUNT(*), AVG(error_proceso)</code> agrupado por semana.", "<code>ROUND(100.0 * (tasa - LAG(tasa) OVER (ORDER BY semana)), 2)</code>"],
      solucion: "WITH semanal AS (\n  SELECT strftime('%Y-%W', fecha_hora) AS semana,\n         COUNT(*) AS llamadas,\n         AVG(error_proceso) AS tasa\n  FROM llamadas\n  GROUP BY semana\n)\nSELECT semana, llamadas,\n       ROUND(100.0 * tasa, 2) AS tasa_error,\n       ROUND(100.0 * (tasa - LAG(tasa) OVER (ORDER BY semana)), 2) AS cambio_pp\nFROM semanal\nORDER BY semana;",
      orden: true
    },
    {
      id: "n7-08", nivel: 7, base: "contacto", titulo: "Llamadas transferidas por asesor y motivo",
      enunciado: "Para cada asesor, encuentra el motivo con más llamadas <b>transferidas</b> (<code>transferida = 1</code>). Columnas: <code>asesor</code>, <code>motivo</code> y <code>transferidas</code>. Si dos motivos empatan, el primero en orden alfabético. Ordena por número de transferidas de mayor a menor y luego por nombre del asesor.",
      concepto: "Patrón \"el primero de cada grupo\" otra vez, ahora sobre un conteo. Así se detecta dónde le falta formación a cada asesor.",
      pistas: ["CTE 1: conteo de transferidas por asesor y motivo.", "CTE 2: <code>ROW_NUMBER() OVER (PARTITION BY asesor ORDER BY transferidas DESC, motivo)</code> y quédate con 1."],
      solucion: "WITH conteo AS (\n  SELECT a.id, a.nombre AS asesor, l.motivo, COUNT(*) AS transferidas\n  FROM llamadas l\n  JOIN asesores a ON a.id = l.asesor_id\n  WHERE l.transferida = 1\n  GROUP BY a.id, a.nombre, l.motivo\n),\nnumerados AS (\n  SELECT asesor, motivo, transferidas,\n         ROW_NUMBER() OVER (PARTITION BY id ORDER BY transferidas DESC, motivo) AS rn\n  FROM conteo\n)\nSELECT asesor, motivo, transferidas\nFROM numerados\nWHERE rn = 1\nORDER BY transferidas DESC, asesor;",
      orden: true
    }
  ];

  const api = { NIVELES: NIVELES, EJERCICIOS: E };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.PracticaEjercicios = api;
})(typeof window !== "undefined" ? window : globalThis);
