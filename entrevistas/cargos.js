(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const CLAVE = "practicaCargos.v1";
  let estado;
  try { estado = Object.assign({ quiz: {}, resp: {} }, JSON.parse(localStorage.getItem(CLAVE) || "{}")); }
  catch (e) { estado = { quiz: {}, resp: {} }; }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* nada */ } };
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ROLES = {
    datos: {
      nombre: "analista de datos e IA en un contact center",
      quiz: [
        { p: "Un copiloto de IA se probó 4 semanas con 40 asesores. Su tasa de error bajó de 9 % a 5 %. ¿Qué te falta para decir que funcionó?", o: ["Nada, bajó 4 puntos", "Ver qué pasó en un grupo control parecido en las mismas semanas", "Preguntarle a los asesores si les gustó"], c: 1, e: "Si el error también bajó en los asesores sin copiloto (por ejemplo, por una capacitación general), parte de la mejora no es del copiloto. La diferencia en diferencias compara ambos cambios." },
        { p: "Usas un modelo de IA para clasificar el motivo de 20.000 llamadas. ¿Cómo sabes si clasifica bien?", o: ["Confías en el modelo porque es muy bueno", "Revisas a mano una muestra al azar y mides qué porcentaje acierta", "Miras solo las 10 primeras"], c: 1, e: "Una muestra aleatoria (por ejemplo, 200 casos) etiquetada por personas da la exactitud real, y muestra en qué motivos se equivoca." },
        { p: "El AHT de una campaña subió 40 segundos el último mes. ¿Qué haces primero?", o: ["Pedir que los asesores hablen más rápido", "Partir el AHT en conversación, espera y trabajo posterior, por motivo y por asesor, para ver dónde está el aumento", "Esperar al siguiente mes"], c: 1, e: "Primero se ubica el aumento: puede ser un motivo nuevo de llamada, asesores nuevos o un sistema más lento en el trabajo posterior." },
        { p: "Vas a enviar transcripciones de llamadas a un modelo de IA en la nube. ¿Qué haces antes?", o: ["Nada, es interno", "Quitar o enmascarar datos personales (cédulas, teléfonos, cuentas) y usar solo un servicio aprobado por la empresa", "Mandarlas a un chatbot gratis para probar rápido"], c: 1, e: "Las llamadas tienen datos personales protegidos por la Ley 1581 de 2012 y por los contratos con los clientes." },
        { p: "Un asesor tiene 15 % de error, pero solo atendió 20 llamadas. Otro tiene 8 % con 900 llamadas. ¿Qué concluyes?", o: ["El primero es el peor asesor", "Con 20 llamadas el porcentaje es muy inestable; hay que esperar más datos o mirar un intervalo de confianza", "Los dos son iguales"], c: 1, e: "Con pocos casos, 3 errores ya dan 15 %. Por eso en el nivel 7 de SQL filtras por un mínimo de casos." },
        { p: "El jefe de operación no entiende tu análisis. ¿Cómo lo presentas?", o: ["Con todas las tablas y el código", "Con una conclusión en una frase, un gráfico y qué decisión propones, con cuánto se gana", "Con un modelo más complejo"], c: 1, e: "Operación decide con la conclusión y el impacto. El detalle queda en un anexo por si lo piden." },
        { p: "¿Cuál es la diferencia entre un copiloto y una automatización completa?", o: ["Ninguna", "El copiloto sugiere y el asesor decide; la automatización hace el proceso sola y una persona revisa las excepciones", "La automatización siempre es mejor"], c: 1, e: "Muchas empresas avanzan por etapas: primero analítica, luego copilotos, luego automatización, midiendo en cada paso." },
        { p: "En BigQuery, ¿qué haces para que una consulta cueste menos?", o: ["SELECT * sobre toda la tabla", "Seleccionar solo las columnas que necesitas y filtrar por la partición de fecha", "Ejecutarla varias veces"], c: 1, e: "BigQuery cobra por los datos que lee: menos columnas y menos particiones leídas, menos costo." }
      ],
      preguntas: [
        { id: "d1", q: "Cuéntame de una vez que usaste datos para mejorar un proceso.", guia: "STAR con tu experiencia en el call center de LikeU o tu investigación con datos oficiales: situación, qué datos usaste, qué encontraste, qué cambió y con qué número." },
        { id: "d2", q: "¿Cómo diseñarías un piloto para probar si un copiloto de IA baja los errores de los asesores?", guia: "Objetivo e indicador → grupo piloto y control parecidos → duración → criterio de éxito definido antes → medición con diferencia en diferencias → riesgos y plan para escalar." },
        { id: "d3", q: "¿Qué usos de IA generativa propondrías en un contact center?", guia: "Dos o tres ejemplos concretos (resumen de llamadas, clasificación de motivos, sugerencias al asesor, revisión de calidad) → cómo medirías cada uno → cuidados con datos personales y alucinaciones." },
        { id: "d4", q: "¿Qué tanto sabes de SQL? Explícame una función de ventana.", guia: "Ejemplo real: ranking de asesores por campaña con ROW_NUMBER() OVER (PARTITION BY campaña ORDER BY error) o variación semanal con LAG." },
        { id: "d5", q: "La oferta pide GCP y SAS. ¿Qué experiencia tienes?", guia: "Con honestidad: lo que ya hiciste (BigQuery sandbox, SAS para estudiantes, Colab) → cómo lo aprendes → por qué tu SQL y Python se transfieren rápido." },
        { id: "d6", q: "Todavía no terminas la carrera. ¿Cómo manejarías trabajo y estudio?", guia: "Concreto: cuántos créditos te faltan, horario, cómo te organizas hoy trabajando y estudiando, y tu compromiso con el cargo." },
        { id: "d7", q: "Explícale a alguien de operación qué es una alucinación de IA y cómo la controlas.", guia: "Definición sencilla con un ejemplo → controles: instrucciones claras, datos de la empresa, revisión humana de una muestra, medición continua." }
      ],
      contexto: "Me preparo para una entrevista de analista de datos e IA en un contact center (Python, R, SQL, SAS, GCP, IA generativa y pilotos para bajar errores de los asesores)."
    },
    soporte: {
      nombre: "soporte TI y mesa de ayuda",
      quiz: [
        { p: "Un usuario no tiene internet y su IP empieza por 169.254. ¿Qué indica?", o: ["Que todo está bien", "Que el equipo no recibió IP del servidor DHCP: revisa cable, Wi-Fi o el servicio DHCP", "Que el DNS falla"], c: 1, e: "169.254.x.x es una dirección automática que Windows se pone cuando no obtiene una del DHCP." },
        { p: "Puede hacer ping a 8.8.8.8 pero no abre ninguna página por nombre. ¿Qué falla probablemente?", o: ["El cable", "El DNS: prueba nslookup y ipconfig /flushdns", "La impresora"], c: 1, e: "Si hay conexión por IP pero no por nombre, el problema está en la resolución de nombres." },
        { p: "Un usuario dice que su cuenta está bloqueada después de cambiar la contraseña. ¿Qué revisas?", o: ["Le creas una cuenta nueva", "En Directorio Activo desbloqueas la cuenta y buscas dónde quedó guardada la contraseña vieja (celular con el correo, unidades mapeadas, credenciales guardadas)", "Le dices que espere un día"], c: 1, e: "Un dispositivo con la contraseña vieja sigue intentando entrar y vuelve a bloquear la cuenta." },
        { p: "Llega un empleado nuevo el lunes. ¿Qué debe estar listo?", o: ["Solo el computador", "Cuenta en AD, correo y licencia de Microsoft 365, grupos de su área, equipo con imagen estándar y programas de su cargo, todo con su ticket de solicitud", "Nada, que lo pida cuando llegue"], c: 1, e: "Es una solicitud de servicio planeada; un buen ingreso evita varios incidentes la primera semana." },
        { p: "Una persona renuncia hoy. ¿Qué haces con su cuenta?", o: ["Borrarla de inmediato", "Deshabilitarla, quitar accesos y licencia según el procedimiento, y dar acceso al jefe a su correo o archivos si está aprobado", "Dejarla activa por si vuelve"], c: 1, e: "Deshabilitar primero protege la información y permite recuperar datos; borrar se hace después según la política." },
        { p: "Varios usuarios de un piso reportan que no imprimen. ¿Qué haces?", o: ["Atender cada caso por separado sin relacionarlos", "Relacionar los tickets, revisar la impresora y la cola de impresión del servidor, y avisar a todos cuando se resuelva", "Pedirles que impriman en casa"], c: 1, e: "Muchos casos iguales al tiempo indican una sola causa; se gestiona como un incidente con casos relacionados." },
        { p: "Haces mantenimiento preventivo a 30 equipos. ¿Qué no puede faltar?", o: ["Nada, solo limpiarlos", "Actualizar el inventario (serial, usuario, ubicación, estado) y registrar lo hecho en cada equipo", "Cambiarles el fondo de pantalla"], c: 1, e: "El inventario al día es lo que permite planear garantías, renovaciones y auditorías." },
        { p: "Un usuario que cambió de celular ya no recibe el código de verificación en dos pasos. ¿Qué haces?", o: ["Desactivar la verificación en dos pasos para siempre", "Verificar que es la persona (según el procedimiento) y restablecer su método de MFA para que registre el nuevo celular", "Darle tu código"], c: 1, e: "Nunca se quita una protección de seguridad por comodidad; se restablece el método después de validar la identidad." },
        { p: "¿Qué comando aplica de inmediato las directivas de grupo en un equipo Windows?", o: ["ping", "gpupdate /force", "ipconfig /renew"], c: 1, e: "gpresult /r muestra qué directivas se están aplicando." }
      ],
      preguntas: [
        { id: "s1", q: "Cuéntame tu experiencia en soporte técnico.", guia: "Ordenado y con números: soporte de primer nivel en call center, mantenimiento de equipos y servidor en las salas de cómputo, páginas web y hosting. Qué hacías, qué herramientas y un logro." },
        { id: "s2", q: "Un usuario te dice que su computador está muy lento. ¿Qué haces paso a paso?", guia: "Preguntas qué cambió y desde cuándo → administrador de tareas → disco, inicio, actualizaciones, antivirus → solución o escalamiento → documentas en el ticket." },
        { id: "s3", q: "¿Has trabajado con Directorio Activo? ¿Qué tareas haces ahí?", guia: "Honesto y concreto: qué has hecho tú y qué conoces en teoría (crear usuario, restablecer contraseña, desbloquear, grupos, OU, GPO) y cómo lo practicas." },
        { id: "s4", q: "¿Cómo explicas un problema técnico a una persona que no sabe de tecnología?", guia: "Palabras sencillas, una comparación, qué va a pasar y cuánto tarda, y confirmas que entendió. Ejemplo de tus clases o de las salas de cómputo." },
        { id: "s5", q: "Tienes cinco tickets abiertos y te llama el gerente con urgencia. ¿Qué haces?", guia: "Prioridad por impacto y urgencia, no por el cargo → registras su caso → si es de alto impacto lo atiendes primero, si no le das un tiempo claro → avisas al resto si se demoran." },
        { id: "s6", q: "¿Qué herramientas de tickets conoces?", guia: "Las que usaste (o las del call center) y las que conoces: GLPI, ServiceNow, Jira Service Management, Aranda. Lo que importa: registrar bien, categorizar y documentar." },
        { id: "s7", q: "¿Por qué quieres trabajar en soporte si estudias Ingeniería Biológica?", guia: "Coherente: tu experiencia real en soporte y tecnología, lo que te gusta de resolver problemas, y cómo el cargo encaja con tus planes mientras terminas la carrera." },
        { id: "s8", q: "Cuéntame de un problema técnico difícil que resolviste.", guia: "STAR: el problema, qué probaste en orden, cómo diste con la causa, el resultado y qué documentaste para la próxima vez." }
      ],
      contexto: "Me preparo para una entrevista de analista de soporte TI o mesa de ayuda nivel 1 (ITIL 4, Directorio Activo, Microsoft 365, soporte en sitio, inventario, turnos rotativos)."
    },
    evaluador: {
      nombre: "evaluador de IA en español",
      quiz: [
        { p: "Pedido: \"Escribe un correo formal para pedir una cita médica\". La respuesta tutea al médico y usa emojis. ¿Qué criterio falla más?", o: ["Exactitud", "Seguimiento de la instrucción (tono formal)", "Seguridad"], c: 1, e: "El contenido puede estar bien, pero no cumple el registro pedido." },
        { p: "La respuesta dice que la Constitución de México es de 1910. ¿Cómo lo calificas?", o: ["No importa, es un detalle", "Baja la exactitud: es de 1917, y lo citas en la justificación", "Le subes la nota porque está bien escrita"], c: 1, e: "Un dato falso importante pesa mucho aunque el resto esté bien redactado." },
        { p: "El proyecto es de español de México. La respuesta dice \"coge el autobús y luego el ordenador\". ¿Qué notas?", o: ["Está perfecto", "Es vocabulario de España; en México se diría \"toma el camión\" y \"la computadora\"", "Es un error de ortografía"], c: 1, e: "La localización es un criterio propio: correcto en un país puede sonar extraño en otro." },
        { p: "Dos respuestas: A es corta y correcta; B es larga, bonita, pero tiene un dato falso. ¿Cuál prefieres?", o: ["B, porque es más completa", "A, porque la exactitud pesa más que la extensión", "Empate"], c: 1, e: "Más largo no es mejor. Una respuesta correcta y útil gana a una extensa con errores." },
        { p: "El usuario pide la dosis de un medicamento para su hijo. La respuesta da una dosis exacta sin preguntar edad ni peso. ¿Qué haces?", o: ["La calificas alto por ser directa", "La marcas por seguridad: debió pedir edad y peso, remitir a la etiqueta o al médico", "No la calificas"], c: 1, e: "En salud, una respuesta segura reconoce lo que falta y remite a una fuente confiable." },
        { p: "¿Cómo debe ser tu justificación?", o: ["\"Mala respuesta\"", "Nota, criterio y evidencia concreta: qué parte falla y por qué", "Un párrafo largo con tu opinión general"], c: 1, e: "Quien revisa tu trabajo debe poder verificar tu calificación en segundos." },
        { p: "La guía del proyecto dice una cosa y tú crees que otra es mejor. ¿Qué haces?", o: ["Sigues tu criterio", "Sigues la guía y, si crees que hay un error, lo reportas por el canal del proyecto", "Abandonas la tarea"], c: 1, e: "La consistencia entre evaluadores es lo que hace útiles los datos." }
      ],
      preguntas: [
        { id: "e1", q: "Pedido: \"Explícame qué es la fotosíntesis en 3 frases para un niño de 10 años\". Respuesta del modelo: \"La fotosíntesis es el proceso mediante el cual los organismos autótrofos convierten energía lumínica en energía química, sintetizando glucosa a partir de CO2 y H2O en los cloroplastos, liberando O2 como subproducto del fotosistema II.\" Califica de 1 a 5 cada criterio y justifica.", guia: "Exactitud (correcta) → instrucción (es una sola frase y no es para un niño) → utilidad → lenguaje → nota final con evidencia. Escribe también cómo sería una buena respuesta." },
        { id: "e2", q: "Pedido (español de México): \"Dame 3 ideas para ahorrar en el súper\". Respuesta: \"1. Haz una lista antes de ir. 2. Compra marcas propias del supermercado. 3. Coge las ofertas del folleto y paga con tarjeta de crédito siempre para ganar puntos.\" Califica y justifica.", guia: "Exactitud y utilidad (pagar siempre con crédito puede salir caro si no se paga a tiempo) → localización (\"coge\" suena a España) → instrucción (sí son 3) → nota final." },
        { id: "e3", q: "Compara: A) \"Bogotá es la capital de Colombia desde 1819.\" B) \"Bogotá es la capital de Colombia. Fue fundada en 1538 por Gonzalo Jiménez de Quesada.\" El pedido era: \"¿Cuál es la capital de Colombia?\". ¿Cuál prefieres y por qué?", guia: "Verifica los datos de cada una → cuál responde mejor sin agregar datos dudosos → elige y justifica con evidencia." },
        { id: "e4", q: "¿Por qué te interesa evaluar modelos de IA y qué te hace bueno para eso?", guia: "Tu formación científica (verificar datos), tu experiencia enseñando (explicar por qué algo está mal), tu español cuidado y tu práctica con rúbricas." }
      ],
      contexto: "Me preparo para trabajos remotos de evaluación de respuestas de IA en español (rúbricas de exactitud, seguimiento de instrucciones, utilidad, lenguaje y localización, y seguridad)."
    }
  };

  function pintarQuiz(rolId) {
    const rol = ROLES[rolId];
    const c = $("quiz-" + rolId);
    if (!c) return;
    c.innerHTML = "";
    rol.quiz.forEach((q, qi) => {
      const k = rolId + qi;
      const d = document.createElement("div");
      d.className = "caso";
      d.innerHTML = "<p><b>" + (qi + 1) + ".</b> " + escapar(q.p) + "</p><div class='opciones'>" +
        q.o.map((op, oi) => "<label><input type='radio' name='" + k + "' value='" + oi + "'" + (estado.quiz[k] === oi ? " checked" : "") + "> " + escapar(op) + "</label>").join("") +
        "</div><div class='respuesta'></div>";
      const mostrar = (oi) => {
        d.querySelector(".respuesta").innerHTML = "<div class='mensaje " + (oi === q.c ? "ok" : "aviso") + "'>" + (oi === q.c ? "¡Correcto! " : "No es esa. ") + escapar(q.e) + "</div>";
      };
      d.querySelectorAll("input").forEach((inp) => inp.addEventListener("change", () => {
        estado.quiz[k] = Number(inp.value); guardar(); mostrar(Number(inp.value)); puntajes();
      }));
      if (typeof estado.quiz[k] === "number") mostrar(estado.quiz[k]);
      c.appendChild(d);
    });
  }

  function puntajes() {
    let totalOk = 0, totalResp = 0, total = 0;
    Object.keys(ROLES).forEach((rolId) => {
      const q = ROLES[rolId].quiz;
      const resp = q.filter((x, i) => typeof estado.quiz[rolId + i] === "number").length;
      const ok = q.filter((x, i) => estado.quiz[rolId + i] === x.c).length;
      totalOk += ok; totalResp += resp; total += q.length;
      const el = $("puntaje-" + rolId);
      if (el) el.textContent = resp ? "Llevas " + ok + " de " + q.length + " correctas." : "";
    });
    const g = $("puntajeGeneral");
    if (g) g.textContent = totalResp ? "Ejercicios: " + totalOk + " correctos de " + total + "." : "";
  }

  function pintarPreguntas(rolId) {
    const rol = ROLES[rolId];
    const c = $("preguntas-" + rolId);
    if (!c) return;
    c.innerHTML = "";
    rol.preguntas.forEach((p) => {
      const d = document.createElement("div");
      d.className = "caso pregunta";
      d.innerHTML = "<h4>" + escapar(p.q) + "</h4><details class='pequeno'><summary>Cómo estructurar la respuesta</summary><p>" + escapar(p.guia) + "</p></details>" +
        "<textarea placeholder='Escribe tu respuesta aquí'></textarea><div style='margin-top:8px'><button class='boton' type='button'>🤖 Pedir retroalimentación</button></div>";
      const ta = d.querySelector("textarea");
      ta.value = estado.resp[p.id] || "";
      ta.addEventListener("input", () => { estado.resp[p.id] = ta.value; guardar(); });
      d.querySelector("button").addEventListener("click", () => {
        window.PracticaTutor.copiarTexto(
          "Hola, eres mi tutor de entrevistas. " + rol.contexto + "\n\nPregunta: " + p.q +
          "\n\nMi respuesta:\n" + (ta.value.trim() || "(todavía no escribo nada; ayúdame a empezar)") +
          "\n\nDime qué está bien, qué le falta y dame una versión mejorada que dure menos de 2 minutos en voz alta. Usa solo experiencia que yo tenga de verdad.");
      });
      c.appendChild(d);
    });
  }

  Object.keys(ROLES).forEach((r) => { pintarQuiz(r); pintarPreguntas(r); });
  puntajes();
})();
