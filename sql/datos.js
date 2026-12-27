// Datos inventados para practicar SQL.
// Inspirados en temas reales (vigilancia de la calidad del agua rural en Colombia y
// domicilios en Medellín), pero TODOS los números, nombres de acueductos, comercios
// y repartidores son ficticios. Se generan siempre iguales gracias a una semilla fija.
(function (global) {
  "use strict";

  function crearAzar(semilla) {
    let s = semilla >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function construirSQL() {
    const az = crearAzar(20261224);
    const entre = (a, b) => a + az() * (b - a);
    const entero = (a, b) => Math.floor(entre(a, b + 1));
    const elegir = (arr) => arr[Math.floor(az() * arr.length)];
    const txt = (v) => v === null ? "NULL" : (typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");
    const r2 = (x) => Math.round(x * 100) / 100;
    const sql = [];
    const ins = (tabla, filas) => {
      for (const f of filas) sql.push("INSERT INTO " + tabla + " VALUES (" + f.map(txt).join(", ") + ");");
    };

    // ---------------- CALIDAD DEL AGUA ----------------
    sql.push(`
CREATE TABLE departamentos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL
);
CREATE TABLE municipios (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  departamento_id INTEGER NOT NULL REFERENCES departamentos(id),
  poblacion_rural INTEGER NOT NULL
);
CREATE TABLE acueductos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  municipio_id INTEGER NOT NULL REFERENCES municipios(id),
  tipo TEXT NOT NULL,          -- 'veredal' o 'municipal'
  fuente TEXT NOT NULL,        -- 'superficial', 'subterranea' o 'lluvia'
  usuarios INTEGER NOT NULL,   -- número de suscriptores
  tiene_planta INTEGER NOT NULL -- 1 si tiene planta de tratamiento, 0 si no
);
CREATE TABLE muestras (
  id INTEGER PRIMARY KEY,
  acueducto_id INTEGER NOT NULL REFERENCES acueductos(id),
  fecha TEXT NOT NULL,         -- 'AAAA-MM-DD'
  ph REAL,
  turbiedad_unt REAL,
  cloro_residual_mgl REAL,
  coliformes_totales INTEGER,  -- UFC/100 mL
  e_coli INTEGER,              -- UFC/100 mL
  irca REAL                    -- 0 a 100
);`);

    const deptos = ["Antioquia", "Cundinamarca", "Cauca", "Boyacá", "Nariño", "La Guajira"];
    ins("departamentos", deptos.map((n, i) => [i + 1, n]));

    const munisPorDepto = {
      1: ["Santa Fe de Antioquia", "Guarne", "Jardín", "San Carlos", "Urrao"],
      2: ["Arbeláez", "Fusagasugá", "Pasca", "Guatavita", "Sasaima"],
      3: ["Silvia", "Timbío", "Inzá", "Morales"],
      4: ["Ráquira", "Villa de Leyva", "Paipa", "Guicán"],
      5: ["Pasto", "Sandoná", "Ipiales"],
      6: ["Maicao", "Uribia", "Manaure"]
    };
    const municipios = [];
    let mid = 1;
    for (const d of Object.keys(munisPorDepto)) {
      for (const n of munisPorDepto[d]) {
        municipios.push([mid++, n, Number(d), entero(1500, 45000)]);
      }
    }
    ins("municipios", municipios);

    const veredas = ["La Esperanza", "El Retiro", "San José", "Buenavista", "Las Palmas", "El Carmen", "La Cumbre",
      "Santa Rosa", "El Placer", "Alto Bonito", "La Unión", "Monteverde", "El Tablazo", "Agua Clara", "Los Naranjos",
      "Quebrada Honda", "El Roble", "La Florida", "San Isidro", "Piedra Blanca"];
    const acueductos = [];
    let aid = 1;
    for (const m of municipios) {
      const n = entero(2, 5);
      for (let k = 0; k < n; k++) {
        const veredal = k > 0 || az() < 0.3;
        const guajira = m[2] === 6;
        const fuente = guajira ? elegir(["subterranea", "subterranea", "lluvia", "superficial"]) : elegir(["superficial", "superficial", "subterranea", "lluvia"]);
        const nombre = veredal ? "Acueducto vereda " + elegir(veredas) + " (" + m[1] + ")" : "Acueducto urbano de " + m[1];
        acueductos.push([aid++, nombre, m[0], veredal ? "veredal" : "municipal", fuente,
          veredal ? entero(25, 900) : entero(1200, 15000), veredal ? (az() < 0.35 ? 1 : 0) : 1]);
      }
    }
    ins("acueductos", acueductos);

    // muestras: entre 2025-01 y 2026-11. Algunos acueductos quedan sin muestras.
    const muestras = [];
    let sid = 1;
    for (const a of acueductos) {
      if (a[0] % 11 === 0) continue; // acueductos sin vigilancia
      const calidadBase = a[6] === 1 ? entre(0, 12) : entre(10, 70);
      const nMuestras = a[3] === "municipal" ? entero(14, 22) : entero(3, 12);
      const usados = new Set();
      for (let k = 0; k < nMuestras; k++) {
        let mes, anio, dia, fecha;
        do {
          anio = az() < 0.5 ? 2025 : 2026;
          mes = entero(1, anio === 2026 ? 11 : 12);
          dia = entero(1, 28);
          fecha = anio + "-" + String(mes).padStart(2, "0") + "-" + String(dia).padStart(2, "0");
        } while (usados.has(fecha));
        usados.add(fecha);
        const lluvioso = [4, 5, 10, 11].includes(mes);
        let irca = calidadBase + entre(-8, 15) + (lluvioso ? entre(0, 18) : 0);
        irca = Math.max(0, Math.min(100, irca));
        const malo = irca > 35;
        const ph = r2(entre(6.1, 8.6));
        const turb = r2(Math.max(0.1, (malo ? entre(2, 25) : entre(0.1, 3)) + (lluvioso ? entre(0, 6) : 0)));
        const cloro = a[6] === 1 ? r2(entre(0.1, 1.8)) : r2(entre(0, 0.4));
        const colif = irca < 5 ? 0 : entero(0, Math.round(irca * 6));
        const ecoli = irca < 14 ? 0 : (az() < 0.6 ? entero(1, Math.round(irca * 2)) : 0);
        // pocos datos faltantes, como en la vida real
        muestras.push([sid++, a[0], fecha,
          az() < 0.03 ? null : ph,
          turb,
          az() < 0.05 ? null : cloro,
          colif, ecoli, r2(irca)]);
      }
    }
    muestras.sort((x, y) => (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : x[1] - y[1]));
    muestras.forEach((m, i) => { m[0] = i + 1; });
    ins("muestras", muestras);

    // ---------------- DOMICILIOS EN MEDELLÍN ----------------
    sql.push(`
CREATE TABLE zonas (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  comuna TEXT NOT NULL
);
CREATE TABLE repartidores (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  vehiculo TEXT NOT NULL,      -- 'bici', 'bici_electrica' o 'moto'
  fecha_ingreso TEXT NOT NULL  -- 'AAAA-MM-DD'
);
CREATE TABLE comercios (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL,     -- 'restaurante', 'farmacia', 'mercado', 'licores', 'panaderia'
  zona_id INTEGER NOT NULL REFERENCES zonas(id)
);
CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  repartidor_id INTEGER REFERENCES repartidores(id),  -- NULL si se canceló antes de asignarse
  comercio_id INTEGER NOT NULL REFERENCES comercios(id),
  zona_destino_id INTEGER NOT NULL REFERENCES zonas(id),
  fecha_hora TEXT NOT NULL,    -- 'AAAA-MM-DD HH:MM'
  distancia_km REAL NOT NULL,
  minutos_entrega INTEGER,     -- NULL si fue cancelado
  valor_pedido INTEGER NOT NULL,  -- COP
  tarifa_envio INTEGER NOT NULL,  -- COP que gana el repartidor por el envío
  propina INTEGER NOT NULL,       -- COP
  estado TEXT NOT NULL,        -- 'entregado' o 'cancelado'
  calificacion INTEGER         -- 1 a 5, NULL si el cliente no calificó
);`);

    const zonas = [
      ["La América", "12"], ["Laureles", "11"], ["Estadio", "11"], ["Belén", "16"], ["El Poblado", "14"],
      ["Candelaria (Centro)", "10"], ["Robledo", "7"], ["Castilla", "5"], ["Aranjuez", "4"], ["Buenos Aires", "9"],
      ["San Javier", "13"], ["Guayabal", "15"]
    ];
    ins("zonas", zonas.map((z, i) => [i + 1, z[0], z[1]]));
    const coords = [[0, 0], [1.5, 0.5], [2, 1.5], [0.5, -3], [6, -3], [4, 2], [0, 4], [3, 5], [5, 6], [6, 1], [-2, 1], [3, -4]];
    const dist = (a, b) => Math.hypot(coords[a - 1][0] - coords[b - 1][0], coords[a - 1][1] - coords[b - 1][1]);

    const nombres = ["Andrés", "Valentina", "Kevin", "Daniela", "Santiago", "Mariana", "Brayan", "Luisa", "Jhon", "Camila",
      "Sebastián", "Paula", "Esteban", "Yuliana", "Mateo", "Natalia", "Cristian", "Sara"];
    const apellidos = ["Gómez", "Restrepo", "Zapata", "Vélez", "Mejía", "Ospina", "Cardona", "Henao", "Arango", "Montoya"];
    const repartidores = [];
    for (let i = 1; i <= 18; i++) {
      const veh = i <= 6 ? "bici_electrica" : (i <= 9 ? "bici" : "moto");
      const anio = elegir([2024, 2025, 2025, 2026]);
      repartidores.push([i, nombres[i - 1] + " " + elegir(apellidos), veh,
        anio + "-" + String(entero(1, anio === 2026 ? 6 : 12)).padStart(2, "0") + "-" + String(entero(1, 28)).padStart(2, "0")]);
    }
    ins("repartidores", repartidores);

    const tiposComercio = [
      ["restaurante", ["Arepas La Mona", "Sancocho de la Abuela", "Pollo Dorado", "Wok Paisa", "Burger del Barrio", "Sushi Nube", "Bandeja y Algo", "Pizza Sabanera"]],
      ["farmacia", ["Droguería San Rafael", "Farmasalud", "Droguería La Economía"]],
      ["mercado", ["Mercamás", "Fruver El Campo", "Minimercado Doña Rosa"]],
      ["licores", ["Licorera La 70", "Estanco El Parche"]],
      ["panaderia", ["Pan del Valle", "Panadería Santa Clara", "Buñuelos Express"]]
    ];
    const comercios = [];
    let cid = 1;
    for (const [cat, lista] of tiposComercio) {
      for (const n of lista) comercios.push([cid++, n, cat, entero(1, zonas.length)]);
    }
    ins("comercios", comercios);

    // pedidos de julio a noviembre de 2026
    const pedidos = [];
    let pid = 1;
    const ini = Date.UTC(2026, 6, 1);
    const fin = Date.UTC(2026, 10, 30);
    const dias = Math.round((fin - ini) / 86400000) + 1;
    const pesoHora = [0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 4, 8, 9, 5, 3, 3, 4, 7, 9, 8, 6, 3, 1];
    const totalPeso = pesoHora.reduce((a, b) => a + b, 0);
    const horaAzar = () => { let x = az() * totalPeso; for (let h = 0; h < 24; h++) { x -= pesoHora[h]; if (x < 0) return h; } return 20; };
    for (let d = 0; d < dias; d++) {
      const fecha = new Date(ini + d * 86400000);
      const dow = fecha.getUTCDay();
      const n = entero(9, 16) + (dow === 5 || dow === 6 ? entero(5, 9) : 0) + (dow === 0 ? entero(2, 5) : 0);
      for (let k = 0; k < n; k++) {
        const com = elegir(comercios);
        const destino = az() < 0.6 ? com[3] : entero(1, zonas.length);
        const km = r2(Math.max(0.4, dist(com[3], destino) + entre(0.3, 2.2)));
        // repartidores que ya habían ingresado
        const fechaTxt = fecha.toISOString().slice(0, 10);
        let rep = elegir(repartidores);
        let tries = 0;
        while ((rep[3] > fechaTxt || rep[0] === 18 || (rep[2] !== "moto" && km > 7)) && tries < 30) { rep = elegir(repartidores); tries++; }
        if (rep[3] > fechaTxt || rep[0] === 18) rep = repartidores[0];
        const h = horaAzar();
        const fh = fechaTxt + " " + String(h).padStart(2, "0") + ":" + String(entero(0, 59)).padStart(2, "0");
        const cancelado = az() < 0.07;
        const sinAsignar = cancelado && az() < 0.4;
        const vel = rep[2] === "moto" ? 22 : (rep[2] === "bici_electrica" ? 18 : 13);
        const minutos = cancelado ? null : Math.round(8 + (km / vel) * 60 + entre(0, 14) + ((h >= 12 && h <= 13) || (h >= 18 && h <= 20) ? entre(2, 10) : 0));
        const valor = Math.round(entre(15000, com[2] === "mercado" ? 140000 : 75000) / 100) * 100;
        const tarifa = Math.round((4200 + km * 650 + ((h >= 19 || h <= 6) ? 800 : 0)) / 100) * 100;
        const propina = cancelado ? 0 : (az() < 0.35 ? elegir([1000, 2000, 2000, 3000, 5000]) : 0);
        const calif = cancelado ? null : (az() < 0.3 ? null : Math.max(1, Math.min(5, Math.round(5 - (minutos > 40 ? entre(1, 3) : entre(0, 1.2))))));
        pedidos.push([0, sinAsignar ? null : rep[0], com[0], destino, fh, km, minutos, valor, cancelado ? 0 : tarifa, propina,
          cancelado ? "cancelado" : "entregado", calif]);
      }
    }
    pedidos.sort((a, b) => (a[4] < b[4] ? -1 : a[4] > b[4] ? 1 : 0));
    pedidos.forEach((p) => { p[0] = pid++; });
    ins("pedidos", pedidos);


    // ---------------- CONTACT CENTER (para preparar entrevistas) ----------------
    sql.push(`
CREATE TABLE campanas (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL            -- 'servicio', 'ventas' o 'cobranza'
);
CREATE TABLE asesores (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  campana_id INTEGER NOT NULL REFERENCES campanas(id),
  fecha_ingreso TEXT NOT NULL,  -- 'AAAA-MM-DD'
  turno TEXT NOT NULL,          -- 'mañana' o 'tarde'
  en_piloto INTEGER NOT NULL    -- 1 si usa el asistente de IA desde el 2026-11-01
);
CREATE TABLE llamadas (
  id INTEGER PRIMARY KEY,
  asesor_id INTEGER NOT NULL REFERENCES asesores(id),
  fecha_hora TEXT NOT NULL,     -- 'AAAA-MM-DD HH:MM'
  duracion_seg INTEGER NOT NULL,
  motivo TEXT NOT NULL,         -- 'factura', 'falla técnica', 'cambio de plan', 'cancelación', 'información'
  resuelta_primer_contacto INTEGER NOT NULL, -- 1 o 0
  error_proceso INTEGER NOT NULL,            -- 1 si el control de calidad encontró un error del asesor
  transferida INTEGER NOT NULL,              -- 1 si se pasó a otra área
  csat INTEGER                  -- satisfacción 1 a 5, NULL si el cliente no respondió la encuesta
);`);
    const campanas = [[1, "Hogar servicio", "servicio"], [2, "Móvil servicio", "servicio"], [3, "Ventas portabilidad", "ventas"], [4, "Cartera", "cobranza"]];
    ins("campanas", campanas);
    const nombresA = ["Laura", "Juan Pablo", "Manuela", "Alejandro", "Isabella", "Samuel", "Juliana", "David", "Melissa", "Felipe",
      "Tatiana", "Miguel", "Carolina", "Jhonatan", "Estefanía", "Julián", "Verónica", "Óscar", "Alejandra", "Nicolás",
      "Daniela", "Héctor", "Lina", "Mauricio", "Ximena", "Fabián", "Diana", "Ricardo"];
    const asesores = [];
    for (let i = 1; i <= nombresA.length; i++) {
      const anio = elegir([2024, 2025, 2025, 2026, 2026]);
      const mesI = entero(1, anio === 2026 ? 9 : 12);
      asesores.push([i, nombresA[i - 1] + " " + elegir(apellidos), ((i - 1) % 4) + 1,
        anio + "-" + String(mesI).padStart(2, "0") + "-" + String(entero(1, 28)).padStart(2, "0"),
        i % 2 === 0 ? "tarde" : "mañana", i % 3 === 0 || i % 5 === 0 ? 1 : 0]);
    }
    ins("asesores", asesores);
    const motivos = ["factura", "factura", "falla técnica", "falla técnica", "cambio de plan", "cancelación", "información", "información"];
    const llamadas = [];
    const iniL = Date.UTC(2026, 9, 1), finL = Date.UTC(2026, 10, 30);
    const diasL = Math.round((finL - iniL) / 86400000) + 1;
    for (let d = 0; d < diasL; d++) {
      const fecha = new Date(iniL + d * 86400000);
      const dow = fecha.getUTCDay();
      if (dow === 0) continue; // domingo no se atiende
      const fechaTxt = fecha.toISOString().slice(0, 10);
      for (const a of asesores) {
        if (a[3] > fechaTxt) continue;
        if (az() < 0.08) continue; // día libre o ausencia
        const n = dow === 6 ? entero(4, 8) : entero(9, 15);
        for (let k = 0; k < n; k++) {
          const h = a[4] === "mañana" ? entero(7, 13) : entero(13, 20);
          const fh = fechaTxt + " " + String(h).padStart(2, "0") + ":" + String(entero(0, 59)).padStart(2, "0");
          const motivo = a[2] === 3 ? elegir(["cambio de plan", "información", "información", "cancelación"]) : (a[2] === 4 ? elegir(["factura", "factura", "información"]) : elegir(motivos));
          const mesesAntig = (Date.parse(fechaTxt) - Date.parse(a[3])) / (30 * 86400000);
          const novato = mesesAntig < 3 ? 0.08 : (mesesAntig < 8 ? 0.03 : 0);
          const dificil = motivo === "falla técnica" || motivo === "cancelación" ? 0.06 : 0;
          const piloto = a[5] === 1 && fechaTxt >= "2026-11-01" ? -0.045 : 0;
          const pErr = Math.max(0.01, 0.07 + novato + dificil + piloto + entre(-0.02, 0.02));
          const error = az() < pErr ? 1 : 0;
          const transf = az() < (motivo === "falla técnica" ? 0.22 : 0.07) ? 1 : 0;
          const resuelta = transf ? 0 : (az() < (error ? 0.45 : 0.82) ? 1 : 0);
          const dur = Math.round(entre(120, 420) + (motivo === "falla técnica" ? entre(60, 300) : 0) + (novato ? entre(30, 120) : 0) - (piloto ? 25 : 0));
          const csat = az() < 0.6 ? null : Math.max(1, Math.min(5, Math.round((resuelta ? 4.4 : 2.9) - (error ? 0.8 : 0) + entre(-1, 1))));
          llamadas.push([0, a[0], fh, dur, motivo, resuelta, error, transf, csat]);
        }
      }
    }
    llamadas.sort((x, y) => (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : x[1] - y[1]));
    llamadas.forEach((l, i) => { l[0] = i + 1; });
    ins("llamadas", llamadas);

    return sql.join("\n");
  }

  const TABLAS = {
    agua: ["departamentos", "municipios", "acueductos", "muestras"],
    domicilios: ["zonas", "repartidores", "comercios", "pedidos"],
    contacto: ["campanas", "asesores", "llamadas"]
  };

  const api = { construirSQL: construirSQL, TABLAS: TABLAS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.PracticaDatos = api;
})(typeof window !== "undefined" ? window : globalThis);
