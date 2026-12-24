(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const CLAVE = "practicaVideos.v1";
  function leer() {
    try { return Object.assign({ retos: {}, casos: {}, evals: [] }, JSON.parse(localStorage.getItem(CLAVE) || "{}")); }
    catch (e) { return { retos: {}, casos: {}, evals: [] }; }
  }
  const estado = leer();
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* sin espacio */ } };
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------------- RETOS ----------------
  const RETOS = [
    { id: "r1", titulo: "Tu primer clip de 6 segundos", min: 20, herramienta: "Flow o Dreamina",
      texto: "Escribe un prompt con cinco partes: sujeto, acción, lugar, movimiento de cámara y luz. Tema sugerido: hongos orellana creciendo en una bolsa de cultivo, en time-lapse.",
      ejemplo: "Time-lapse de hongos orellana blancos brotando de una bolsa de cultivo con aserrín, en un cuarto oscuro y húmedo, cámara fija en primer plano, luz lateral suave." },
    { id: "r2", titulo: "Mismo prompt, dos herramientas", min: 30, herramienta: "Flow y Dreamina",
      texto: "Usa exactamente el mismo prompt en dos herramientas. Evalúa los dos clips con la rúbrica y escribe en 3 frases cuál cumple mejor el prompt y por qué." },
    { id: "r3", titulo: "Movimientos de cámara", min: 25, herramienta: "cualquiera",
      texto: "Genera la misma escena con tres movimientos: cámara fija, acercamiento lento (dolly in) y paneo a la derecha. Anota cuál respetó la instrucción y cuál no." },
    { id: "r4", titulo: "Cazar errores", min: 25, herramienta: "cualquiera",
      texto: "Genera un clip con manos que hacen algo preciso (por ejemplo, tapar una botella de vino artesanal con un tapón y una trampa de aire). Anota cada error con su segundo exacto: dedos de más, objetos que se funden, líquidos imposibles, cambios de forma." },
    { id: "r5", titulo: "Texto en pantalla en español", min: 20, herramienta: "cualquiera",
      texto: "Pide un clip con un letrero que diga \"Agua segura para todos\". Revisa letra por letra: tildes, eñes, letras deformadas. Es uno de los errores más comunes en video con IA." },
    { id: "r6", titulo: "Personaje consistente", min: 30, herramienta: "una con imagen a video",
      texto: "Haz dos clips del mismo personaje (por ejemplo, una técnica de laboratorio con bata azul y gafas) en dos lugares distintos. Evalúa si se mantiene la cara, la ropa y los accesorios." },
    { id: "r7", titulo: "Escribe una descripción de evaluador", min: 20, herramienta: "ninguna",
      texto: "Mira uno de tus clips y escribe una descripción en español de 40 a 60 palabras: qué se ve, en orden, sin inventar nada que no aparezca. Luego revísala con la sección 3." },
    { id: "r8", titulo: "Canción corta en Suno", min: 25, herramienta: "Suno",
      texto: "Crea una canción de 30 a 60 segundos en español sobre fermentar vino de frutas. Evalúa la letra: ¿se entiende la dicción?, ¿hay palabras inventadas?, ¿la acentuación de las palabras coincide con la música?" },
    { id: "r9", titulo: "Clip + música + subtítulos", min: 30, herramienta: "CapCut web",
      texto: "Une dos o tres clips tuyos con una pista tuya de Suno y agrega subtítulos en español. Revisa sincronía y ortografía de los subtítulos." },
    { id: "r10", titulo: "Mini caso para el portafolio", min: 30, herramienta: "todas",
      texto: "Elige tu mejor pieza y tu peor pieza. Llena la plantilla de la sección 5 para cada una y publícalas. Con esto ya tienes muestras reales para mostrar." }
  ];
  function pintarRetos() {
    const cont = $("listaRetos");
    cont.innerHTML = "";
    let hechos = 0;
    RETOS.forEach((r, i) => {
      const hecho = !!estado.retos[r.id];
      if (hecho) hechos++;
      const d = document.createElement("div");
      d.className = "reto" + (hecho ? " hecho" : "");
      d.innerHTML = "<h4><input type='checkbox' id='chk-" + r.id + "'" + (hecho ? " checked" : "") + " aria-label='Marcar reto como hecho'>" +
        (i + 1) + ". " + escapar(r.titulo) + " <span class='etiqueta'>" + r.min + " min</span> <span class='etiqueta'>" + escapar(r.herramienta) + "</span></h4>" +
        "<div>" + escapar(r.texto) + "</div>" +
        (r.ejemplo ? "<div class='pequeno' style='margin-top:6px'><b>Ejemplo de prompt:</b> " + escapar(r.ejemplo) + "</div>" : "") +
        (hecho ? "<div class='pequeno'>Hecho el " + escapar(estado.retos[r.id]) + "</div>" : "");
      cont.appendChild(d);
      d.querySelector("input").addEventListener("change", (ev) => {
        if (ev.target.checked) estado.retos[r.id] = new Date().toLocaleDateString("es-CO");
        else delete estado.retos[r.id];
        guardar();
        pintarRetos();
      });
    });
    const p = document.createElement("p");
    p.className = "pequeno";
    p.textContent = hechos + " de " + RETOS.length + " retos hechos.";
    cont.prepend(p);
  }

  // ---------------- CASOS DE DESCRIPCIONES ----------------
  const PROBLEMAS = [
    ["omision", "Omite algo importante que sí se ve"],
    ["inventa", "Inventa algo que no aparece (alucinación)"],
    ["errorHecho", "Describe mal algo que sí aparece (color, número, acción)"],
    ["lengua", "Errores de ortografía o gramática"],
    ["natural", "Suena traducido o poco natural en español"],
    ["ninguno", "No tiene problemas"]
  ];
  const CASOS = [
    { id: "c1",
      escena: "Plano fijo de una mesa de madera. Una mujer de suéter verde vierte agua de una jarra de vidrio en tres vasos transparentes. Al fondo, una ventana con lluvia. Dura 8 segundos.",
      caption: "Una mujer con suéter verde sirve agua de una jarra de vidrio en tres vasos sobre una mesa de madera mientras llueve afuera.",
      correctas: ["ninguno"],
      explicacion: "Es fiel y completa: persona, ropa, acción, número de vasos, lugar y la lluvia del fondo. Una buena descripción no tiene que mencionar la duración." },
    { id: "c2",
      escena: "Un hombre en bicicleta eléctrica roja sube por una calle empinada de noche. Lleva una maleta de domicilios en la espalda. Hay luces de casas a los lados. No se ve ningún letrero.",
      caption: "Un repartidor en bicicleta roja sube una calle empinada de noche en Medellín, con una maleta de domicilios.",
      correctas: ["inventa"],
      explicacion: "\"En Medellín\" es un detalle inventado: nada en el video muestra la ciudad. Que la bicicleta sea eléctrica casi nunca se distingue en la imagen, así que no cuenta como omisión importante." },
    { id: "c3",
      escena: "Primer plano de hongos orellana grises saliendo de una bolsa plástica con aserrín. La cámara se acerca lentamente. Gotas de agua en los hongos.",
      caption: "Unos hongos blancos crese de una bolsa con tierra, la camara se acerca.",
      correctas: ["errorHecho", "lengua", "omision"],
      explicacion: "Los hongos son grises, no blancos, y el sustrato es aserrín, no tierra (describe mal). \"Crese\" y \"camara\" son errores de ortografía y concordancia (debería ser \"crecen\" y \"cámara\"). Omite las gotas de agua y no nombra la especie, que sí se reconoce." },
    { id: "c4",
      escena: "Dos niños juegan fútbol en una cancha de tierra al atardecer. Uno lleva camiseta amarilla y el otro azul. El de amarillo patea y el balón sale del cuadro.",
      caption: "Al atardecer, dos niños están jugando fútbol en un campo de tierra. El niño de la camiseta amarilla da una patada a la pelota, y la pelota va fuera del marco.",
      correctas: ["natural"],
      explicacion: "Todo es correcto, pero suena a traducción literal: \"da una patada a la pelota\" y \"va fuera del marco\" son calcos del inglés. Más natural: \"El de camiseta amarilla patea el balón, que sale del cuadro.\"" },
    { id: "c5",
      escena: "Un laboratorio. Una persona con guantes azules pipetea un líquido transparente en cinco tubos de ensayo. Sobre la mesa hay una gradilla y un mechero apagado.",
      caption: "Una científica con guantes azules llena siete tubos de ensayo con un líquido azul usando una pipeta, junto a un mechero encendido.",
      correctas: ["errorHecho", "inventa"],
      explicacion: "Son cinco tubos, no siete; el líquido es transparente, no azul; el mechero está apagado (describe mal). \"Científica\" asume un género y una profesión que el video no muestra (inventa)." },
    { id: "c6",
      escena: "Vista aérea de un tanque plástico negro de 1000 litros en el techo de una casa. Una canaleta recoge agua de lluvia del tejado y la lleva al tanque. Está lloviendo.",
      caption: "Vista aérea de un tanque negro en un techo.",
      correctas: ["omision"],
      explicacion: "No dice nada falso, pero deja fuera lo principal: la canaleta, la recolección de agua de lluvia y que está lloviendo. Para quien no ve el video, la descripción no sirve." }
  ];
  function pintarCasos() {
    const cont = $("listaCasos");
    cont.innerHTML = "";
    CASOS.forEach((c, i) => {
      const guardado = estado.casos[c.id];
      const d = document.createElement("div");
      d.className = "caso";
      let html = "<h3 style='margin-top:0'>Caso " + (i + 1) + "</h3>" +
        "<div class='pequeno'><b>Lo que muestra el video:</b></div><blockquote>" + escapar(c.escena) + "</blockquote>" +
        "<div class='pequeno'><b>Descripción a evaluar:</b></div><blockquote>" + escapar(c.caption) + "</blockquote><div class='opciones'>";
      for (const [clave, texto] of PROBLEMAS) {
        const marcado = guardado && guardado.marcadas.includes(clave);
        html += "<label><input type='checkbox' value='" + clave + "'" + (marcado ? " checked" : "") + "> " + escapar(texto) + "</label>";
      }
      html += "</div><button class='boton' type='button'>Ver respuesta</button><div class='respuesta'></div>";
      d.innerHTML = html;
      cont.appendChild(d);
      const resp = d.querySelector(".respuesta");
      const mostrar = () => {
        const marcadas = Array.from(d.querySelectorAll("input:checked")).map((x) => x.value);
        const ok = marcadas.length === c.correctas.length && c.correctas.every((x) => marcadas.includes(x));
        estado.casos[c.id] = { marcadas: marcadas, ok: ok };
        guardar();
        const nombres = c.correctas.map((k) => PROBLEMAS.find((p) => p[0] === k)[1]).join("; ");
        resp.innerHTML = "<div class='mensaje " + (ok ? "ok" : "aviso") + "'>" + (ok ? "¡Bien! " : "Casi. ") +
          "Respuesta: " + escapar(nombres) + ".\n" + escapar(c.explicacion) + "</div>";
        pintarPuntaje();
      };
      d.querySelector("button").addEventListener("click", mostrar);
      if (guardado) mostrar();
    });
    pintarPuntaje();
  }
  function pintarPuntaje() {
    const resp = CASOS.filter((c) => estado.casos[c.id]);
    const ok = resp.filter((c) => estado.casos[c.id].ok).length;
    $("puntajeCasos").textContent = resp.length ? "Llevas " + ok + " de " + resp.length + " casos exactos." : "";
  }

  // ---------------- RÚBRICA ----------------
  const CRITERIOS = [
    { id: "fidelidad", nombre: "Fidelidad al prompt", anclas: ["1: ignora la mayor parte de lo pedido", "3: cumple lo principal, falla en detalles (cámara, luz, número de objetos)", "5: cumple todo lo pedido"] },
    { id: "coherencia", nombre: "Coherencia en el tiempo", anclas: ["1: objetos o personas cambian o desaparecen", "3: pequeños cambios de forma o color", "5: todo se mantiene de principio a fin"] },
    { id: "fisica", nombre: "Física y anatomía", anclas: ["1: manos, caras o movimientos imposibles", "3: un error notable pero aislado", "5: todo se mueve de forma creíble"] },
    { id: "visual", nombre: "Calidad visual", anclas: ["1: borroso, parpadeos o artefactos constantes", "3: artefactos leves en algunos cuadros", "5: limpio y nítido"] },
    { id: "audio", nombre: "Audio (si tiene)", anclas: ["1: ruido, voces cortadas o sin sincronía", "3: se entiende con defectos", "5: claro y sincronizado"], opcional: true },
    { id: "texto", nombre: "Texto en pantalla (si tiene)", anclas: ["1: ilegible o mal escrito", "3: legible con algún error de tilde o letra", "5: perfecto"], opcional: true }
  ];
  function pintarCriterios() {
    const cont = $("criterios");
    cont.innerHTML = CRITERIOS.map((c) => "<div class='criterio'><h4>" + escapar(c.nombre) + "</h4><div class='escala'>" +
      (c.opcional ? "<label><input type='radio' name='cr-" + c.id + "' value='' checked>No aplica</label>" : "") +
      [1, 2, 3, 4, 5].map((n) => "<label><input type='radio' name='cr-" + c.id + "' value='" + n + "'" + (!c.opcional && n === 3 ? " checked" : "") + ">" + n + "</label>").join("") +
      "</div><ul class='anclas'>" + c.anclas.map((a) => "<li>" + escapar(a) + "</li>").join("") + "</ul></div>").join("");
  }
  function promedio(ev) {
    const v = CRITERIOS.map((c) => ev.puntos[c.id]).filter((x) => typeof x === "number");
    return v.length ? Math.round(10 * v.reduce((a, b) => a + b, 0) / v.length) / 10 : null;
  }
  function pintarEvals() {
    const cont = $("listaEvals");
    if (!estado.evals.length) { cont.textContent = "Todavía no has guardado ninguna."; return; }
    let html = "<div class='tabla-scroll'><table class='datos'><thead><tr><th>Fecha</th><th>Clip</th><th>Herramienta</th>" +
      CRITERIOS.map((c) => "<th>" + escapar(c.nombre) + "</th>").join("") + "<th>Promedio</th><th></th></tr></thead><tbody>";
    estado.evals.forEach((ev, i) => {
      html += "<tr><td>" + escapar(ev.fecha) + "</td><td title='" + escapar(ev.notas) + "'>" + escapar(ev.nombre) + "</td><td>" + escapar(ev.herramienta) + "</td>" +
        CRITERIOS.map((c) => "<td>" + (typeof ev.puntos[c.id] === "number" ? ev.puntos[c.id] : "—") + "</td>").join("") +
        "<td><b>" + (promedio(ev) ?? "—") + "</b></td><td><button class='boton' type='button' data-borrar='" + i + "' style='padding:2px 8px'>Borrar</button></td></tr>";
    });
    html += "</tbody></table></div>";
    cont.innerHTML = html;
    cont.querySelectorAll("button[data-borrar]").forEach((b) => b.addEventListener("click", () => {
      if (!confirm("¿Borrar esta evaluación?")) return;
      estado.evals.splice(Number(b.getAttribute("data-borrar")), 1);
      guardar();
      pintarEvals();
    }));
  }
  $("formEval").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const puntos = {};
    for (const c of CRITERIOS) {
      const sel = document.querySelector("input[name='cr-" + c.id + "']:checked");
      puntos[c.id] = sel && sel.value ? Number(sel.value) : null;
    }
    const nueva = {
      fecha: new Date().toLocaleDateString("es-CO"),
      nombre: $("evNombre").value.trim(),
      herramienta: $("evHerr").value.trim(),
      prompt: $("evPrompt").value.trim(),
      notas: $("evNotas").value.trim(),
      puntos: puntos
    };
    if (!nueva.nombre) return;
    estado.evals.push(nueva);
    guardar();
    $("promedioEval").textContent = "Guardada. Promedio: " + (promedio(nueva) ?? "—");
    $("formEval").reset();
    pintarCriterios();
    pintarEvals();
  });
  function csvCelda(v) { const s = v === null || v === undefined ? "" : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  $("btnCSV").addEventListener("click", () => {
    const cab = ["fecha", "clip", "herramienta", "prompt"].concat(CRITERIOS.map((c) => c.id), ["promedio", "notas"]);
    const filas = estado.evals.map((e) => [e.fecha, e.nombre, e.herramienta, e.prompt].concat(CRITERIOS.map((c) => e.puntos[c.id]), [promedio(e), e.notas]));
    const csv = [cab].concat(filas).map((f) => f.map(csvCelda).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "evaluaciones-videos-ia.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  function copiar(texto, boton) {
    const original = boton.textContent;
    const ok = () => { boton.textContent = "¡Copiado!"; setTimeout(() => (boton.textContent = original), 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(texto).then(ok, () => prompt("Copia el texto:", texto));
    else prompt("Copia el texto:", texto);
  }
  $("btnMD").addEventListener("click", (ev) => {
    const md = estado.evals.map((e) => "## " + e.nombre + "\n- Fecha: " + e.fecha + "\n- Herramienta: " + (e.herramienta || "—") +
      "\n- Prompt: \"" + (e.prompt || "—") + "\"\n- Evaluación: " + CRITERIOS.filter((c) => typeof e.puntos[c.id] === "number").map((c) => c.nombre.toLowerCase() + " " + e.puntos[c.id]).join(" · ") +
      " (promedio " + (promedio(e) ?? "—") + ")\n- Errores y mejoras: " + (e.notas || "—") + "\n- Aviso: contenido generado con IA.\n").join("\n");
    copiar(md || "Aún no hay evaluaciones.", ev.target);
  });
  $("btnPlantilla").addEventListener("click", (ev) => copiar($("plantilla").textContent, ev.target));

  pintarRetos();
  pintarCasos();
  pintarCriterios();
  pintarEvals();
})();
