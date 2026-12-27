(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const CLAVE = "practicaEntrevistas.v1";
  let estado;
  try { estado = Object.assign({ plan: {}, quiz: {}, resp: {} }, JSON.parse(localStorage.getItem(CLAVE) || "{}")); }
  catch (e) { estado = { plan: {}, quiz: {}, resp: {} }; }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* nada */ } };
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- plan de 7 días ----------
  const PLAN = [
    "Día 1: SQL. Lecciones 5 y 6 (GROUP BY y JOIN) y ejercicios n7-01 y n7-02. Aprende el glosario AHT, FCR y CSAT.",
    "Día 2: SQL. Lecciones 9 y 10 (CTE y ventanas) y ejercicios n7-03, n7-04 y n7-08.",
    "Día 3: Pilotos. Lee la sección 6, resuelve n7-05 y los ejercicios 4 y 5 del cuaderno de Colab.",
    "Día 4: Python. Ejercicios 1, 2, 3 y 6 del cuaderno. Explica en voz alta qué variable pesa más en el modelo.",
    "Día 5: IA generativa y Google Cloud. Secciones 4 y 7. Activa el sandbox de BigQuery y corre una consulta.",
    "Día 6: Preguntas tipo. Escribe tus respuestas de la sección 8 y pide retroalimentación a tu tutor.",
    "Día 7: Ensayo. Responde en voz alta 5 preguntas (2 en inglés) con cronómetro de 2 minutos y repasa SAS (sección 5)."
  ];
  function pintarPlan() {
    const c = $("plan7");
    c.innerHTML = "";
    PLAN.forEach((t, i) => {
      const hecho = !!estado.plan[i];
      const d = document.createElement("label");
      d.className = "dia" + (hecho ? " hecho" : "");
      d.innerHTML = "<input type='checkbox'" + (hecho ? " checked" : "") + "><span>" + escapar(t) + "</span>";
      d.querySelector("input").addEventListener("change", (ev) => { estado.plan[i] = ev.target.checked; guardar(); pintarPlan(); });
      c.appendChild(d);
    });
  }

  // ---------- preguntas de selección ----------
  const QUIZ = {
    quizGcp: [
      { p: "En BigQuery, ¿por qué es mala idea escribir SELECT * sobre una tabla grande?", o: ["Porque da error", "Porque cobra por los datos que lee: traer todas las columnas cuesta más", "Porque es más lento de escribir"], c: 1, e: "BigQuery cobra por los bytes que procesa. Traer solo las columnas necesarias ahorra dinero." },
      { p: "¿Para qué sirve Vertex AI?", o: ["Para guardar hojas de cálculo", "Para entrenar, desplegar y usar modelos de IA en Google Cloud", "Para hacer videollamadas"], c: 1, e: "Vertex AI es la plataforma de IA de Google Cloud, donde también se usan los modelos Gemini." },
      { p: "¿Qué hace QUALIFY en BigQuery?", o: ["Filtra con el resultado de una función de ventana sin usar un CTE", "Ordena los resultados", "Crea una tabla"], c: 0, e: "Es como un WHERE para funciones de ventana: QUALIFY ROW_NUMBER() OVER (...) = 1." }
    ],
    quizPilotos: [
      { p: "El piloto bajó la tasa de error de 9,5 % a 4,7 %, y el grupo de control bajó de 10,3 % a 9,7 %. ¿Cuál es el efecto estimado del piloto?", o: ["−4,8 puntos porcentuales", "−4,2 puntos porcentuales", "−0,6 puntos porcentuales"], c: 1, e: "Diferencia en diferencias: (4,7 − 9,5) − (9,7 − 10,3) = −4,8 − (−0,6) = −4,2 pp." },
      { p: "El jefe eligió a sus 5 mejores asesores para probar el asistente de IA. ¿Cuál es el problema?", o: ["Ninguno", "Sesgo de selección: ya eran mejores, así que no sabes si mejoró por la IA", "Son muy pocos para usar SQL"], c: 1, e: "Para comparar bien, los grupos deben parecerse. Lo ideal es asignarlos al azar." },
      { p: "Una tasa pasó de 5 % a 10 %. ¿Cómo lo dices bien?", o: ["Subió 5 %", "Subió 5 puntos porcentuales, es decir, se duplicó (+100 %)", "Subió 10 %"], c: 1, e: "Puntos porcentuales para la resta de porcentajes; porcentaje para el cambio relativo." }
    ],
    quizIa: [
      { p: "¿Qué es RAG?", o: ["Un tipo de base de datos", "Buscar documentos relevantes y dárselos al modelo antes de responder, para que no invente", "Un modelo que solo habla inglés"], c: 1, e: "Retrieval-Augmented Generation: recuperar información y luego generar la respuesta con ella." },
      { p: "Un resumen automático de llamadas dice que el cliente pidió cancelar, pero en la grabación solo preguntó el precio. ¿Qué problema es?", o: ["Alucinación", "Latencia", "Sesgo de selección"], c: 0, e: "El modelo agregó algo que no ocurrió. Por eso se revisa una muestra con personas." },
      { p: "Antes de mandar transcripciones de clientes a un modelo de IA, ¿qué revisas primero?", o: ["El color de la interfaz", "La protección de datos personales: qué datos salen, a quién y con qué autorización", "Nada, es interno"], c: 1, e: "En Colombia la Ley 1581 de 2012 regula el tratamiento de datos personales." }
    ]
  };
  function pintarQuiz(id) {
    const c = $(id);
    c.innerHTML = "<h3>Comprueba</h3>";
    QUIZ[id].forEach((q, qi) => {
      const clave = id + "-" + qi;
      const d = document.createElement("div");
      d.className = "caso";
      d.innerHTML = "<p><b>" + (qi + 1) + ".</b> " + escapar(q.p) + "</p><div class='opciones'>" +
        q.o.map((op, oi) => "<label><input type='radio' name='" + clave + "' value='" + oi + "'" + (estado.quiz[clave] === oi ? " checked" : "") + "> " + escapar(op) + "</label>").join("") +
        "</div><div class='respuesta'></div>";
      const mostrar = (oi) => {
        d.querySelector(".respuesta").innerHTML = "<div class='mensaje " + (oi === q.c ? "ok" : "aviso") + "'>" + (oi === q.c ? "¡Correcto! " : "No es esa. ") + escapar(q.e) + "</div>";
      };
      d.querySelectorAll("input").forEach((inp) => inp.addEventListener("change", () => { estado.quiz[clave] = Number(inp.value); guardar(); mostrar(Number(inp.value)); }));
      if (typeof estado.quiz[clave] === "number") mostrar(estado.quiz[clave]);
      c.appendChild(d);
    });
  }

  // ---------- preguntas abiertas ----------
  const PREGUNTAS = [
    { id: "p1", q: "Cuéntame un proyecto de datos de principio a fin.", busca: "Que sepas tomar datos crudos, limpiarlos, analizarlos y sacar una conclusión útil.", guia: "Problema → de dónde salieron los datos → cómo los limpiaste y validaste → qué análisis hiciste → qué encontraste (con un número) → qué harías distinto." },
    { id: "p2", q: "¿Cómo usarías IA generativa para reducir los errores de los asesores?", busca: "Una idea concreta, cómo la medirías y qué riesgos ves.", guia: "Nombra el error más común → propone una herramienta (asistente con el guion, lista de datos obligatorios) → cómo la pondrías a prueba (piloto con control) → qué indicador miras → qué riesgo cuidas (datos personales, alucinaciones)." },
    { id: "p3", q: "¿Cómo medirías si un piloto funcionó?", busca: "Línea base, grupo de control, indicador definido antes y algo de significancia.", guia: "Indicador → antes y después → grupo de control → diferencia en diferencias → tamaño de muestra y prueba de hipótesis → decisión." },
    { id: "p4", q: "La tasa de error de una campaña subió 3 puntos este mes. ¿Qué haces?", busca: "Un método ordenado para investigar, no adivinar.", guia: "Confirmar que el dato está bien → partir por asesor, motivo, turno, antigüedad y fecha → buscar qué cambió (asesores nuevos, un proceso nuevo, una falla) → hablar con operación → proponer una acción y medirla." },
    { id: "p5", q: "Cuéntame de una vez que trabajaste con personas que no eran técnicas.", busca: "Que sepas explicar datos sin jerga y trabajar con operaciones.", guia: "STAR: situación con un equipo no técnico → qué necesitaban → cómo lo explicaste (gráfico simple, un número clave) → resultado." },
    { id: "p6", q: "¿Por qué quieres este cargo, si estudias una carrera distinta?", busca: "Coherencia: que tu perfil sí encaja.", guia: "Lo que tienen en común (análisis de datos con método científico, diseño de experimentos, estadística) → experiencia relacionada → qué aportas distinto." },
    { id: "p7", q: "No tienes todos los semestres o una herramienta que pedimos. ¿Por qué deberíamos elegirte?", busca: "Honestidad y un plan para cubrir la brecha.", guia: "Reconoce la brecha sin excusas → lo que sí tienes que compensa → qué estás haciendo ya para cubrirla (curso, práctica) → en cuánto tiempo." },
    { id: "p8", q: "Explícale a un jefe de operaciones qué es un modelo de regresión logística.", busca: "Que traduzcas lo técnico a lenguaje de negocio.", guia: "Para qué sirve (estimar la probabilidad de que algo pase, como un error) → con qué datos → cómo se usa (priorizar llamadas para revisar) → su límite (no explica causas)." }
  ];
  const INGLES = [
    { id: "e1", q: "Tell me about yourself.", guia: "Who you are (studies, city) → relevant experience → why this role. 4 to 6 sentences." },
    { id: "e2", q: "Describe a data project you are proud of.", guia: "Problem → data sources → what you did → result with a number." },
    { id: "e3", q: "What tools do you use for data analysis?", guia: "SQL, Python (pandas), R, Excel → one example of each." },
    { id: "e4", q: "How would you explain a complex result to a non-technical manager?", guia: "Start with the conclusion → one simple chart → what action to take." },
    { id: "e5", q: "Why do you want to work here?", guia: "Something specific about the company → how your skills fit → what you want to learn." },
    { id: "e6", q: "What is your biggest weakness?", guia: "A real one that does not block the job → what you are doing to improve it." }
  ];
  const MESA = [
    { id: "m1", q: "Un usuario dice que no tiene internet. ¿Qué haces?", guia: "¿Solo él o varios? → cable o wifi conectado → reiniciar el equipo y el adaptador → ipconfig (¿tiene IP?) → probar otra página o ping → si son varios usuarios, escalar como incidente de red → documentar." },
    { id: "m2", q: "Llegan al mismo tiempo: la impresora del gerente falla y el correo no funciona para toda una sede. ¿Qué atiendes primero?", guia: "El correo de la sede: más impacto. Avisas al gerente que vas en camino o le das una alternativa (otra impresora) y documentas las dos." },
    { id: "m3", q: "Un usuario está molesto porque es la tercera vez que falla lo mismo. ¿Cómo lo manejas?", guia: "Escuchar sin interrumpir → reconocer la molestia → revisar el historial del ticket → resolver o escalar con prioridad → proponer revisar la causa de fondo → hacer seguimiento." },
    { id: "m4", q: "Cuéntame de una vez que resolviste un problema técnico difícil.", guia: "STAR, con un ejemplo real de mantenimiento de equipos o software: qué fallaba, cómo aislaste la causa, cómo lo resolviste y qué documentaste." }
  ];
  function pintarPreguntas(contId, lista, materia) {
    const c = $(contId);
    c.innerHTML = "";
    lista.forEach((p) => {
      const d = document.createElement("div");
      d.className = "caso pregunta";
      d.innerHTML = "<h4>" + escapar(p.q) + "</h4>" +
        (p.busca ? "<p class='pequeno'><b>Qué buscan:</b> " + escapar(p.busca) + "</p>" : "") +
        "<details class='pequeno'><summary>Cómo estructurar la respuesta</summary><p>" + escapar(p.guia) + "</p></details>" +
        "<textarea placeholder='Escribe tu respuesta aquí'></textarea>" +
        "<div style='display:flex;gap:8px;flex-wrap:wrap;margin-top:8px'><button class='boton' type='button'>🤖 Pedir retroalimentación</button><span class='pequeno contador'></span></div>";
      const ta = d.querySelector("textarea");
      ta.value = estado.resp[p.id] || "";
      const contar = () => {
        const palabras = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
        d.querySelector(".contador").textContent = palabras ? palabras + " palabras, unos " + Math.max(1, Math.round(palabras / 2.3)) + " segundos en voz alta" : "";
      };
      ta.addEventListener("input", () => { estado.resp[p.id] = ta.value; guardar(); contar(); });
      contar();
      d.querySelector("button").addEventListener("click", () => {
        window.PracticaTutor.copiarTexto(
          "Hola, eres mi tutor para " + materia + ". Me estoy preparando para una entrevista.\n\n" +
          "Pregunta: " + p.q + "\n" + (p.busca ? "Lo que buscan: " + p.busca + "\n" : "") +
          "\nMi respuesta:\n" + (ta.value.trim() || "(todavía no escribo nada; ayúdame a empezar)") +
          "\n\nDame retroalimentación concreta: qué está bien, qué falta, y una versión mejorada que suene natural y dure menos de 2 minutos en voz alta.");
      });
      c.appendChild(d);
    });
  }

  pintarPlan();
  Object.keys(QUIZ).forEach(pintarQuiz);
  pintarPreguntas("listaPreguntas", PREGUNTAS, "entrevistas de analista de datos e IA");
  pintarPreguntas("listaIngles", INGLES, "entrevistas en inglés (corrígeme el inglés también)");
  pintarPreguntas("listaMesa", MESA, "entrevistas de mesa de ayuda");
})();
