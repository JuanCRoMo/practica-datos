// Curso paso a paso de SQL. Cada lección tiene bloques:
//  {t:"texto", html}  ·  {t:"ejemplo", sql, nota}  ·  {t:"reto", enunciado, solucion, orden, pista}
(function (global) {
  "use strict";
  const L = [
    {
      id: "l00", titulo: "Antes de empezar: tablas, filas y columnas", minutos: 10,
      objetivo: "Entender qué es una base de datos relacional y cómo se usa este curso.",
      bloques: [
        { t: "texto", html: "<p>Una <b>base de datos relacional</b> guarda la información en <b>tablas</b>, como hojas de Excel con reglas más estrictas. Cada <b>fila</b> es un registro (una muestra de agua, un pedido) y cada <b>columna</b> es un dato de ese registro (la fecha, el pH, el valor del pedido).</p><p><b>SQL</b> (Structured Query Language) es el idioma para pedirle cosas a la base de datos. En este curso solo vas a <b>leer</b> datos: preguntar, filtrar, juntar y resumir. Eso es lo que más piden las vacantes de analista.</p>" },
        { t: "texto", html: "<p><b>Cómo usar cada lección:</b></p><ol><li>Lee la explicación.</li><li>Ejecuta los ejemplos con <b>▶ Ejecutar</b>. Puedes cambiarlos y volver a ejecutar: no se daña nada.</li><li>Resuelve el reto <b>Ahora tú</b> y toca <b>Comprobar</b>.</li><li>Si algo no te queda claro, toca <b>🤖 Preguntar a mi tutor</b>: copia tu duda con todo el contexto para que la pegues en tu canal Tutor de Claude.</li></ol>" },
        { t: "texto", html: "<p>Tenemos dos temas de datos (inventados para practicar):</p><ul><li><b>Calidad del agua:</b> <code>departamentos</code> → <code>municipios</code> → <code>acueductos</code> → <code>muestras</code>. Cada muestra tiene su IRCA (Índice de Riesgo de la Calidad del Agua, de 0 a 100).</li><li><b>Domicilios en Medellín:</b> <code>zonas</code>, <code>repartidores</code>, <code>comercios</code> y <code>pedidos</code>.</li></ul><p>Las tablas se conectan por <b>llaves</b>: <code>municipios.departamento_id</code> apunta a <code>departamentos.id</code>. Eso es lo \"relacional\".</p>" },
        { t: "ejemplo", sql: "SELECT *\nFROM departamentos;", nota: "El asterisco significa \"todas las columnas\". Es la primera consulta que se escribe para conocer una tabla." },
        { t: "ejemplo", sql: "SELECT *\nFROM municipios\nLIMIT 5;", nota: "Mira la columna departamento_id: el número dice a qué departamento pertenece cada municipio." }
      ]
    },
    {
      id: "l01", titulo: "SELECT y FROM: elegir columnas", minutos: 15,
      objetivo: "Traer solo las columnas que necesitas, renombrarlas y calcular columnas nuevas.",
      bloques: [
        { t: "texto", html: "<p>Toda consulta de lectura tiene al menos dos partes:</p><ul><li><code>SELECT</code>: <b>qué</b> columnas quieres ver.</li><li><code>FROM</code>: <b>de qué</b> tabla.</li></ul><p>Las columnas se separan con comas. El punto y coma final es opcional aquí, pero es buena costumbre.</p>" },
        { t: "ejemplo", sql: "SELECT nombre, tipo, usuarios\nFROM acueductos;", nota: "Solo tres columnas de la tabla acueductos." },
        { t: "texto", html: "<p>Con <code>AS</code> le pones un <b>alias</b> (otro nombre) a una columna del resultado. Y puedes hacer <b>cálculos</b> dentro del SELECT: sumas, restas, multiplicaciones y divisiones.</p>" },
        { t: "ejemplo", sql: "SELECT id,\n       valor_pedido,\n       tarifa_envio,\n       propina,\n       tarifa_envio + propina AS ganancia_repartidor\nFROM pedidos\nLIMIT 10;", nota: "La última columna no existe en la tabla: la calcula SQL en cada fila." },
        { t: "texto", html: "<p><b>Ojo con la división:</b> en SQLite, entero dividido entero da entero (<code>7 / 2 = 3</code>). Para obtener decimales, multiplica por <code>1.0</code> o usa un número con punto: <code>7 * 1.0 / 2 = 3.5</code>.</p>" },
        { t: "ejemplo", sql: "SELECT 7 / 2 AS division_entera,\n       7 * 1.0 / 2 AS division_decimal;", nota: "Puedes usar SELECT sin FROM para probar cálculos." },
        { t: "reto", enunciado: "Muestra el <code>id</code>, la <code>distancia_km</code> y una columna llamada <code>valor_en_miles</code> que sea <code>valor_pedido</code> dividido entre 1000 (con decimales) de todos los pedidos.", solucion: "SELECT id, distancia_km, valor_pedido / 1000.0 AS valor_en_miles\nFROM pedidos;", orden: false, pista: "Divide entre <code>1000.0</code> (con punto) para que no se pierdan los decimales." }
      ]
    },
    {
      id: "l02", titulo: "WHERE: filtrar filas", minutos: 20,
      objetivo: "Quedarte solo con las filas que cumplen una condición.",
      bloques: [
        { t: "texto", html: "<p><code>WHERE</code> va después de <code>FROM</code> y deja pasar solo las filas donde la condición es verdadera. Comparadores: <code>=</code>, <code>&lt;&gt;</code> (distinto), <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>. El texto va entre comillas simples: <code>'veredal'</code>.</p>" },
        { t: "ejemplo", sql: "SELECT nombre, usuarios\nFROM acueductos\nWHERE tipo = 'veredal';" },
        { t: "texto", html: "<p>Combina condiciones con <code>AND</code> (las dos deben cumplirse) y <code>OR</code> (basta una). Usa paréntesis cuando mezcles las dos, porque AND se evalúa antes que OR.</p>" },
        { t: "ejemplo", sql: "SELECT id, fecha, irca, e_coli\nFROM muestras\nWHERE irca > 35 AND (e_coli > 0 OR turbiedad_unt > 10);", nota: "Muestras de riesgo alto que además tienen E. coli o mucha turbiedad." },
        { t: "texto", html: "<p>Atajos muy usados:</p><ul><li><code>IN ('a', 'b')</code>: igual a cualquiera de la lista.</li><li><code>BETWEEN 10 AND 20</code>: entre dos valores, incluidos.</li><li><code>LIKE '2026-03%'</code>: texto que empieza así (<code>%</code> = cualquier cosa).</li><li><code>IS NULL</code> / <code>IS NOT NULL</code>: dato vacío. <b>Nunca</b> uses <code>= NULL</code>: no funciona.</li></ul>" },
        { t: "ejemplo", sql: "SELECT id, fecha, ph\nFROM muestras\nWHERE ph IS NULL;", nota: "Muestras sin dato de pH. En datos reales siempre hay faltantes." },
        { t: "ejemplo", sql: "SELECT nombre, categoria\nFROM comercios\nWHERE categoria IN ('farmacia', 'mercado');" },
        { t: "reto", enunciado: "Lista <code>id</code>, <code>fecha</code> y <code>turbiedad_unt</code> de las muestras de marzo de 2026 con turbiedad mayor que 2 UNT (el límite de la norma).", solucion: "SELECT id, fecha, turbiedad_unt\nFROM muestras\nWHERE fecha LIKE '2026-03%' AND turbiedad_unt > 2;", orden: false, pista: "Dos condiciones con AND: una con <code>LIKE '2026-03%'</code> y otra con <code>&gt; 2</code>." }
      ]
    },
    {
      id: "l03", titulo: "ORDER BY, LIMIT y DISTINCT", minutos: 15,
      objetivo: "Ordenar resultados, quedarte con los primeros y quitar repetidos.",
      bloques: [
        { t: "texto", html: "<p><code>ORDER BY columna</code> ordena de menor a mayor (<code>ASC</code>, por defecto). Agrega <code>DESC</code> para mayor a menor. Puedes ordenar por varias columnas: la segunda desempata a la primera.</p><p><code>LIMIT n</code> corta el resultado a n filas. Siempre va al final.</p>" },
        { t: "ejemplo", sql: "SELECT nombre, usuarios\nFROM acueductos\nORDER BY usuarios DESC\nLIMIT 5;", nota: "Los 5 acueductos con más usuarios." },
        { t: "ejemplo", sql: "SELECT nombre, vehiculo, fecha_ingreso\nFROM repartidores\nORDER BY vehiculo, fecha_ingreso;", nota: "Primero agrupa visualmente por vehículo y dentro de cada uno ordena por fecha." },
        { t: "texto", html: "<p><code>SELECT DISTINCT</code> quita filas repetidas del resultado.</p>" },
        { t: "ejemplo", sql: "SELECT DISTINCT fuente\nFROM acueductos;", nota: "¿Qué tipos de fuente de agua existen?" },
        { t: "texto", html: "<p><b>Orden en que se escribe una consulta:</b> <code>SELECT → FROM → WHERE → ORDER BY → LIMIT</code>. Si cambias el orden, SQL da error.</p>" },
        { t: "reto", enunciado: "Muestra las 3 muestras con IRCA más alto de 2025: <code>id</code>, <code>fecha</code> e <code>irca</code>, de mayor a menor IRCA.", solucion: "SELECT id, fecha, irca\nFROM muestras\nWHERE fecha LIKE '2025%'\nORDER BY irca DESC\nLIMIT 3;", orden: true, pista: "WHERE para el año, ORDER BY irca DESC y LIMIT 3." }
      ],
      practicar: 1
    },
    {
      id: "l04", titulo: "Funciones, fechas y CASE", minutos: 25,
      objetivo: "Transformar datos: redondear, partir texto, trabajar fechas y crear categorías.",
      bloques: [
        { t: "texto", html: "<p>Funciones útiles en SQLite:</p><ul><li><code>ROUND(x, 1)</code>: redondea a 1 decimal.</li><li><code>UPPER(texto)</code>, <code>LOWER(texto)</code>, <code>LENGTH(texto)</code>.</li><li><code>substr(texto, inicio, largo)</code>: parte de un texto (la primera letra es la posición 1).</li><li><code>texto1 || texto2</code>: une textos.</li><li><code>COALESCE(a, b)</code>: si <code>a</code> es NULL, usa <code>b</code>.</li></ul>" },
        { t: "ejemplo", sql: "SELECT nombre,\n       UPPER(nombre) AS mayusculas,\n       LENGTH(nombre) AS letras,\n       'Comuna ' || comuna AS etiqueta\nFROM zonas;", nota: "Mira 'La América': UPPER de SQLite solo convierte letras sin tilde. Otros motores, como PostgreSQL, sí convierten la é." },
        { t: "texto", html: "<p><b>Fechas en SQLite:</b> se guardan como texto <code>'AAAA-MM-DD'</code> o <code>'AAAA-MM-DD HH:MM'</code>. Funciones:</p><ul><li><code>date(fecha_hora)</code>: solo la fecha.</li><li><code>strftime('%Y', fecha)</code> año, <code>'%m'</code> mes, <code>'%H'</code> hora, <code>'%w'</code> día de la semana (0 = domingo).</li><li><code>date(fecha, '+1 month')</code>: sumar tiempo.</li><li><code>julianday(b) - julianday(a)</code>: días entre dos fechas.</li></ul><p>Otros motores (PostgreSQL, SQL Server) usan nombres distintos, pero la idea es la misma.</p>" },
        { t: "ejemplo", sql: "SELECT fecha_hora,\n       date(fecha_hora) AS dia,\n       strftime('%H', fecha_hora) AS hora,\n       strftime('%w', fecha_hora) AS dia_semana\nFROM pedidos\nLIMIT 8;" },
        { t: "texto", html: "<p><code>CASE</code> es el \"si… entonces…\" de SQL. Revisa las condiciones en orden y devuelve el valor de la primera que se cumple.</p>" },
        { t: "ejemplo", sql: "SELECT id, irca,\n       CASE\n         WHEN irca <= 5 THEN 'sin riesgo'\n         WHEN irca <= 14 THEN 'bajo'\n         WHEN irca <= 35 THEN 'medio'\n         WHEN irca <= 80 THEN 'alto'\n         ELSE 'inviable'\n       END AS nivel_riesgo\nFROM muestras\nLIMIT 10;", nota: "Rangos de la Resolución 2115 de 2007." },
        { t: "reto", enunciado: "Para cada pedido muestra <code>id</code>, <code>distancia_km</code> y una columna <code>tipo_envio</code> que diga 'corto' si la distancia es menor que 3, 'medio' si es menor que 6 y 'largo' en otro caso.", solucion: "SELECT id, distancia_km,\n       CASE\n         WHEN distancia_km < 3 THEN 'corto'\n         WHEN distancia_km < 6 THEN 'medio'\n         ELSE 'largo'\n       END AS tipo_envio\nFROM pedidos;", orden: false, pista: "<code>CASE WHEN distancia_km &lt; 3 THEN 'corto' WHEN ... ELSE 'largo' END AS tipo_envio</code>" }
      ]
    },
    {
      id: "l05", titulo: "Resumir: COUNT, SUM, AVG, GROUP BY y HAVING", minutos: 30,
      objetivo: "Pasar de miles de filas a un resumen por grupo.",
      bloques: [
        { t: "texto", html: "<p>Las <b>funciones de agregación</b> convierten muchas filas en un solo valor: <code>COUNT(*)</code> cuenta filas, <code>SUM</code> suma, <code>AVG</code> promedia, <code>MIN</code> y <code>MAX</code>.</p>" },
        { t: "ejemplo", sql: "SELECT COUNT(*) AS muestras,\n       ROUND(AVG(irca), 1) AS irca_promedio,\n       MAX(irca) AS irca_maximo\nFROM muestras;" },
        { t: "texto", html: "<p>Con <code>GROUP BY</code> calculas lo mismo <b>por grupo</b>. Regla de oro: toda columna del SELECT que no esté dentro de una función de agregación debe estar en el GROUP BY.</p>" },
        { t: "ejemplo", sql: "SELECT vehiculo, COUNT(*) AS repartidores\nFROM repartidores\nGROUP BY vehiculo;" },
        { t: "ejemplo", sql: "SELECT estado,\n       COUNT(*) AS pedidos,\n       ROUND(AVG(minutos_entrega), 1) AS minutos_promedio\nFROM pedidos\nGROUP BY estado;", nota: "AVG ignora los NULL: los pedidos cancelados no tienen minutos." },
        { t: "texto", html: "<p><code>WHERE</code> filtra <b>filas antes</b> de agrupar. <code>HAVING</code> filtra <b>grupos después</b> de agrupar. Por eso <code>HAVING COUNT(*) &gt; 10</code> funciona y <code>WHERE COUNT(*) &gt; 10</code> da error.</p><p><b>Orden en que SQL ejecuta:</b> FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. Entender esto explica la mayoría de errores.</p>" },
        { t: "ejemplo", sql: "SELECT acueducto_id, COUNT(*) AS muestras_malas\nFROM muestras\nWHERE irca > 35\nGROUP BY acueducto_id\nHAVING COUNT(*) >= 8\nORDER BY muestras_malas DESC;" },
        { t: "texto", html: "<p>Truco de entrevista: contar con condición usando <code>SUM(CASE WHEN condición THEN 1 ELSE 0 END)</code>.</p>" },
        { t: "ejemplo", sql: "SELECT tipo,\n       COUNT(*) AS acueductos,\n       SUM(CASE WHEN tiene_planta = 1 THEN 1 ELSE 0 END) AS con_planta\nFROM acueductos\nGROUP BY tipo;" },
        { t: "reto", enunciado: "Por cada categoría de comercio, muestra <code>categoria</code> y el número de comercios (<code>comercios</code>). Solo las categorías con 3 o más comercios.", solucion: "SELECT categoria, COUNT(*) AS comercios\nFROM comercios\nGROUP BY categoria\nHAVING COUNT(*) >= 3;", orden: false, pista: "GROUP BY categoria y luego <code>HAVING COUNT(*) &gt;= 3</code>." }
      ],
      practicar: 3
    },
    {
      id: "l06", titulo: "JOIN: unir tablas", minutos: 30,
      objetivo: "Combinar información de varias tablas usando sus llaves.",
      bloques: [
        { t: "texto", html: "<p>Las muestras solo guardan <code>acueducto_id</code>, no el nombre del acueducto. Para ver el nombre hay que <b>unir</b> las tablas con <code>JOIN ... ON</code>, diciendo qué columnas coinciden.</p>" },
        { t: "ejemplo", sql: "SELECT m.fecha, m.irca, a.nombre AS acueducto\nFROM muestras m\nJOIN acueductos a ON a.id = m.acueducto_id\nLIMIT 10;", nota: "m y a son alias de las tablas: ahorran escritura y evitan confusiones cuando dos tablas tienen columnas con el mismo nombre (las dos tienen id)." },
        { t: "texto", html: "<p>Puedes encadenar varias uniones siguiendo las llaves, como un camino: muestras → acueductos → municipios → departamentos.</p>" },
        { t: "ejemplo", sql: "SELECT d.nombre AS departamento, mu.nombre AS municipio, a.nombre AS acueducto\nFROM acueductos a\nJOIN municipios mu ON mu.id = a.municipio_id\nJOIN departamentos d ON d.id = mu.departamento_id\nORDER BY departamento, municipio\nLIMIT 15;" },
        { t: "texto", html: "<p><code>JOIN</code> (o <code>INNER JOIN</code>) solo deja las filas que <b>tienen pareja</b> en las dos tablas. Una vez unidas, puedes filtrar, agrupar y ordenar como siempre.</p>" },
        { t: "ejemplo", sql: "SELECT z.nombre AS zona_destino, COUNT(*) AS pedidos\nFROM pedidos p\nJOIN zonas z ON z.id = p.zona_destino_id\nWHERE p.estado = 'entregado'\nGROUP BY z.nombre\nORDER BY pedidos DESC;" },
        { t: "reto", enunciado: "Muestra el nombre de cada repartidor (<code>repartidor</code>) y cuántos pedidos <b>entregados</b> tiene (<code>pedidos</code>), de mayor a menor. Si empatan, por nombre.", solucion: "SELECT r.nombre AS repartidor, COUNT(*) AS pedidos\nFROM pedidos p\nJOIN repartidores r ON r.id = p.repartidor_id\nWHERE p.estado = 'entregado'\nGROUP BY r.id, r.nombre\nORDER BY pedidos DESC, repartidor;", orden: true, pista: "Une pedidos con repartidores por <code>r.id = p.repartidor_id</code>, filtra entregados y agrupa por el repartidor." }
      ]
    },
    {
      id: "l07", titulo: "LEFT JOIN y los NULL", minutos: 25,
      objetivo: "Conservar filas sin pareja y encontrar lo que falta.",
      bloques: [
        { t: "texto", html: "<p><code>LEFT JOIN</code> conserva <b>todas</b> las filas de la tabla de la izquierda (la del FROM), tengan o no pareja. Donde no hay pareja, las columnas de la derecha salen en <code>NULL</code>.</p>" },
        { t: "ejemplo", sql: "SELECT a.nombre, COUNT(m.id) AS muestras\nFROM acueductos a\nLEFT JOIN muestras m ON m.acueducto_id = a.id\nGROUP BY a.id, a.nombre\nORDER BY muestras\nLIMIT 12;", nota: "Los primeros tienen 0 muestras: con un JOIN normal ni aparecerían." },
        { t: "texto", html: "<p><b>Detalle clave:</b> <code>COUNT(*)</code> cuenta filas (y un acueducto sin muestras igual produce 1 fila), mientras <code>COUNT(m.id)</code> cuenta solo los valores no nulos. Por eso arriba se usa <code>COUNT(m.id)</code>.</p><p>Para encontrar <b>lo que falta</b>, filtra donde la tabla de la derecha quedó vacía:</p>" },
        { t: "ejemplo", sql: "SELECT a.nombre\nFROM acueductos a\nLEFT JOIN muestras m ON m.acueducto_id = a.id\nWHERE m.id IS NULL;", nota: "Acueductos sin vigilancia." },
        { t: "texto", html: "<p>Con <code>COALESCE</code> reemplazas el NULL por un valor más claro.</p>" },
        { t: "ejemplo", sql: "SELECT id, ph, COALESCE(ph, 0) AS ph_o_cero,\n       COALESCE(CAST(ph AS TEXT), 'sin dato') AS ph_texto\nFROM muestras\nWHERE ph IS NULL\nLIMIT 5;" },
        { t: "reto", enunciado: "Lista todas las zonas con el número de pedidos que se <b>despacharon desde</b> comercios de esa zona (<code>zona</code>, <code>pedidos</code>), incluidas las zonas que no tienen comercios (deben salir con 0). Ordena por zona.", solucion: "SELECT z.nombre AS zona, COUNT(p.id) AS pedidos\nFROM zonas z\nLEFT JOIN comercios c ON c.zona_id = z.id\nLEFT JOIN pedidos p ON p.comercio_id = c.id\nGROUP BY z.id, z.nombre\nORDER BY zona;", orden: true, pista: "Empieza en zonas, haz LEFT JOIN a comercios y otro LEFT JOIN a pedidos. Cuenta <code>COUNT(p.id)</code>, no <code>COUNT(*)</code>." }
      ],
      practicar: 2
    },
    {
      id: "l08", titulo: "Subconsultas", minutos: 25,
      objetivo: "Usar el resultado de una consulta dentro de otra.",
      bloques: [
        { t: "texto", html: "<p>Una <b>subconsulta</b> es un SELECT entre paréntesis dentro de otro. Tres usos comunes:</p><ol><li><b>Escalar:</b> devuelve un solo valor y lo comparas.</li><li><b>Con IN:</b> devuelve una lista.</li><li><b>En el FROM:</b> devuelve una tabla temporal.</li></ol>" },
        { t: "ejemplo", sql: "SELECT id, fecha, irca\nFROM muestras\nWHERE irca > (SELECT AVG(irca) FROM muestras)\nLIMIT 10;", nota: "Escalar: muestras peores que el promedio general." },
        { t: "ejemplo", sql: "SELECT nombre\nFROM acueductos\nWHERE id IN (SELECT acueducto_id FROM muestras WHERE irca > 80);", nota: "Con IN: acueductos que alguna vez tuvieron una muestra inviable." },
        { t: "ejemplo", sql: "SELECT tipo, ROUND(AVG(prom), 1) AS promedio_de_promedios\nFROM (\n  SELECT a.tipo, AVG(m.irca) AS prom\n  FROM muestras m JOIN acueductos a ON a.id = m.acueducto_id\n  GROUP BY a.id, a.tipo\n)\nGROUP BY tipo;", nota: "En el FROM: primero el promedio por acueducto y después el promedio de esos promedios por tipo." },
        { t: "texto", html: "<p><code>EXISTS (subconsulta)</code> pregunta si hay al menos una fila; <code>NOT EXISTS</code>, si no hay ninguna. Son más seguras que <code>NOT IN</code>, que falla en silencio si la lista trae algún NULL.</p>" },
        { t: "reto", enunciado: "Muestra <code>id</code> y <code>valor_pedido</code> de los pedidos entregados cuyo valor es mayor que el valor promedio de <b>todos</b> los pedidos entregados.", solucion: "SELECT id, valor_pedido\nFROM pedidos\nWHERE estado = 'entregado'\n  AND valor_pedido > (SELECT AVG(valor_pedido) FROM pedidos WHERE estado = 'entregado');", orden: false, pista: "La subconsulta también debe filtrar <code>estado = 'entregado'</code>." }
      ]
    },
    {
      id: "l09", titulo: "CTE: consultas por pasos con WITH", minutos: 25,
      objetivo: "Escribir consultas largas que se leen de arriba hacia abajo.",
      bloques: [
        { t: "texto", html: "<p>Un <b>CTE</b> (Common Table Expression) es una subconsulta con nombre que escribes <b>antes</b> de la consulta principal. Hace lo mismo que una subconsulta en el FROM, pero se lee como una receta por pasos. En entrevistas de datos se usan muchísimo.</p><pre>WITH paso1 AS (...),\n     paso2 AS (SELECT ... FROM paso1)\nSELECT ... FROM paso2;</pre>" },
        { t: "ejemplo", sql: "WITH por_acueducto AS (\n  SELECT acueducto_id, AVG(irca) AS irca_prom, COUNT(*) AS n\n  FROM muestras\n  GROUP BY acueducto_id\n)\nSELECT a.nombre, ROUND(p.irca_prom, 1) AS irca_prom, p.n\nFROM por_acueducto p\nJOIN acueductos a ON a.id = p.acueducto_id\nWHERE p.n >= 10\nORDER BY p.irca_prom DESC\nLIMIT 10;" },
        { t: "texto", html: "<p>Cómo pensar con CTE:</p><ol><li>Escribe el primer paso solo y ejecútalo: ¿da lo que esperas?</li><li>Envuélvelo en <code>WITH nombre AS (...)</code> y escribe el siguiente paso usando ese nombre.</li><li>Repite. Si algo falla, ejecuta los pasos por separado.</li></ol>" },
        { t: "ejemplo", sql: "WITH diario AS (\n  SELECT date(fecha_hora) AS dia, COUNT(*) AS pedidos\n  FROM pedidos\n  WHERE estado = 'entregado'\n  GROUP BY dia\n),\nresumen AS (\n  SELECT strftime('%w', dia) AS dia_semana, AVG(pedidos) AS promedio\n  FROM diario\n  GROUP BY dia_semana\n)\nSELECT dia_semana, ROUND(promedio, 1) AS pedidos_promedio\nFROM resumen\nORDER BY pedidos_promedio DESC;", nota: "0 = domingo, 5 = viernes, 6 = sábado. ¿Qué días hay más trabajo?" },
        { t: "reto", enunciado: "Con un CTE, calcula cuántas muestras tiene cada municipio y luego muestra solo los municipios con más de 30 muestras: <code>municipio</code> y <code>muestras</code>, de mayor a menor (desempate por nombre).", solucion: "WITH conteo AS (\n  SELECT mu.nombre AS municipio, COUNT(*) AS muestras\n  FROM muestras m\n  JOIN acueductos a ON a.id = m.acueducto_id\n  JOIN municipios mu ON mu.id = a.municipio_id\n  GROUP BY mu.id, mu.nombre\n)\nSELECT municipio, muestras\nFROM conteo\nWHERE muestras > 30\nORDER BY muestras DESC, municipio;", orden: true, pista: "Dentro del CTE: JOIN de muestras → acueductos → municipios y GROUP BY municipio. Afuera: WHERE muestras &gt; 30." }
      ],
      practicar: 4
    },
    {
      id: "l10", titulo: "Funciones de ventana I: OVER, PARTITION BY y rankings", minutos: 30,
      objetivo: "Calcular sobre grupos sin perder el detalle de cada fila.",
      bloques: [
        { t: "texto", html: "<p>GROUP BY <b>colapsa</b> las filas: 800 muestras se vuelven 6 departamentos. Una <b>función de ventana</b> calcula sobre un grupo pero <b>deja cada fila</b> en su sitio. Se reconoce por la palabra <code>OVER</code>.</p>" },
        { t: "ejemplo", sql: "SELECT id, acueducto_id, irca,\n       ROUND(AVG(irca) OVER (PARTITION BY acueducto_id), 1) AS promedio_de_su_acueducto\nFROM muestras\nLIMIT 12;", nota: "Cada muestra conserva su fila y al lado ve el promedio de su acueducto. PARTITION BY es como un GROUP BY que no colapsa." },
        { t: "texto", html: "<p>Funciones para <b>numerar y clasificar</b>, siempre con un <code>ORDER BY</code> dentro del OVER:</p><ul><li><code>ROW_NUMBER()</code>: 1, 2, 3, 4… sin repetir.</li><li><code>RANK()</code>: empates comparten puesto y se salta el siguiente (1, 2, 2, 4).</li><li><code>DENSE_RANK()</code>: empates comparten puesto sin saltar (1, 2, 2, 3).</li></ul>" },
        { t: "ejemplo", sql: "SELECT nombre, usuarios,\n       ROW_NUMBER() OVER (ORDER BY usuarios DESC) AS fila,\n       RANK() OVER (ORDER BY usuarios DESC) AS puesto\nFROM acueductos\nLIMIT 10;" },
        { t: "texto", html: "<p>Patrón estrella <b>\"el primero de cada grupo\"</b>: numera dentro de cada partición y quédate con el 1. Como no puedes filtrar una función de ventana en el WHERE de la misma consulta, se usa un CTE.</p>" },
        { t: "ejemplo", sql: "WITH numerados AS (\n  SELECT c.categoria, c.nombre, p.valor_pedido,\n         ROW_NUMBER() OVER (PARTITION BY c.categoria ORDER BY p.valor_pedido DESC) AS rn\n  FROM pedidos p JOIN comercios c ON c.id = p.comercio_id\n)\nSELECT categoria, nombre, valor_pedido\nFROM numerados\nWHERE rn = 1;", nota: "El pedido más caro de cada categoría." },
        { t: "reto", enunciado: "Para cada repartidor (<code>repartidor_id</code>), trae su pedido entregado más rápido: <code>repartidor_id</code>, <code>id</code> del pedido y <code>minutos_entrega</code>. Si empata, el de menor id. Ordena por repartidor_id.", solucion: "WITH numerados AS (\n  SELECT repartidor_id, id, minutos_entrega,\n         ROW_NUMBER() OVER (PARTITION BY repartidor_id ORDER BY minutos_entrega, id) AS rn\n  FROM pedidos\n  WHERE estado = 'entregado'\n)\nSELECT repartidor_id, id, minutos_entrega\nFROM numerados\nWHERE rn = 1\nORDER BY repartidor_id;", orden: true, pista: "<code>ROW_NUMBER() OVER (PARTITION BY repartidor_id ORDER BY minutos_entrega, id)</code> en un CTE, y afuera <code>WHERE rn = 1</code>." }
      ]
    },
    {
      id: "l11", titulo: "Funciones de ventana II: LAG, acumulados y promedios móviles", minutos: 30,
      objetivo: "Comparar con la fila anterior y calcular totales que avanzan en el tiempo.",
      bloques: [
        { t: "texto", html: "<p><code>LAG(columna)</code> trae el valor de la fila <b>anterior</b>; <code>LEAD(columna)</code>, el de la <b>siguiente</b>. El orden lo define el <code>ORDER BY</code> del OVER. Sirve para ver cambios: ¿mejoró o empeoró?</p>" },
        { t: "ejemplo", sql: "SELECT fecha, irca,\n       LAG(irca) OVER (ORDER BY fecha) AS anterior,\n       ROUND(irca - LAG(irca) OVER (ORDER BY fecha), 1) AS cambio\nFROM muestras\nWHERE acueducto_id = 59\nORDER BY fecha;" },
        { t: "texto", html: "<p><b>Suma acumulada:</b> <code>SUM(x) OVER (ORDER BY fecha)</code> suma desde la primera fila hasta la actual.</p>" },
        { t: "ejemplo", sql: "WITH diario AS (\n  SELECT date(fecha_hora) AS dia, SUM(valor_pedido) AS ventas\n  FROM pedidos\n  WHERE estado = 'entregado' AND fecha_hora LIKE '2026-11%'\n  GROUP BY dia\n)\nSELECT dia, ventas,\n       SUM(ventas) OVER (ORDER BY dia) AS ventas_acumuladas\nFROM diario;" },
        { t: "texto", html: "<p>El <b>marco</b> de la ventana dice qué filas entran en el cálculo. <code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> toma la fila actual y las 6 anteriores: un promedio móvil de 7 días, muy usado para suavizar datos ruidosos.</p><p><code>NTILE(4)</code> reparte las filas ordenadas en 4 grupos (cuartiles).</p>" },
        { t: "ejemplo", sql: "WITH diario AS (\n  SELECT date(fecha_hora) AS dia, COUNT(*) AS pedidos\n  FROM pedidos\n  WHERE fecha_hora LIKE '2026-10%'\n  GROUP BY dia\n)\nSELECT dia, pedidos,\n       ROUND(AVG(pedidos) OVER (ORDER BY dia ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS promedio_7d\nFROM diario;" },
        { t: "reto", enunciado: "Para el acueducto con id 59, muestra cada <code>fecha</code>, su <code>irca</code> y la fecha de la <b>siguiente</b> muestra (<code>siguiente_fecha</code>). Ordena por fecha.", solucion: "SELECT fecha, irca,\n       LEAD(fecha) OVER (ORDER BY fecha) AS siguiente_fecha\nFROM muestras\nWHERE acueducto_id = 59\nORDER BY fecha;", orden: true, pista: "<code>LEAD(fecha) OVER (ORDER BY fecha)</code>" }
      ],
      practicar: 5
    },
    {
      id: "l12", titulo: "Pensar como en una entrevista", minutos: 30,
      objetivo: "Un método para resolver problemas nuevos y tres patrones que se repiten.",
      bloques: [
        { t: "texto", html: "<p><b>Método en 5 pasos</b> (dilo en voz alta en una entrevista):</p><ol><li><b>¿Qué forma tiene el resultado?</b> Una fila por qué cosa, qué columnas.</li><li><b>¿De qué tablas salen los datos?</b> ¿Cómo se unen?</li><li><b>¿Qué filtro va antes y cuál después de agrupar?</b></li><li><b>Construye por pasos con CTE</b> y ejecuta cada paso.</li><li><b>Revisa casos raros:</b> NULL, empates, grupos sin datos, división entera.</li></ol>" },
        { t: "texto", html: "<p><b>Patrón 1: generar filas que no existen (CTE recursivo).</b> Un CTE recursivo se llama a sí mismo hasta que se cumple una condición. Sirve para hacer calendarios y no perder los meses sin datos.</p>" },
        { t: "ejemplo", sql: "WITH RECURSIVE meses(m) AS (\n  SELECT '2026-01-01'\n  UNION ALL\n  SELECT date(m, '+1 month') FROM meses WHERE m < '2026-06-01'\n)\nSELECT m FROM meses;" },
        { t: "texto", html: "<p><b>Patrón 2: pivote.</b> Convertir filas en columnas con <code>CASE</code> dentro de una agregación.</p>" },
        { t: "ejemplo", sql: "SELECT c.categoria,\n       SUM(CASE WHEN p.fecha_hora LIKE '2026-10%' THEN 1 ELSE 0 END) AS octubre,\n       SUM(CASE WHEN p.fecha_hora LIKE '2026-11%' THEN 1 ELSE 0 END) AS noviembre\nFROM pedidos p JOIN comercios c ON c.id = p.comercio_id\nWHERE p.estado = 'entregado'\nGROUP BY c.categoria;" },
        { t: "texto", html: "<p><b>Patrón 3: huecos e islas.</b> Para encontrar rachas seguidas, resta dos numeraciones: <code>ROW_NUMBER()</code> de todas las filas menos <code>ROW_NUMBER()</code> de las que cumplen la condición. Dentro de una racha, esa resta es constante. Lo practicarás en el nivel 6.</p>" },
        { t: "reto", enunciado: "Pivote: por cada vehículo, cuenta los pedidos entregados de día (<code>dia</code>, hora menor que 18) y de noche (<code>noche</code>, hora 18 o más). Columnas: <code>vehiculo</code>, <code>dia</code>, <code>noche</code>. Ordena por vehículo.", solucion: "SELECT r.vehiculo,\n       SUM(CASE WHEN CAST(strftime('%H', p.fecha_hora) AS INTEGER) < 18 THEN 1 ELSE 0 END) AS dia,\n       SUM(CASE WHEN CAST(strftime('%H', p.fecha_hora) AS INTEGER) >= 18 THEN 1 ELSE 0 END) AS noche\nFROM pedidos p\nJOIN repartidores r ON r.id = p.repartidor_id\nWHERE p.estado = 'entregado'\nGROUP BY r.vehiculo\nORDER BY r.vehiculo;", orden: true, pista: "Une con repartidores, agrupa por vehículo y usa dos <code>SUM(CASE WHEN hora &lt; 18 THEN 1 ELSE 0 END)</code>." }
      ],
      practicar: 6
    }
  ];
  const api = { LECCIONES: L };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.PracticaLecciones = api;
})(typeof window !== "undefined" ? window : globalThis);
