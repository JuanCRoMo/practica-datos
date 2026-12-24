// Compara el resultado de la consulta del usuario con el de la solución.
(function (global) {
  "use strict";
  function normValor(v) {
    if (v === null || v === undefined) return "∅";
    if (typeof v === "number") {
      const r = Math.round(v * 100) / 100;
      return String(Object.is(r, -0) ? 0 : r);
    }
    if (v instanceof Uint8Array) return "[blob]";
    const s = String(v);
    if (/^-?\d+(\.\d+)?$/.test(s.trim())) return normValor(Number(s));
    return s;
  }
  function filas(res) {
    if (!res || !res.length) return { columnas: [], valores: [] };
    const ultimo = res[res.length - 1];
    return { columnas: ultimo.columns, valores: ultimo.values.map(f => f.map(normValor)) };
  }
  function comparar(resUsuario, resSolucion, ordenImporta) {
    const u = filas(resUsuario), s = filas(resSolucion);
    if (s.valores.length === 0 && u.valores.length === 0) return { ok: true, mensaje: "Coincide (ambas consultas devuelven 0 filas)." };
    if (u.columnas.length !== s.columnas.length) {
      return { ok: false, mensaje: "Tu consulta devuelve " + u.columnas.length + " columna(s); se esperaban " + s.columnas.length + " (" + s.columnas.join(", ") + ")." };
    }
    if (u.valores.length !== s.valores.length) {
      return { ok: false, mensaje: "Tu consulta devuelve " + u.valores.length + " fila(s); se esperaban " + s.valores.length + "." };
    }
    const clave = f => JSON.stringify(f);
    const a = u.valores.map(clave), b = s.valores.map(clave);
    if (ordenImporta) {
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
          const aOrd = a.slice().sort().join("\n"), bOrd = b.slice().sort().join("\n");
          if (aOrd === bOrd) return { ok: false, mensaje: "Las filas son correctas, pero el orden no. Revisa tu ORDER BY (y el desempate)." };
          return { ok: false, mensaje: "La fila " + (i + 1) + " no coincide. Esperada: " + s.valores[i].join(" | ") + "  ·  Tuya: " + u.valores[i].join(" | ") };
        }
      }
      return { ok: true, mensaje: "¡Correcto! Mismas filas y mismo orden." };
    }
    const aOrd = a.slice().sort(), bOrd = b.slice().sort();
    for (let i = 0; i < aOrd.length; i++) {
      if (aOrd[i] !== bOrd[i]) return { ok: false, mensaje: "Hay filas que no coinciden. Revisa filtros, agrupación y redondeo." };
    }
    return { ok: true, mensaje: "¡Correcto! (aquí el orden no importa)" };
  }
  const api = { comparar: comparar, normValor: normValor };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.PracticaComparar = api;
})(typeof window !== "undefined" ? window : globalThis);
