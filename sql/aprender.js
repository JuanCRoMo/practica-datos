(function () {
  "use strict";
  const { LECCIONES } = window.PracticaLecciones;
  const { comparar } = window.PracticaComparar;
  const $ = (id) => document.getElementById(id);
  const CLAVE = "practicaSQL.lecciones.v1";
  let estado;
  try { estado = Object.assign({ actual: LECCIONES[0].id, hechas: {}, codigo: {} }, JSON.parse(localStorage.getItem(CLAVE) || "{}")); }
  catch (e) { estado = { actual: LECCIONES[0].id, hechas: {}, codigo: {} }; }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* sin espacio */ } };
  const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let db = null;
  let esquema = "";
  initSqlJs({ locateFile: (f) => "vendor/" + f }).then((SQL) => {
    db = new SQL.Database();
    db.run(window.PracticaDatos.construirSQL());
    const t = window.PracticaDatos.TABLAS;
    esquema = t.agua.concat(t.domicilios, t.contacto).map((n) => n + "(" + db.exec("PRAGMA table_info(" + n + ")")[0].values.map((c) => c[1]).join(", ") + ")").join("\n");
    $("cargando").classList.add("oculto");
    const desdeHash = location.hash.replace("#", "");
    abrir(LECCIONES.find((l) => l.id === desdeHash) ? desdeHash : (LECCIONES.find((l) => l.id === estado.actual) ? estado.actual : LECCIONES[0].id));
  }).catch((err) => {
    $("cargando").className = "mensaje error";
    $("cargando").textContent = "No se pudo cargar SQLite en este navegador: " + err.message;
  });

  function pintarLista() {
    const nav = $("listaLecciones");
    nav.innerHTML = "";
    LECCIONES.forEach((l, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "item" + (estado.actual === l.id ? " activo" : "");
      b.innerHTML = "<span>" + (estado.hechas[l.id] ? "✅" : (i === 0 ? "📖" : "○")) + "</span><span>" + i + ". " + escapar(l.titulo) + "</span>";
      b.addEventListener("click", () => { abrir(l.id); window.scrollTo({ top: 0, behavior: "smooth" }); });
      nav.appendChild(b);
    });
    const conReto = LECCIONES.filter((l) => l.bloques.some((x) => x.t === "reto"));
    const hechas = conReto.filter((l) => estado.hechas[l.id]).length;
    $("progresoTexto").textContent = hechas + " de " + conReto.length;
    $("progresoBarra").style.width = (100 * hechas / conReto.length) + "%";
  }

  function tablaHtml(res) {
    if (!res.length) return "<div class='pequeno'>La consulta no devolvió filas.</div>";
    const r = res[res.length - 1];
    const max = 100;
    let h = "<div class='pequeno'>" + r.values.length + " fila(s)" + (r.values.length > max ? ", se muestran " + max : "") + "</div><div class='tabla-scroll'><table class='datos'><thead><tr>" +
      r.columns.map((c) => "<th>" + escapar(c) + "</th>").join("") + "</tr></thead><tbody>";
    for (const f of r.values.slice(0, max)) h += "<tr>" + f.map((v) => v === null ? "<td class='nulo'>NULL</td>" : "<td>" + escapar(v) + "</td>").join("") + "</tr>";
    return h + "</tbody></table></div>";
  }
  function filasDe(texto) { return Math.min(16, Math.max(3, texto.split("\n").length + 1)); }

  function abrir(id) {
    estado.actual = id;
    guardar();
    history.replaceState(null, "", "#" + id);
    const idx = LECCIONES.findIndex((l) => l.id === id);
    const l = LECCIONES[idx];
    const art = $("leccion");
    art.innerHTML = "<div class='titulo-ejercicio'><span class='etiqueta'>Lección " + idx + " de " + (LECCIONES.length - 1) + "</span><span class='etiqueta'>⏱ " + l.minutos + " min</span>" +
      (estado.hechas[l.id] ? "<span class='estado'>✅ Completa</span>" : "") + "</div><h2>" + escapar(l.titulo) + "</h2><p class='pequeno'><b>Objetivo:</b> " + escapar(l.objetivo) + "</p>";
    l.bloques.forEach((b, i) => {
      const caja = document.createElement("div");
      const clave = l.id + "-" + i;
      if (b.t === "texto") {
        caja.className = "bloque-texto";
        caja.innerHTML = b.html;
      } else if (b.t === "ejemplo") {
        caja.className = "ejemplo";
        caja.innerHTML = "<div class='rotulo'>Ejemplo · puedes editarlo</div><textarea spellcheck='false' rows='" + filasDe(b.sql) + "'></textarea>" +
          "<div class='acciones'><button class='boton' type='button' data-a='ejecutar'>▶ Ejecutar</button><button class='boton' type='button' data-a='restaurar'>↺ Original</button><button class='boton' type='button' data-a='tutor'>🤖 Preguntar a mi tutor</button></div>" +
          (b.nota ? "<p class='pequeno'>💬 " + escapar(b.nota) + "</p>" : "") + "<div class='resultado-mini'></div>";
        const ta = caja.querySelector("textarea");
        ta.value = b.sql;
        const correr = () => {
          const out = caja.querySelector(".resultado-mini");
          try { out.innerHTML = tablaHtml(db.exec(ta.value)); return "La consulta corrió bien."; }
          catch (e) { out.innerHTML = "<div class='mensaje error'>Error de SQL: " + escapar(e.message) + "</div>"; return "Error: " + e.message; }
        };
        caja.querySelector("[data-a=ejecutar]").addEventListener("click", correr);
        caja.querySelector("[data-a=restaurar]").addEventListener("click", () => { ta.value = b.sql; caja.querySelector(".resultado-mini").innerHTML = ""; });
        caja.querySelector("[data-a=tutor]").addEventListener("click", () => {
          window.PracticaTutor.preguntar({ materia: "SQL", donde: "Lección " + idx + ": " + l.titulo + " (ejemplo)", enunciadoHtml: b.nota || "", esquema: esquema, codigo: ta.value });
        });
        teclas(ta, correr);
      } else if (b.t === "reto") {
        caja.className = "reto-caja";
        caja.innerHTML = "<div class='rotulo'>✍️ Ahora tú</div><p>" + b.enunciado + "</p>" + (b.orden ? "<p class='pequeno'>Aquí el orden de las filas sí cuenta.</p>" : "") +
          "<textarea spellcheck='false' rows='7'></textarea><div class='acciones'>" +
          "<button class='boton' type='button' data-a='ejecutar'>▶ Ejecutar</button><button class='boton principal' type='button' data-a='comprobar'>✔ Comprobar</button>" +
          "<button class='boton' type='button' data-a='pista'>💡 Pista</button><button class='boton' type='button' data-a='solucion'>👁 Ver solución</button>" +
          "<button class='boton' type='button' data-a='tutor'>🤖 Preguntar a mi tutor</button></div><div class='msg'></div><div class='extra'></div><div class='resultado-mini'></div>";
        const ta = caja.querySelector("textarea");
        ta.value = estado.codigo[clave] || "-- Escribe tu consulta aquí\n";
        ta.addEventListener("input", () => { estado.codigo[clave] = ta.value; guardar(); });
        let ultimo = "";
        const msg = (tipo, texto) => { caja.querySelector(".msg").innerHTML = "<div class='mensaje " + tipo + "'>" + escapar(texto) + "</div>"; ultimo = texto; };
        const correr = () => {
          caja.querySelector(".msg").innerHTML = "";
          try { const r = db.exec(ta.value); caja.querySelector(".resultado-mini").innerHTML = tablaHtml(r); ultimo = "La consulta corrió sin error."; return r; }
          catch (e) { msg("error", "Error de SQL: " + e.message); caja.querySelector(".resultado-mini").innerHTML = ""; return null; }
        };
        caja.querySelector("[data-a=ejecutar]").addEventListener("click", correr);
        caja.querySelector("[data-a=comprobar]").addEventListener("click", () => {
          const r = correr();
          if (!r) return;
          const c = comparar(r, db.exec(b.solucion), b.orden);
          msg(c.ok ? "ok" : "error", c.mensaje);
          if (c.ok && !estado.hechas[l.id]) { estado.hechas[l.id] = new Date().toISOString().slice(0, 10); guardar(); pintarLista(); }
        });
        caja.querySelector("[data-a=pista]").addEventListener("click", () => { caja.querySelector(".extra").innerHTML = "<div class='pista'>💡 " + b.pista + "</div>"; });
        caja.querySelector("[data-a=solucion]").addEventListener("click", () => {
          caja.querySelector(".extra").innerHTML = "<div class='pequeno'>Una solución posible:</div><pre></pre>";
          caja.querySelector(".extra pre").textContent = b.solucion;
        });
        caja.querySelector("[data-a=tutor]").addEventListener("click", () => {
          window.PracticaTutor.preguntar({ materia: "SQL", donde: "Lección " + idx + ": " + l.titulo + " (reto)", enunciadoHtml: b.enunciado, esquema: esquema, codigo: ta.value, resultado: ultimo });
        });
        teclas(ta, correr);
      }
      art.appendChild(caja);
    });
    const nav = document.createElement("div");
    nav.className = "navegacion";
    const ant = LECCIONES[idx - 1], sig = LECCIONES[idx + 1];
    nav.innerHTML = (ant ? "<button class='boton' type='button' data-ir='" + ant.id + "'>← " + escapar(ant.titulo) + "</button>" : "<span></span>") +
      (l.practicar ? "<a class='boton' href='./#nivel-" + l.practicar + "'>🏋️ Practicar ejercicios del nivel " + l.practicar + "</a>" : "") +
      (sig ? "<button class='boton principal' type='button' data-ir='" + sig.id + "'>Siguiente: " + escapar(sig.titulo) + " →</button>" : "<a class='boton principal' href='./'>Ir a los 37 ejercicios →</a>");
    nav.querySelectorAll("[data-ir]").forEach((x) => x.addEventListener("click", () => { abrir(x.getAttribute("data-ir")); window.scrollTo({ top: 0, behavior: "smooth" }); }));
    art.appendChild(nav);
    pintarLista();
  }

  function teclas(ta, correr) {
    ta.addEventListener("keydown", (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") { ev.preventDefault(); correr(); }
      else if (ev.key === "Tab" && !ev.shiftKey) {
        ev.preventDefault();
        const s = ta.selectionStart, f = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(f);
        ta.selectionStart = ta.selectionEnd = s + 2;
      }
    });
  }
})();
