// Prepara una pregunta para el tutor personal en Claude con todo el contexto.
(function (global) {
  "use strict";
  function sinHtml(html) {
    const d = document.createElement("div");
    d.innerHTML = html || "";
    return (d.textContent || "").replace(/\s+\n/g, "\n").trim();
  }
  function aviso(texto) {
    let t = document.getElementById("avisoTutor");
    if (!t) {
      t = document.createElement("div");
      t.id = "avisoTutor";
      t.setAttribute("role", "status");
      t.style.cssText = "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);max-width:92vw;z-index:99;" +
        "background:var(--panel);color:var(--texto);border:1px solid var(--acento);border-radius:10px;padding:10px 14px;box-shadow:0 4px 16px rgba(0,0,0,.2);font-size:.95rem";
      document.body.appendChild(t);
    }
    t.textContent = texto;
    t.style.display = "block";
    clearTimeout(t._timer);
    t._timer = setTimeout(() => (t.style.display = "none"), 7000);
  }
  function copiarTexto(texto) {
    const ok = () => aviso("Copiado. Pégalo en tu canal Tutor de Claude Duet y escribe tu duda al final.");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(ok, () => { window.prompt("Copia este texto y pégalo en tu canal Tutor:", texto); });
    } else {
      window.prompt("Copia este texto y pégalo en tu canal Tutor:", texto);
    }
  }
  // ctx: { materia: 'SQL'|'videos con IA', donde, enuncadoHtml, codigo, resultado }
  function preguntar(ctx) {
    const partes = [];
    partes.push("Hola, eres mi tutor de " + ctx.materia + ". Estoy en mi sitio de práctica (juancromo.github.io/practica-datos).");
    if (ctx.donde) partes.push("Estoy en: " + ctx.donde);
    if (ctx.enunciadoHtml) partes.push("Lo que dice la lección o el ejercicio:\n" + sinHtml(ctx.enunciadoHtml));
    if (ctx.esquema) partes.push("Tablas (SQLite, datos inventados):\n" + ctx.esquema);
    if (ctx.codigo) partes.push("Lo que escribí:\n```sql\n" + ctx.codigo.trim() + "\n```");
    if (ctx.resultado) partes.push("Lo que pasó: " + ctx.resultado);
    partes.push("Explícame paso a paso y dame una pista antes de darme la respuesta completa.");
    partes.push("Mi duda: ");
    copiarTexto(partes.join("\n\n"));
  }
  global.PracticaTutor = { preguntar: preguntar, copiarTexto: copiarTexto };
})(window);
