(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const CLAVE = "practicaItil.v1";
  let estado;
  try { estado = Object.assign({ quiz: {}, resp: {} }, JSON.parse(localStorage.getItem(CLAVE) || "{}")); }
  catch (e) { estado = { quiz: {}, resp: {} }; }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* nada */ } };
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const QUIZ = [
    { p: "Un usuario pide que le instalen un programa que está en el catálogo aprobado. ¿Qué es?", o: ["Un incidente", "Una solicitud de servicio", "Un problema"], c: 1, e: "No es una falla: es un pedido previsto en el servicio, y suele ser un cambio estándar." },
    { p: "Cada lunes 20 personas reportan que el sistema de nómina está lento. ¿Qué haces además de atender los incidentes?", o: ["Nada más, cerrar los tickets", "Registrar un problema para buscar la causa de fondo", "Pedir que no reporten los lunes"], c: 1, e: "Incidentes repetidos con el mismo síntoma apuntan a un problema que hay que analizar." },
    { p: "Se cae el correo para toda una sede en horario laboral. ¿Qué prioridad tiene en una matriz típica?", o: ["P1 crítica: impacto alto y urgencia alta", "P3 media", "P4 baja"], c: 0, e: "Afecta a muchas personas y se necesita ya: impacto alto × urgencia alta." },
    { p: "¿Cuál es la diferencia entre SLA y OLA?", o: ["Son lo mismo", "El SLA es con el cliente; la OLA es entre equipos internos de TI", "El SLA es con un proveedor externo"], c: 1, e: "El contrato con un proveedor externo es el UC (contrato de soporte)." },
    { p: "Pasas un caso al jefe de la mesa porque está a punto de incumplir el SLA. ¿Qué tipo de escalamiento es?", o: ["Funcional", "Jerárquico", "Shift-left"], c: 1, e: "Funcional es pasarlo a alguien con más conocimiento técnico; jerárquico es avisar a la cadena de mando." },
    { p: "Se descubrió una vulnerabilidad grave y hay que aplicar un parche hoy mismo. ¿Qué tipo de cambio es?", o: ["Estándar", "Normal", "De emergencia"], c: 2, e: "Tiene autorización acelerada porque el riesgo de esperar es mayor." },
    { p: "¿Qué es un error conocido?", o: ["Un error del usuario", "Un problema con la causa identificada que aún no se corrige, normalmente con una solución temporal", "Un incidente cerrado"], c: 1, e: "Se documenta en la base de conocimiento para que el nivel 1 aplique la solución temporal." },
    { p: "¿Cuál de estos es uno de los 7 principios guía de ITIL 4?", o: ["Automatizar todo desde el inicio", "Comenzar donde se está", "Escalar siempre al nivel 3"], c: 1, e: "Los otros: enfocarse en el valor, avanzar de forma iterativa, colaborar, pensar holísticamente, mantenerlo simple, optimizar y automatizar." },
    { p: "Cerraste un ticket sin confirmar con el usuario y él lo reabrió. ¿Qué indicador empeora?", o: ["Tasa de reapertura", "Backlog de cambios", "Disponibilidad del servidor"], c: 0, e: "Por eso el ciclo del ticket incluye confirmar la solución con el usuario antes de cerrar." }
  ];
  function pintarQuiz() {
    const c = $("quizItil");
    c.innerHTML = "";
    QUIZ.forEach((q, qi) => {
      const d = document.createElement("div");
      d.className = "caso";
      d.innerHTML = "<p><b>" + (qi + 1) + ".</b> " + escapar(q.p) + "</p><div class='opciones'>" +
        q.o.map((op, oi) => "<label><input type='radio' name='q" + qi + "' value='" + oi + "'" + (estado.quiz[qi] === oi ? " checked" : "") + "> " + escapar(op) + "</label>").join("") +
        "</div><div class='respuesta'></div>";
      const mostrar = (oi) => {
        d.querySelector(".respuesta").innerHTML = "<div class='mensaje " + (oi === q.c ? "ok" : "aviso") + "'>" + (oi === q.c ? "¡Correcto! " : "No es esa. ") + escapar(q.e) + "</div>";
      };
      d.querySelectorAll("input").forEach((inp) => inp.addEventListener("change", () => { estado.quiz[qi] = Number(inp.value); guardar(); mostrar(Number(inp.value)); puntaje(); }));
      if (typeof estado.quiz[qi] === "number") mostrar(estado.quiz[qi]);
      c.appendChild(d);
    });
    puntaje();
  }
  function puntaje() {
    const resp = QUIZ.filter((q, i) => typeof estado.quiz[i] === "number");
    const ok = QUIZ.filter((q, i) => estado.quiz[i] === q.c).length;
    $("puntaje").textContent = resp.length ? "Llevas " + ok + " de " + QUIZ.length + " correctas." : "";
  }

  const PREGUNTAS = [
    { id: "i1", q: "¿Cuál es la diferencia entre un incidente y un problema? Dame un ejemplo.", guia: "Definición de cada uno en una frase → un ejemplo donde varios incidentes llevan a un problema → qué haces tú en cada caso." },
    { id: "i2", q: "¿Cómo priorizas los tickets cuando llegan varios al mismo tiempo?", guia: "Impacto × urgencia → SLA de cada prioridad → ejemplo concreto → comunicas al usuario que espera cuándo lo atiendes." },
    { id: "i3", q: "Recorre el ciclo de vida de un ticket desde que llega hasta que se cierra.", guia: "Registrar → clasificar y priorizar → diagnosticar → resolver o escalar → confirmar con el usuario → documentar y cerrar." },
    { id: "i4", q: "¿Cuándo escalas un caso y cómo lo haces?", guia: "Cuando no lo resuelves en nivel 1 o se acerca el límite del SLA → funcional o jerárquico → qué información dejas en el ticket para que el nivel 2 no empiece de cero." },
    { id: "i5", q: "Un usuario te pide que le instales un programa que no está autorizado. ¿Qué haces?", guia: "No lo instalas → explicas por qué (seguridad, licencias, gestión de cambios) → le ofreces el camino formal (solicitud o cambio con aprobación) → documentas." },
    { id: "i6", q: "¿Qué harías si notas que el mismo error se repite en muchos tickets?", guia: "Agrupar los casos con datos (consulta o filtro en la herramienta) → registrar un problema → proponer un artículo en la base de conocimiento con la solución temporal → hacer seguimiento." },
    { id: "i7", q: "Cuéntame de una vez que atendiste a un usuario difícil o molesto.", guia: "STAR: situación → escuchaste sin interrumpir → reconociste la molestia → resolviste o diste un tiempo claro → resultado." },
    { id: "i8", q: "¿Tienes disponibilidad para turnos rotativos, fines de semana o festivos?", guia: "Responde con la verdad y concreto: qué turnos puedes, desde cuándo y si hay algo que debas avisar (por ejemplo, horario de clases)." }
  ];
  function pintarPreguntas() {
    const c = $("listaPreguntas");
    c.innerHTML = "";
    PREGUNTAS.forEach((p) => {
      const d = document.createElement("div");
      d.className = "caso pregunta";
      d.innerHTML = "<h4>" + escapar(p.q) + "</h4><details class='pequeno'><summary>Cómo estructurar la respuesta</summary><p>" + escapar(p.guia) + "</p></details>" +
        "<textarea placeholder='Escribe tu respuesta aquí'></textarea><div style='margin-top:8px'><button class='boton' type='button'>🤖 Pedir retroalimentación</button></div>";
      const ta = d.querySelector("textarea");
      ta.value = estado.resp[p.id] || "";
      ta.addEventListener("input", () => { estado.resp[p.id] = ta.value; guardar(); });
      d.querySelector("button").addEventListener("click", () => {
        window.PracticaTutor.copiarTexto(
          "Hola, eres mi tutor para entrevistas de mesa de ayuda y soporte TI con ITIL 4.\n\nPregunta: " + p.q +
          "\n\nMi respuesta:\n" + (ta.value.trim() || "(todavía no escribo nada; ayúdame a empezar)") +
          "\n\nDime si uso bien los conceptos de ITIL, qué le falta y dame una versión mejorada que dure menos de 2 minutos en voz alta.");
      });
      c.appendChild(d);
    });
  }
  pintarQuiz();
  pintarPreguntas();
})();
