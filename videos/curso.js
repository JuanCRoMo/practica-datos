(function () {
  "use strict";
  const MODULOS = [
    {
      id: "m1", titulo: "Cómo funciona un generador de video con IA", minutos: 15, reto: "r1",
      html: "<p>Los generadores de video actuales (Veo, Seedance, Kling, Hailuo, Runway) aprenden de millones de videos con su descripción. Cuando escribes un prompt, el modelo parte de \"ruido\" y lo va limpiando, cuadro a cuadro, hasta que la imagen se parece a lo que pediste. A ese proceso se le llama <b>difusión</b>.</p>" +
        "<p>Hay dos formas de empezar:</p><ul><li><b>Texto a video:</b> solo describes la escena.</li><li><b>Imagen a video:</b> das una imagen inicial y el modelo la anima. Sirve para mantener un personaje o un lugar igual en varios clips.</li></ul>" +
        "<p>Por cómo funcionan, tienen límites que debes conocer para evaluar:</p><ul><li>Clips cortos (normalmente de 4 a 10 segundos).</li><li>Cada generación sale distinta, aunque uses el mismo prompt. Por eso se generan varias versiones y se elige la mejor.</li><li>Fallan seguido en manos, texto escrito, conteo de objetos y física (líquidos, choques, cosas que pasan a través de otras).</li><li>Cada clip gasta créditos, así que conviene pensar el prompt antes de generar.</li></ul>",
      preguntas: [
        { p: "Generaste un clip con un prompt y salió mal. Lo vuelves a generar con el mismo prompt exacto. ¿Qué pasa?", o: ["Sale idéntico, siempre", "Sale una versión distinta", "La herramienta da error"], c: 1, e: "Cada generación parte de ruido aleatorio, así que el resultado cambia. Por eso se suelen generar 2 o 3 versiones." },
        { p: "Quieres que el mismo personaje aparezca en dos clips. ¿Qué modo ayuda más?", o: ["Texto a video con un prompt más largo", "Imagen a video, partiendo de la misma imagen", "Subir la resolución"], c: 1, e: "Partir de la misma imagen le da al modelo una referencia fija de la cara, la ropa y el lugar." }
      ]
    },
    {
      id: "m2", titulo: "Anatomía de un buen prompt", minutos: 20, reto: "r1",
      html: "<p>Un prompt de video funciona mejor cuando describe, en este orden:</p><ol><li><b>Sujeto:</b> quién o qué (una técnica de laboratorio de bata azul).</li><li><b>Acción:</b> qué hace, <b>una sola acción</b> por clip (pipetea un líquido transparente).</li><li><b>Escenario:</b> dónde (laboratorio universitario con mesones blancos).</li><li><b>Cámara:</b> plano y movimiento (primer plano, cámara fija).</li><li><b>Luz y ambiente:</b> (luz blanca de tubo, ambiente tranquilo).</li><li><b>Estilo:</b> (video realista, documental).</li></ol>" +
        "<p><b>Consejos:</b></p><ul><li>Sé concreto: \"tres vasos de vidrio\" en vez de \"unos vasos\".</li><li>Evita negaciones como \"sin personas\": muchos modelos entienden mal el \"no\". Describe lo que sí quieres ver.</li><li>No metas dos escenas en un clip. Si hay un cambio de lugar, son dos clips.</li><li>Muchos modelos entienden español. Si uno falla, prueba el mismo prompt en inglés y compara: eso también es evaluación.</li><li>Cambia <b>una cosa a la vez</b> entre versiones, para saber qué causó la mejora.</li></ul>",
      preguntas: [
        { p: "¿Cuál prompt es mejor para un clip de 6 segundos?", o: ["Una persona hace vino, lo embotella, lo vende y lo celebra con amigos", "Primer plano de manos que vierten jugo de mora en un frasco de vidrio con trampa de aire, cámara fija, luz cálida de cocina, estilo realista", "Video bonito de vino casero"], c: 1, e: "Tiene sujeto, una sola acción, escenario, cámara, luz y estilo. La primera opción mete cuatro escenas en 6 segundos y la tercera no dice nada concreto." },
        { p: "Quieres una calle vacía. ¿Qué escribes?", o: ["Calle sin gente, sin carros, sin nadie", "Calle empinada de barrio al amanecer, vacía y silenciosa, solo faroles encendidos", "Calle, no poner personas"], c: 1, e: "Describe lo que sí quieres ver. Las negaciones suelen fallar porque la palabra \"gente\" o \"carros\" igual aparece en el prompt." }
      ]
    },
    {
      id: "m3", titulo: "Lenguaje de cámara y luz", minutos: 20, reto: "r3",
      html: "<p>Saber estos nombres te deja pedir exactamente lo que quieres y, como evaluador, decir con precisión qué falló.</p>" +
        "<p><b>Planos</b> (qué tanto se ve):</p><ul><li><b>Plano general:</b> el lugar completo, las personas se ven pequeñas.</li><li><b>Plano medio:</b> una persona de la cintura para arriba.</li><li><b>Primer plano:</b> la cara o un objeto que llena la pantalla.</li><li><b>Plano detalle:</b> algo muy pequeño (una gota en un hongo).</li></ul>" +
        "<p><b>Movimientos:</b> cámara fija; <b>paneo</b> (gira a izquierda o derecha sin moverse de sitio); <b>travelling o dolly</b> (la cámara se desplaza, por ejemplo <i>dolly in</i> = se acerca); <b>grúa o dron</b> (sube o baja); <b>cámara en mano</b> (con leve temblor).</p>" +
        "<p><b>Ángulos:</b> <b>picado</b> (desde arriba, el sujeto se ve pequeño), <b>contrapicado</b> (desde abajo, se ve imponente), <b>cenital</b> (justo desde arriba).</p>" +
        "<p><b>Luz:</b> hora dorada (atardecer cálido), contraluz (la luz detrás del sujeto), luz suave (sombras difusas, día nublado) y luz dura (sombras marcadas, sol de mediodía).</p>",
      preguntas: [
        { p: "Pediste \"dolly in lento\" y la cámara gira hacia la derecha sin acercarse. ¿Cómo lo reportas?", o: ["El video está bien", "No respetó el movimiento pedido: hizo un paneo en vez de acercarse", "La luz es mala"], c: 1, e: "Un paneo es girar sin desplazarse. Un dolly in es acercarse. Nombrar la diferencia hace tu evaluación útil." },
        { p: "Un tanque de agua visto justo desde arriba, como un mapa, es un plano…", o: ["Contrapicado", "Cenital", "Medio"], c: 1, e: "Cenital es la cámara justo encima, mirando hacia abajo." }
      ]
    },
    {
      id: "m4", titulo: "Errores típicos que debes cazar", minutos: 20, reto: "r4",
      html: "<p>Este es el catálogo que revisa un evaluador. Mira cada clip al menos dos veces: una completa y otra cuadro a cuadro en las partes difíciles.</p><ul>" +
        "<li><b>Deformación (morphing):</b> un objeto cambia de forma o se funde con otro.</li>" +
        "<li><b>Anatomía:</b> dedos de más o de menos, brazos que se doblan mal, caras que cambian.</li>" +
        "<li><b>Física:</b> líquidos que suben, objetos que atraviesan otros, sombras que no siguen la luz.</li>" +
        "<li><b>Continuidad:</b> algo aparece o desaparece sin razón; la ropa o el peinado cambian.</li>" +
        "<li><b>Texto en pantalla:</b> letras deformadas, palabras mal escritas, tildes que faltan.</li>" +
        "<li><b>Parpadeo (flicker):</b> la imagen tiembla o cambia de brillo entre cuadros.</li>" +
        "<li><b>Conteo:</b> pediste tres vasos y hay cuatro.</li>" +
        "<li><b>Audio:</b> la boca no coincide con la voz, ruidos raros, palabras inventadas.</li></ul>" +
        "<p>Anota siempre el <b>segundo exacto</b> y describe el error en una frase: \"0:04 – el frasco se fusiona con la mano izquierda\".</p>",
      preguntas: [
        { p: "En el segundo 3 la persona tiene el pelo corto y en el segundo 5 lo tiene largo. ¿Qué tipo de error es?", o: ["Parpadeo", "Continuidad", "Física"], c: 1, e: "Un rasgo que cambia sin razón dentro del mismo clip es un error de continuidad (o de coherencia en el tiempo)." },
        { p: "¿Cuál es la mejor forma de reportar un error?", o: ["El video se ve raro", "0:04 – la mano derecha tiene seis dedos al tomar el frasco", "Mala calidad, 2 de 5"], c: 1, e: "El segundo exacto más una descripción concreta deja que cualquiera verifique tu evaluación." }
      ]
    },
    {
      id: "m5", titulo: "Cómo trabaja un evaluador de contenido con IA", minutos: 20, reto: "r2",
      html: "<p>En estos trabajos (a veces llamados evaluación, anotación o calificación de IA) te dan <b>lineamientos</b>: un documento que dice qué cuenta como bueno o malo. Tu trabajo no es opinar si el video te gusta, sino aplicar esos lineamientos igual cada vez.</p><ul>" +
        "<li><b>Lee los lineamientos completos</b> antes de empezar y vuelve a ellos cuando dudes.</li>" +
        "<li><b>Sé consistente:</b> dos videos con el mismo error deben recibir la misma nota.</li>" +
        "<li><b>Justifica con evidencia:</b> segundo exacto, qué se ve y qué regla incumple.</li>" +
        "<li><b>Comparaciones A contra B:</b> muchas tareas piden elegir el mejor de dos y explicar por qué en una o dos frases.</li>" +
        "<li><b>Calibración:</b> al inicio te comparan con respuestas de referencia; acepta la corrección y ajusta.</li>" +
        "<li><b>Calidad antes que velocidad:</b> las plataformas revisan una parte de tus tareas y te sacan si bajas de cierto nivel.</li>" +
        "<li><b>Confidencialidad:</b> no compartas el material que evalúas fuera de la plataforma.</li></ul>",
      preguntas: [
        { p: "Un video te parece feo, pero cumple todos los puntos de los lineamientos. ¿Qué nota le das?", o: ["Baja, porque no me gusta", "La que dicen los lineamientos, aunque no me guste", "Lo salto"], c: 1, e: "La evaluación se basa en los lineamientos, no en el gusto personal. Eso es lo que hace útiles los datos." },
        { p: "¿Qué es una buena justificación en una comparación A contra B?", o: ["Me gusta más el B", "El B es mejor: respeta el plano medio pedido y no tiene errores de manos; el A deforma la taza en 0:03", "Los dos son iguales"], c: 1, e: "Nombra los criterios, da evidencia con tiempo y es corta." }
      ]
    },
    {
      id: "m6", titulo: "Escribir y evaluar descripciones en español", minutos: 20, reto: "r7",
      html: "<p>Una descripción (caption) le cuenta a alguien que no ve el video lo que pasa en él. Una buena descripción es:</p><ul>" +
        "<li><b>Fiel:</b> solo lo que se ve. Nada de \"en Medellín\" si no hay nada que lo muestre.</li>" +
        "<li><b>Completa:</b> sujeto, acción, lugar y los detalles importantes (número, color, cambios).</li>" +
        "<li><b>En orden:</b> si pasan varias cosas, en el orden en que ocurren.</li>" +
        "<li><b>Neutra:</b> no supone género, edad, profesión ni emociones que no se ven con claridad (\"una persona\" en vez de \"una científica\").</li>" +
        "<li><b>Bien escrita:</b> ortografía, tildes, concordancia y un español natural, no traducido palabra por palabra.</li></ul>" +
        "<p>Los cuatro problemas que más vas a ver son: <b>omitir</b> lo importante, <b>inventar</b> (alucinar) detalles, <b>describir mal</b> algo que sí está (color, número, acción) y <b>errores de lengua</b>. Practica con los 6 casos de la sección 3 de la página de práctica.</p>",
      preguntas: [
        { p: "El video muestra a alguien con bata y guantes en un laboratorio. ¿Qué descripción es más neutra?", o: ["Una científica trabaja feliz", "Una persona con bata y guantes trabaja en un laboratorio", "Un médico atiende pacientes"], c: 1, e: "No se sabe el género, la profesión exacta ni si está feliz. Describe lo que se ve." },
        { p: "\"El niño da una patada a la pelota y la pelota va fuera del marco\". ¿Cuál es el problema principal?", o: ["Inventa algo", "Suena traducido del inglés", "Omite al niño"], c: 1, e: "Es correcta pero es un calco. Más natural: \"El niño patea el balón, que sale del cuadro\"." }
      ]
    },
    {
      id: "m7", titulo: "Música y voz con IA", minutos: 20, reto: "r8",
      html: "<p>Herramientas como Suno crean canciones completas con letra y voz. Para practicar:</p><ul>" +
        "<li>Escribe tu propia letra o deja que la herramienta la proponga, y marca las partes con etiquetas como <code>[Verso]</code> y <code>[Coro]</code>.</li>" +
        "<li>Describe el estilo en pocas palabras: género, ritmo, voz e instrumentos (\"cumbia lenta, voz masculina suave, acordeón\").</li></ul>" +
        "<p>Al evaluar audio en español, revisa:</p><ul>" +
        "<li><b>Dicción:</b> ¿se entienden las palabras? ¿Pronuncia bien la ñ y la rr?</li>" +
        "<li><b>Acentuación:</b> que la sílaba fuerte de cada palabra caiga en el tiempo fuerte de la música (\"fer-men-TAR\", no \"FER-men-tar\").</li>" +
        "<li><b>Palabras inventadas</b> o sílabas cortadas.</li>" +
        "<li><b>Calidad del sonido:</b> ruidos metálicos, voz que se corta, final abrupto.</li></ul>" +
        "<p><b>Derechos:</b> en el plan gratis de Suno las canciones son para uso personal, no comercial. En tu portafolio dilo así.</p>",
      preguntas: [
        { p: "La canción canta \"FER-men-tar\" con la fuerza en la primera sílaba. ¿Qué criterio falla?", o: ["Calidad del sonido", "Acentuación de la palabra frente a la música", "Ninguno"], c: 1, e: "En español la palabra es aguda (fer-men-TAR). Si la música pone la fuerza en otra sílaba, suena extraño." },
        { p: "¿Puedes vender una canción hecha en el plan gratis de Suno?", o: ["Sí, sin problema", "No, en el plan gratis es para uso personal", "Solo si la subes a YouTube"], c: 1, e: "Según las fuentes revisadas en diciembre de 2026, el plan gratis es solo para uso personal y no comercial." }
      ]
    },
    {
      id: "m8", titulo: "Ética, derechos y portafolio", minutos: 15, reto: "r10",
      html: "<ul><li><b>Personas reales:</b> no generes caras ni voces de personas reales sin su permiso. Es una de las reglas más estrictas en todas las plataformas.</li>" +
        "<li><b>Transparencia:</b> di siempre que el contenido es generado con IA. Algunas herramientas ya agregan marcas invisibles (como SynthID en Google) o visibles.</li>" +
        "<li><b>Términos de uso:</b> cada herramienta dice qué puedes hacer con lo que generas. Léelos antes de usar algo con fines comerciales.</li>" +
        "<li><b>Portafolio honesto:</b> muestra procesos, errores y cómo los corregiste. Di desde cuándo usas cada herramienta en vez de inventar años de experiencia.</li></ul>" +
        "<p>Cuando termines los 10 retos de la página de práctica, tendrás material real para mostrar en una postulación como evaluador de video con IA.</p>",
      preguntas: [
        { p: "¿Qué es lo más convincente en un portafolio para un puesto de evaluador?", o: ["Solo los videos más bonitos", "Tus evaluaciones escritas: errores con su segundo, qué cambiaste y por qué", "Decir que tienes 3 años de experiencia"], c: 1, e: "El puesto es evaluar. Mostrar cómo evalúas es la mejor prueba." },
        { p: "¿Puedes generar un video con la cara de un compañero para tu portafolio sin preguntarle?", o: ["Sí, si es para practicar", "No, necesitas su permiso", "Sí, si no lo publicas"], c: 1, e: "Usar la cara o la voz de una persona real requiere su permiso, y muchas herramientas lo prohíben por completo." }
      ]
    }
  ];

  const $ = (id) => document.getElementById(id);
  const CLAVE = "practicaVideos.curso.v1";
  let estado;
  try { estado = Object.assign({ actual: MODULOS[0].id, hechos: {}, respuestas: {} }, JSON.parse(localStorage.getItem(CLAVE) || "{}")); }
  catch (e) { estado = { actual: MODULOS[0].id, hechos: {}, respuestas: {} }; }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* nada */ } };
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function pintarLista() {
    const nav = $("listaModulos");
    nav.innerHTML = "";
    MODULOS.forEach((m, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "item" + (estado.actual === m.id ? " activo" : "");
      b.innerHTML = "<span>" + (estado.hechos[m.id] ? "✅" : "○") + "</span><span>" + (i + 1) + ". " + escapar(m.titulo) + "</span>";
      b.addEventListener("click", () => { abrir(m.id); window.scrollTo({ top: 0, behavior: "smooth" }); });
      nav.appendChild(b);
    });
    const n = MODULOS.filter((m) => estado.hechos[m.id]).length;
    $("progresoTexto").textContent = n + " de " + MODULOS.length;
    $("progresoBarra").style.width = (100 * n / MODULOS.length) + "%";
  }

  function abrir(id) {
    estado.actual = id;
    guardar();
    history.replaceState(null, "", "#" + id);
    const idx = MODULOS.findIndex((m) => m.id === id);
    const m = MODULOS[idx];
    const art = $("modulo");
    art.innerHTML = "<div class='titulo-ejercicio'><span class='etiqueta'>Módulo " + (idx + 1) + " de " + MODULOS.length + "</span><span class='etiqueta'>⏱ " + m.minutos + " min</span>" +
      (estado.hechos[m.id] ? "<span class='estado'>✅ Completo</span>" : "") + "</div><h2>" + escapar(m.titulo) + "</h2><div class='contenido'>" + m.html + "</div>" +
      "<h3>✍️ Comprueba lo que aprendiste</h3><div id='preguntas'></div>" +
      "<div class='acciones' style='display:flex;gap:8px;flex-wrap:wrap;margin-top:12px'>" +
      "<a class='boton' href='./#retos'>🎬 Practicar: reto relacionado</a>" +
      "<button class='boton' type='button' id='btnTutor'>🤖 Preguntar a mi tutor</button></div>" +
      "<div class='navegacion' style='display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:18px' id='navMod'></div>";
    const cont = $("preguntas");
    m.preguntas.forEach((q, qi) => {
      const clave = m.id + "-" + qi;
      const div = document.createElement("div");
      div.className = "caso";
      div.innerHTML = "<p><b>" + (qi + 1) + ".</b> " + escapar(q.p) + "</p><div class='opciones'>" +
        q.o.map((op, oi) => "<label><input type='radio' name='" + clave + "' value='" + oi + "'" + (estado.respuestas[clave] === oi ? " checked" : "") + "> " + escapar(op) + "</label>").join("") +
        "</div><div class='respuesta'></div>";
      cont.appendChild(div);
      const mostrar = (oi) => {
        const ok = oi === q.c;
        div.querySelector(".respuesta").innerHTML = "<div class='mensaje " + (ok ? "ok" : "aviso") + "'>" + (ok ? "¡Correcto! " : "No es esa. ") + escapar(q.e) + "</div>";
      };
      div.querySelectorAll("input").forEach((inp) => inp.addEventListener("change", () => {
        const oi = Number(inp.value);
        estado.respuestas[clave] = oi;
        mostrar(oi);
        if (m.preguntas.every((qq, k) => estado.respuestas[m.id + "-" + k] === qq.c)) estado.hechos[m.id] = new Date().toISOString().slice(0, 10);
        guardar();
        pintarLista();
      }));
      if (typeof estado.respuestas[clave] === "number") mostrar(estado.respuestas[clave]);
    });
    $("btnTutor").addEventListener("click", () => {
      const d = document.createElement("div");
      d.innerHTML = m.html;
      window.PracticaTutor.preguntar({ materia: "creación y evaluación de videos con IA", donde: "Módulo " + (idx + 1) + ": " + m.titulo, enunciadoHtml: "" });
    });
    const ant = MODULOS[idx - 1], sig = MODULOS[idx + 1];
    const nav = $("navMod");
    nav.innerHTML = (ant ? "<button class='boton' type='button' data-ir='" + ant.id + "'>← " + escapar(ant.titulo) + "</button>" : "<span></span>") +
      (sig ? "<button class='boton principal' type='button' data-ir='" + sig.id + "'>Siguiente: " + escapar(sig.titulo) + " →</button>" : "<a class='boton principal' href='./#retos'>Ir a los 10 retos →</a>");
    nav.querySelectorAll("[data-ir]").forEach((x) => x.addEventListener("click", () => { abrir(x.getAttribute("data-ir")); window.scrollTo({ top: 0, behavior: "smooth" }); }));
    pintarLista();
  }

  const desdeHash = location.hash.replace("#", "");
  abrir(MODULOS.find((m) => m.id === desdeHash) ? desdeHash : (MODULOS.find((m) => m.id === estado.actual) ? estado.actual : MODULOS[0].id));
})();
