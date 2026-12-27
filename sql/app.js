(function () {
  "use strict";
  const { NIVELES, EJERCICIOS } = window.PracticaEjercicios;
  const { comparar } = window.PracticaComparar;
  const $ = (id) => document.getElementById(id);
  const CLAVE = "practicaSQL.v1";
  const SESION_SEG = 30 * 60;

  // ---------- estado guardado ----------
  function leer() {
    try { return Object.assign({ ejercicios: {}, dias: {}, actual: EJERCICIOS[0].id, codigoLibre: "" }, JSON.parse(localStorage.getItem(CLAVE) || "{}")); }
    catch (e) { return { ejercicios: {}, dias: {}, actual: EJERCICIOS[0].id, codigoLibre: "" }; }
  }
  let estado = leer();
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* sin espacio */ } }
  function hoy() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function infoEj(id) { return estado.ejercicios[id] || (estado.ejercicios[id] = { resuelto: false, vioSolucion: false, pistas: 0, codigo: "" }); }
  function dia(f) { return estado.dias[f] || (estado.dias[f] = { segundos: 0, resueltos: 0 }); }

  // ---------- base de datos ----------
  let db = null;
  initSqlJs({ locateFile: (f) => "vendor/" + f }).then((SQL) => {
    db = new SQL.Database();
    db.run(window.PracticaDatos.construirSQL());
    $("cargando").classList.add("oculto");
    pintarEsquema();
    const hash = location.hash.match(/^#nivel-(\d)$/);
    if (hash) {
      const delNivel = EJERCICIOS.filter((e) => e.nivel === Number(hash[1]));
      const primero = delNivel.find((e) => !infoEj(e.id).resuelto) || delNivel[0];
      if (primero) { abrir(primero.id); return; }
    }
    abrir(estado.actual === "libre" ? "libre" : (EJERCICIOS.find((e) => e.id === estado.actual) ? estado.actual : EJERCICIOS[0].id));
  }).catch((err) => {
    $("cargando").className = "mensaje error";
    $("cargando").textContent = "No se pudo cargar SQLite en este navegador: " + err.message;
  });

  function ejecutar(sql) { return db.exec(sql); }

  // ---------- lista lateral ----------
  function pintarLista() {
    const nav = $("listaEjercicios");
    nav.innerHTML = "";
    for (const n of NIVELES) {
      const h = document.createElement("h4");
      h.innerHTML = "Nivel " + n.id + " · " + n.nombre + "<small>" + n.descripcion + "</small>";
      nav.appendChild(h);
      for (const e of EJERCICIOS.filter((x) => x.nivel === n.id)) {
        const i = infoEj(e.id);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "item" + (estado.actual === e.id ? " activo" : "");
        const icono = i.resuelto ? (i.vioSolucion ? "🟡" : "✅") : (i.vioSolucion ? "👁" : "○");
        b.innerHTML = "<span>" + icono + "</span><span>" + escapar(e.titulo) + "</span>";
        b.title = i.resuelto ? (i.vioSolucion ? "Resuelto después de ver la solución" : "Resuelto") : "Pendiente";
        b.addEventListener("click", () => abrir(e.id));
        nav.appendChild(b);
      }
    }
    const total = EJERCICIOS.length;
    const hechos = EJERCICIOS.filter((e) => infoEj(e.id).resuelto).length;
    $("progresoTexto").textContent = hechos + " de " + total;
    $("progresoBarra").style.width = (100 * hechos / total) + "%";
  }

  // ---------- ejercicio actual ----------
  let actual = null;
  function abrir(id) {
    guardarCodigo();
    estado.actual = id;
    guardar();
    $("mensaje").innerHTML = "";
    $("pistas").innerHTML = "";
    $("solucion").classList.add("oculto");
    if (id === "libre") {
      actual = null;
      $("etiquetaNivel").textContent = "Zona libre";
      $("etiquetaBase").textContent = "todas las tablas";
      $("estadoEjercicio").textContent = "";
      $("tituloEjercicio").textContent = "Zona libre";
      $("enunciado").innerHTML = "<p>Escribe cualquier consulta sobre las 11 tablas. Ideal para explorar los datos o repasar algo que viste en un curso.</p>";
      $("concepto").classList.add("oculto");
      ["btnComprobar", "btnPista", "btnSolucion"].forEach((b) => ($(b).disabled = true));
      $("editor").value = estado.codigoLibre || "SELECT *\nFROM muestras\nLIMIT 10;";
      pintarLista();
      return;
    }
    const e = EJERCICIOS.find((x) => x.id === id);
    actual = e;
    const i = infoEj(e.id);
    const nivel = NIVELES.find((n) => n.id === e.nivel);
    $("etiquetaNivel").textContent = "Nivel " + nivel.id + " · " + nivel.nombre;
    $("etiquetaBase").textContent = { agua: "💧 Calidad del agua", domicilios: "🚲 Domicilios", contacto: "🎧 Contact center" }[e.base] || e.base;
    $("estadoEjercicio").textContent = i.resuelto ? (i.vioSolucion ? "Resuelto (con solución vista)" : "✅ Resuelto") : "";
    $("tituloEjercicio").textContent = e.titulo;
    $("enunciado").innerHTML = "<p>" + e.enunciado + "</p>" + (e.orden ? "<p class='pequeno'>Aquí el orden de las filas sí cuenta.</p>" : "<p class='pequeno'>Aquí el orden de las filas no cuenta.</p>");
    $("concepto").classList.remove("oculto");
    $("concepto").open = false;
    $("conceptoTexto").innerHTML = e.concepto;
    ["btnComprobar", "btnPista", "btnSolucion"].forEach((b) => ($(b).disabled = false));
    $("editor").value = i.codigo || "-- " + e.titulo + "\n";
    for (let k = 0; k < i.pistas; k++) mostrarPista(e, k);
    actualizarBotonPista();
    pintarLista();
    $("resultado").innerHTML = "";
    $("infoResultado").textContent = "Ejecuta una consulta para ver el resultado.";
  }

  function guardarCodigo() {
    if (!db) return;
    const texto = $("editor").value;
    if (estado.actual === "libre") estado.codigoLibre = texto;
    else if (actual) infoEj(actual.id).codigo = texto;
    guardar();
  }

  function mostrarPista(e, k) {
    const d = document.createElement("div");
    d.className = "pista";
    d.innerHTML = "💡 Pista " + (k + 1) + ": " + e.pistas[k];
    $("pistas").appendChild(d);
  }
  function actualizarBotonPista() {
    if (!actual) return;
    const i = infoEj(actual.id);
    const quedan = actual.pistas.length - i.pistas;
    $("btnPista").textContent = quedan > 0 ? "💡 Pista (" + quedan + ")" : "💡 Sin más pistas";
    $("btnPista").disabled = quedan <= 0;
  }

  // ---------- resultados ----------
  function escapar(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function pintarResultado(res) {
    const cont = $("resultado");
    if (!res.length) {
      cont.innerHTML = "";
      $("infoResultado").textContent = "La consulta se ejecutó y no devolvió filas.";
      return;
    }
    const r = res[res.length - 1];
    const max = 300;
    let html = "<table class='datos'><thead><tr>" + r.columns.map((c) => "<th>" + escapar(c) + "</th>").join("") + "</tr></thead><tbody>";
    for (const fila of r.values.slice(0, max)) {
      html += "<tr>" + fila.map((v) => v === null ? "<td class='nulo'>NULL</td>" : "<td>" + escapar(v) + "</td>").join("") + "</tr>";
    }
    html += "</tbody></table>";
    cont.innerHTML = html;
    $("infoResultado").textContent = r.values.length + " fila(s)" + (r.values.length > max ? " · se muestran las primeras " + max : "");
  }
  function mensaje(tipo, texto) {
    $("mensaje").innerHTML = "<div class='mensaje " + tipo + "'>" + escapar(texto) + "</div>";
  }
  function correr() {
    if (!db) return null;
    guardarCodigo();
    const sql = $("editor").value.trim();
    if (!sql) { mensaje("aviso", "Escribe una consulta primero."); return null; }
    if (/^\s*(insert|update|delete|drop|alter|create)\b/i.test(sql.replace(/^--.*$/gm, "").trim())) {
      mensaje("aviso", "Aquí solo se practican consultas de lectura (SELECT y WITH). Si cambias las tablas, recarga la página para volver a los datos originales.");
    }
    try {
      const t0 = performance.now();
      const res = ejecutar(sql);
      pintarResultado(res);
      $("infoResultado").textContent += " · " + Math.round(performance.now() - t0) + " ms";
      return res;
    } catch (err) {
      mensaje("error", "Error de SQL: " + err.message);
      $("resultado").innerHTML = "";
      $("infoResultado").textContent = "";
      return null;
    }
  }

  // ---------- botones ----------
  $("btnEjecutar").addEventListener("click", () => { $("mensaje").innerHTML = ""; correr(); });
  $("btnComprobar").addEventListener("click", () => {
    if (!actual) return;
    $("mensaje").innerHTML = "";
    const res = correr();
    if (!res) return;
    let esperado;
    try { esperado = ejecutar(actual.solucion); } catch (err) { mensaje("error", "Error interno con la solución: " + err.message); return; }
    const c = comparar(res, esperado, actual.orden);
    mensaje(c.ok ? "ok" : "error", c.mensaje);
    if (c.ok) {
      const i = infoEj(actual.id);
      if (!i.resuelto) { i.resuelto = true; dia(hoy()).resueltos++; }
      guardar();
      pintarLista();
      $("estadoEjercicio").textContent = i.vioSolucion ? "Resuelto (con solución vista)" : "✅ Resuelto";
      pintarResumen();
    }
  });
  $("btnPista").addEventListener("click", () => {
    if (!actual) return;
    const i = infoEj(actual.id);
    if (i.pistas < actual.pistas.length) { mostrarPista(actual, i.pistas); i.pistas++; guardar(); }
    actualizarBotonPista();
  });
  $("btnSolucion").addEventListener("click", () => {
    if (!actual) return;
    const i = infoEj(actual.id);
    if (!i.resuelto && !confirm("¿Ver la solución? Intenta antes con las pistas. El ejercicio quedará marcado como 'solución vista'.")) return;
    i.vioSolucion = i.vioSolucion || !i.resuelto;
    guardar();
    $("solucionTexto").textContent = actual.solucion;
    $("solucion").classList.remove("oculto");
    pintarLista();
  });
  $("btnCopiarSolucion").addEventListener("click", () => { if (actual) { $("editor").value = actual.solucion; guardarCodigo(); } });
  $("btnSiguiente").addEventListener("click", () => {
    const idx = actual ? EJERCICIOS.findIndex((e) => e.id === actual.id) : -1;
    const pendiente = EJERCICIOS.slice(idx + 1).find((e) => !infoEj(e.id).resuelto) || EJERCICIOS.find((e) => !infoEj(e.id).resuelto);
    abrir((pendiente || EJERCICIOS[(idx + 1) % EJERCICIOS.length]).id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("btnLibre").addEventListener("click", () => abrir("libre"));
  let ultimoMensaje = "";
  $("btnTutor").addEventListener("click", () => {
    const t = window.PracticaDatos.TABLAS;
    const esquema = db ? t.agua.concat(t.domicilios, t.contacto).map((n) => n + "(" + db.exec("PRAGMA table_info(" + n + ")")[0].values.map((c) => c[1]).join(", ") + ")").join("\n") : "";
    ultimoMensaje = $("mensaje").textContent.trim();
    window.PracticaTutor.preguntar({
      materia: "SQL",
      donde: actual ? "Ejercicio " + actual.id + ": " + actual.titulo : "Zona libre",
      enunciadoHtml: actual ? actual.enunciado : "",
      esquema: esquema,
      codigo: $("editor").value,
      resultado: ultimoMensaje || $("infoResultado").textContent.trim()
    });
  });
  $("btnReiniciar").addEventListener("click", () => {
    if (!confirm("¿Borrar todo tu progreso y tus consultas guardadas en este navegador?")) return;
    estado = { ejercicios: {}, dias: {}, actual: EJERCICIOS[0].id, codigoLibre: "" };
    guardar();
    actual = null;
    abrir(EJERCICIOS[0].id);
    pintarResumen();
  });

  const editor = $("editor");
  editor.addEventListener("keydown", (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") { ev.preventDefault(); $("mensaje").innerHTML = ""; correr(); return; }
    if (ev.key === "Tab" && !ev.shiftKey) {
      ev.preventDefault();
      const s = editor.selectionStart, f = editor.selectionEnd;
      editor.value = editor.value.slice(0, s) + "  " + editor.value.slice(f);
      editor.selectionStart = editor.selectionEnd = s + 2;
    }
  });
  let temporizadorGuardar = null;
  editor.addEventListener("input", () => { clearTimeout(temporizadorGuardar); temporizadorGuardar = setTimeout(guardarCodigo, 600); });

  // ---------- esquema ----------
  function pintarEsquema() {
    const cont = $("esquema");
    const grupos = [["💧 Calidad del agua", window.PracticaDatos.TABLAS.agua], ["🚲 Domicilios en Medellín", window.PracticaDatos.TABLAS.domicilios], ["🎧 Contact center", window.PracticaDatos.TABLAS.contacto]];
    cont.innerHTML = "";
    for (const [nombre, tablas] of grupos) {
      const div = document.createElement("div");
      div.className = "tabla-esquema";
      let html = "<h3>" + nombre + "</h3>";
      for (const t of tablas) {
        const cols = db.exec("PRAGMA table_info(" + t + ")")[0].values;
        const n = db.exec("SELECT COUNT(*) FROM " + t)[0].values[0][0];
        html += "<h4>" + t + " <span class='pequeno'>(" + n + " filas)</span> <button class='boton' style='padding:2px 8px;font-size:0.8rem' data-tabla='" + t + "' type='button'>ver 5</button></h4><ul>";
        html += cols.map((c) => "<li>" + escapar(c[1]) + " <span>" + escapar(c[2]) + "</span></li>").join("");
        html += "</ul>";
      }
      div.innerHTML = html;
      cont.appendChild(div);
    }
    cont.querySelectorAll("button[data-tabla]").forEach((b) => b.addEventListener("click", () => {
      const t = b.getAttribute("data-tabla");
      try { pintarResultado(db.exec("SELECT * FROM " + t + " LIMIT 5")); $("infoResultado").textContent = "Vista rápida de " + t + " (5 filas)"; } catch (e) { /* nada */ }
      $("resultado").scrollIntoView({ behavior: "smooth", block: "center" });
    }));
  }

  // ---------- sesión de 30 minutos ----------
  let corriendo = false;
  let intervalo = null;
  function segundosHoy() { return dia(hoy()).segundos; }
  function pintarReloj() {
    const restante = Math.max(0, SESION_SEG - segundosHoy());
    const m = Math.floor(restante / 60), s = restante % 60;
    $("reloj").textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    $("reloj").classList.toggle("terminado", restante === 0);
  }
  function racha() {
    // días seguidos con al menos 15 minutos o 1 ejercicio resuelto, contando hacia atrás
    let n = 0;
    const d = new Date();
    for (;;) {
      const f = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const x = estado.dias[f];
      const cuenta = x && (x.segundos >= 15 * 60 || x.resueltos > 0);
      if (cuenta) n++;
      else if (n > 0 || f !== hoy()) break;
      d.setDate(d.getDate() - 1);
      if (n > 3650) break;
    }
    return n;
  }
  function pintarResumen() {
    const x = estado.dias[hoy()] || { segundos: 0, resueltos: 0 };
    const r = racha();
    $("resumenDia").textContent = "Hoy: " + Math.floor(x.segundos / 60) + " min · " + x.resueltos + " resuelto(s) · Racha: " + r + " día(s)";
  }
  $("btnReloj").addEventListener("click", () => {
    corriendo = !corriendo;
    $("btnReloj").textContent = corriendo ? "⏸ Pausar" : "▶ Seguir";
    if (corriendo) {
      intervalo = setInterval(() => {
        if (document.hidden) return;
        dia(hoy()).segundos++;
        if (segundosHoy() % 10 === 0) guardar();
        pintarReloj();
        if (segundosHoy() === SESION_SEG) {
          guardar();
          pintarResumen();
          mensaje("ok", "¡Completaste tus 30 minutos de hoy! Puedes seguir si quieres; mañana el reloj vuelve a empezar.");
        }
        if (segundosHoy() % 60 === 0) pintarResumen();
      }, 1000);
    } else {
      clearInterval(intervalo);
      guardar();
      pintarResumen();
    }
  });
  window.addEventListener("beforeunload", () => { guardarCodigo(); guardar(); });
  pintarReloj();
  pintarResumen();
})();
