const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const API_URL = process.env.API_URL || 'http://127.0.0.1:3000/api';
const MAILPIT_URL = process.env.MAILPIT_URL || 'http://127.0.0.1:8025';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@gym.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ARCHIVO_CREDENCIALES =
  process.env.SEED_CREDENTIALS_FILE || path.join(os.tmpdir(), 'fitbook-seed-credentials.json');

const INSTRUCTORES = [
  ['Valentina Rojas', 'valentina.rojas@fitbook.co', 'Fuerza Funcional', 1, '07:00', '09:00'],
  ['Andrés Salazar', 'andres.salazar@fitbook.co', 'Fútbol Táctico', 2, '09:00', '11:00'],
  ['Camila Moreno', 'camila.moreno@fitbook.co', 'Cardio Intervalado', 3, '11:00', '13:00'],
  ['Sebastián Vargas', 'sebastian.vargas@fitbook.co', 'Acondicionamiento Deportivo', 4, '13:00', '15:00'],
  ['Lucía Herrera', 'lucia.herrera@fitbook.co', 'Movilidad y Equilibrio', 5, '15:00', '17:00'],
  ['Mateo Cárdenas', 'mateo.cardenas@fitbook.co', 'Entrenamiento de Potencia', 6, '17:00', '19:00'],
  ['Mariana Duque', 'mariana.duque@fitbook.co', 'Spinning Intervalado', 0, '18:00', '20:00'],
  ['Julián Ortega', 'julian.ortega@fitbook.co', 'Core y Estabilidad', 1, '19:00', '21:00'],
  ['Paula Giraldo', 'paula.giraldo@fitbook.co', 'Básquetbol Técnico', 2, '18:30', '20:30'],
  ['Emiliano Castillo', 'emiliano.castillo@fitbook.co', 'Yoga Restaurativo', 3, '06:30', '08:30'],
];

const COORDINADORES = [
  ['Daniela Pérez', 'daniela.perez@fitbook.co'],
  ['Fernando Ruiz', 'fernando.ruiz@fitbook.co'],
  ['Alexandra Molina', 'alexandra.molina@fitbook.co'],
  ['Diego Franco', 'diego.franco@fitbook.co'],
  ['Tatiana Bedoya', 'tatiana.bedoya@fitbook.co'],
];

const CLIENTES = [
  ['Juan Pablo Méndez', 'juan.mendez@fitbook.co'],
  ['María Fernanda López', 'maria.lopez@fitbook.co'],
  ['Carlos Alberto Soto', 'carlos.soto@fitbook.co'],
  ['Laura Cristina Vega', 'laura.vega@fitbook.co'],
  ['Nicolás Ramírez', 'nicolas.ramirez@fitbook.co'],
  ['Diana Marcela Cruz', 'diana.cruz@fitbook.co'],
  ['José Miguel Torres', 'jose.torres@fitbook.co'],
  ['Ana María Restrepo', 'ana.restrepo@fitbook.co'],
  ['Kevin Alexander Díaz', 'kevin.diaz@fitbook.co'],
  ['Sofía Isabel Cortés', 'sofia.cortes@fitbook.co'],
  ['Omar David Villamil', 'omar.villamil@fitbook.co'],
  ['Elena Patricia Vásquez', 'elena.vasquez@fitbook.co'],
  ['Mauricio Andrés León', 'mauricio.leon@fitbook.co'],
  ['Claudia Janeth Pinzón', 'claudia.pinson@fitbook.co'],
  ['Cristian Fabián Ríos', 'cristian.rios@fitbook.co'],
  ['Natalia Andrea Gómez', 'natalia.gomez@fitbook.co'],
  ['Felipe Santiago Orejuela', 'felipe.orejuela@fitbook.co'],
  ['Sara Isabel Aguilar', 'sara.aguilar@fitbook.co'],
  ['Andrés Felipe Mora', 'andres.mora@fitbook.co'],
  ['Rocío del Pilar Solano', 'rocio.solano@fitbook.co'],
];

const RECINTOS = [
  ['Cancha Central', 'Fútbol 5', 12, 'Cancha sintética para entrenamientos y partidos.'],
  ['Gimnasio Olympia', 'Gimnasio', 18, 'Salón principal de fuerza y entrenamiento funcional.'],
  ['Cancha Norte', 'Fútbol 8', 16, 'Cancha amplia para sesiones colectivas.'],
  ['Sala Acqua', 'Spinning', 14, 'Sala climatizada de ciclismo indoor.'],
  ['Cancha Horizonte', 'Tenis', 8, 'Cancha de tenis para clases técnicas.'],
  ['Sala Pulse', 'Funcional', 20, 'Espacio de circuitos y entrenamiento funcional.'],
  ['Cancha Aurora', 'Fútbol 7', 14, 'Cancha de fútbol reducido con iluminación.'],
  ['Sala Kinetic', 'Pilates', 12, 'Sala de pilates y control postural.'],
  ['Cancha Urbana', 'Básquetbol', 12, 'Cancha cubierta de básquetbol.'],
  ['Sala Summit', 'Yoga', 16, 'Sala tranquila para yoga y movilidad.'],
];

let contadorTelefono = 0;

function siguienteTelefono() {
  contadorTelefono += 1;
  return `+57300${String(1000000 + contadorTelefono).padStart(7, '0')}`;
}

function leerCredencialesGuardadas() {
  try {
    const datos = JSON.parse(fs.readFileSync(ARCHIVO_CREDENCIALES, 'utf8'));
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function guardarCredenciales(lista) {
  fs.writeFileSync(
    ARCHIVO_CREDENCIALES,
    JSON.stringify(lista.map(({ token, ...credencial }) => credencial), null, 2),
    { mode: 0o600 }
  );
}

function nombreUsuarioDesde(nombre) {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');
}

function generarPassword() {
  const aleatorio = crypto
    .randomBytes(18)
    .toString('base64url')
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 12);
  return `Fb${aleatorio}!`;
}

async function peticion(ruta, { metodo = 'GET', token = '', cuerpo } = {}) {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const texto = await respuesta.text();
  let datos = null;
  try {
    datos = texto ? JSON.parse(texto) : null;
  } catch {
    datos = texto;
  }
  if (!respuesta.ok) {
    const mensaje = datos?.errores?.join(' · ') || datos?.mensaje || texto || respuesta.statusText;
    throw new Error(`${metodo} ${ruta} -> ${respuesta.status}: ${mensaje}`);
  }
  return datos;
}

async function login(correo, password) {
  const datos = await peticion('/auth/login', {
    metodo: 'POST',
    cuerpo: { correo, password },
  });
  return { token: datos.token, usuario: datos.usuario };
}

async function correosExistentes(adminToken) {
  const usuarios = await peticion('/usuarios', { token: adminToken });
  return new Set((Array.isArray(usuarios) ? usuarios : []).map((u) => u.correo));
}

async function crearUsuarios({
  rol,
  lista,
  adminToken,
  existentes,
  credenciales,
  guardadas,
}) {
  for (const [nombre, correo] of lista) {
    if (existentes.has(correo)) {
      const previa = guardadas.find((u) => u.correo === correo);
      if (!previa) {
        console.log(`Omitido ${correo}: ya existe y no hay credencial guardada`);
        continue;
      }
      const sesion = await login(correo, previa.password);
      credenciales.push({
        rol,
        nombre,
        correo,
        password: previa.password,
        nombreUsuario: previa.nombreUsuario || nombreUsuarioDesde(nombre),
        telefono: previa.telefono || siguienteTelefono(),
        id: sesion.usuario._id,
        token: sesion.token,
      });
      console.log(`Reutilizado ${rol}: ${nombre} <${correo}>`);
      continue;
    }
    const password = generarPassword();
    const cuerpo = {
      correo,
      password,
      nombreUsuario: nombreUsuarioDesde(nombre),
      telefono: siguienteTelefono(),
    };
    if (rol === 'cliente') {
      await peticion('/auth/registro', { metodo: 'POST', cuerpo });
    } else {
      await peticion('/usuarios', {
        metodo: 'POST',
        token: adminToken,
        cuerpo: { ...cuerpo, rol, activo: true },
      });
    }
    const sesion = await login(correo, password);
    credenciales.push({
      rol,
      nombre,
      correo,
      password,
      nombreUsuario: cuerpo.nombreUsuario,
      telefono: cuerpo.telefono,
      id: sesion.usuario._id,
      token: sesion.token,
    });
    console.log(`Creado ${rol}: ${nombre} <${correo}>`);
  }
}

async function crearRecintos(adminToken) {
  const actuales = await peticion('/recintos', { token: adminToken });
  const porNombre = new Map((Array.isArray(actuales) ? actuales : []).map((r) => [r.nombre, r]));
  const recintos = [];
  for (const [nombre, tipo, capacidad, descripcion] of RECINTOS) {
    if (porNombre.has(nombre)) {
      recintos.push(porNombre.get(nombre));
      continue;
    }
    const recinto = await peticion('/recintos', {
      metodo: 'POST',
      token: adminToken,
      cuerpo: { nombre, tipo, capacidad, descripcion, activo: true },
    });
    recintos.push(recinto);
    console.log(`Creado recinto: ${nombre}`);
  }
  return recintos;
}

async function crearBloquesPorInstructor(instructores, recintos) {
  const bloques = [];
  for (let indice = 0; indice < instructores.length; indice += 1) {
    const instructor = instructores[indice];
    const recinto = recintos[indice % recintos.length];
    const [, , nombreClase, diaSemana, horaInicio, horaFin] = INSTRUCTORES[indice];
    const clases = await peticion('/clases?propias=true', { token: instructor.token });
    let clase = (Array.isArray(clases) ? clases : []).find((c) => c.nombre === nombreClase);
    if (!clase) {
      clase = await peticion('/clases', {
        metodo: 'POST',
        token: instructor.token,
        cuerpo: {
          nombre: nombreClase,
          tipoRutina: recinto.tipo,
          recinto: recinto._id,
          activa: true,
        },
      });
      console.log(`Creada clase: ${nombreClase} · ${instructor.correo}`);
    }
    const existentes = await peticion(`/bloques?instructor=${instructor.id}`, {
      token: instructor.token,
    });
    const yaExiste = (Array.isArray(existentes) ? existentes : []).some(
      (b) =>
        String(b.clase?._id || b.clase) === String(clase._id) &&
        Number(b.diaSemana) === diaSemana &&
        b.horaInicio === horaInicio
    );
    if (yaExiste) {
      const encontrado = existentes.find(
        (b) =>
          String(b.clase?._id || b.clase) === String(clase._id) &&
          Number(b.diaSemana) === diaSemana &&
          b.horaInicio === horaInicio
      );
      bloques.push({ bloque: encontrado, diaSemana });
      continue;
    }
    const bloque = await peticion('/bloques', {
      metodo: 'POST',
      token: instructor.token,
      cuerpo: {
        clase: clase._id,
        recinto: recinto._id,
        diaSemana,
        horaInicio,
        horaFin,
        capacidad: Math.min(12, Number(recinto.capacidad) || 12),
      },
    });
    bloques.push({ bloque, diaSemana });
    console.log(`Creado bloque: ${nombreClase} · ${recinto.nombre}`);
  }
  return bloques;
}

function proximaFecha(diaSemanaObjetivo) {
  const ahora = new Date();
  const fecha = new Date(
    Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), ahora.getUTCDate(), 12, 0, 0)
  );
  const delta = (diaSemanaObjetivo - fecha.getUTCDay() + 7) % 7 || 7;
  fecha.setUTCDate(fecha.getUTCDate() + delta);
  return fecha.toISOString().slice(0, 10);
}

async function crearReservas(clientes, bloques) {
  const reservas = [];
  for (let indice = 0; indice < clientes.length; indice += 1) {
    const cliente = clientes[indice];
    const { bloque, diaSemana } = bloques[indice % bloques.length];
    const fecha = proximaFecha(diaSemana);
    const propias = await peticion('/reservas/mias', { token: cliente.token });
    const existente = (Array.isArray(propias) ? propias : []).find(
      (r) =>
        String(r.bloque?._id || r.bloque) === String(bloque._id) &&
        String(r.fecha).slice(0, 10) === fecha &&
        r.estado !== 'cancelada'
    );
    if (existente) {
      reservas.push({ reserva: existente, cliente });
      console.log(`Reserva ya existente: ${cliente.correo} · ${fecha}`);
      continue;
    }
    const reserva = await peticion('/reservas', {
      metodo: 'POST',
      token: cliente.token,
      cuerpo: { bloqueId: bloque._id, fecha },
    });
    reservas.push({ reserva, cliente });
    console.log(`Reserva creada: ${cliente.correo} · ${fecha}`);
  }
  return reservas;
}

async function confirmarReservas(reservas, adminToken, cantidad) {
  for (const { reserva, cliente } of reservas.slice(0, cantidad)) {
    await peticion(`/reservas/${reserva._id}/confirmar`, {
      metodo: 'PATCH',
      token: adminToken,
    });
    console.log(`Reserva confirmada: ${cliente.correo}`);
  }
}

async function contarCorreosMailpit() {
  try {
    const respuesta = await fetch(`${MAILPIT_URL}/api/v1/messages`);
    if (!respuesta.ok) return null;
    const datos = await respuesta.json();
    if (Array.isArray(datos)) return datos.length;
    if (Array.isArray(datos.messages)) return datos.messages.length;
    return Number(datos.total) || 0;
  } catch {
    return null;
  }
}

async function verificarNotificaciones(todos, adminToken, asunto) {
  const faltantes = [];
  for (const usuario of todos) {
    const mias = await peticion('/notificaciones/mias', { token: usuario.token });
    if (!Array.isArray(mias) || mias.length === 0) {
      faltantes.push(usuario.correo);
    }
  }
  const todas = await peticion('/notificaciones?limite=200', { token: adminToken });
  const emailEnviados = (Array.isArray(todas) ? todas : []).filter(
    (n) => n.asunto === asunto && n.canal === 'email' && n.estado === 'enviado'
  ).length;
  return { faltantes, emailEnviados, totalRegistros: Array.isArray(todas) ? todas.length : 0 };
}

async function main() {
  if (!ADMIN_PASSWORD) {
    throw new Error('Configura ADMIN_PASSWORD en el entorno para ejecutar el seed');
  }
  const correosAntes = await contarCorreosMailpit();
  const admin = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
  const adminToken = admin.token;
  const existentes = await correosExistentes(adminToken);
  const guardadas = leerCredencialesGuardadas();
  const credenciales = [];

  await crearUsuarios({
    rol: 'instructor',
    lista: INSTRUCTORES.map(([nombre, correo]) => [nombre, correo]),
    adminToken,
    existentes,
    credenciales,
    guardadas,
  });
  await crearUsuarios({
    rol: 'coordinador',
    lista: COORDINADORES,
    adminToken,
    existentes,
    credenciales,
    guardadas,
  });
  await crearUsuarios({
    rol: 'cliente',
    lista: CLIENTES,
    adminToken,
    existentes,
    credenciales,
    guardadas,
  });

  const recintos = await crearRecintos(adminToken);
  const instructores = credenciales.filter((u) => u.rol === 'instructor');
  const clientes = credenciales.filter((u) => u.rol === 'cliente');
  const coordinadores = credenciales.filter((u) => u.rol === 'coordinador');

  if (!instructores.length || !clientes.length) {
    throw new Error('No hay instructores o clientes disponibles para crear reservas');
  }

  const bloques = await crearBloquesPorInstructor(instructores, recintos);
  const reservas = await crearReservas(clientes, bloques);
  await confirmarReservas(reservas, adminToken, 2);

  const asunto = 'Comunicado de escalabilidad FitBook';
  const previas = await peticion('/notificaciones?limite=200', { token: adminToken });
  const yaEnviado = (Array.isArray(previas) ? previas : []).filter(
    (n) => n.asunto === asunto && n.canal === 'email' && n.estado === 'enviado'
  );
  const envio = yaEnviado.length
    ? { totalDestinatarios: yaEnviado.length }
    : await peticion('/notificaciones/enviar-mensaje', {
        metodo: 'POST',
        token: adminToken,
        cuerpo: {
          rolDestino: 'todos',
          asunto,
          mensaje: 'Este mensaje verifica que las notificaciones llegan a todos los usuarios activos.',
        },
      });

  guardarCredenciales(credenciales);
  const todos = [...credenciales, { ...admin.usuario, token: adminToken, correo: ADMIN_EMAIL }];
  const verificacion = await verificarNotificaciones(todos, adminToken, asunto);
  const correosDespues = await contarCorreosMailpit();

  console.log('\n===== RESUMEN =====');
  console.log(`Instructores listos: ${instructores.length}`);
  console.log(`Coordinadores listos: ${coordinadores.length}`);
  console.log(`Clientes listos: ${clientes.length}`);
  console.log(`Recintos disponibles: ${recintos.length}`);
  console.log(`Reservas activas: ${reservas.length} (2 confirmadas, ${reservas.length - 2} pendientes)`);
  console.log(`Destinatarios del comunicado: ${envio.totalDestinatarios}`);
  console.log(`Notificaciones navegación sin recibir: ${verificacion.faltantes.length}`);
  console.log(`Notificaciones email enviadas del comunicado: ${verificacion.emailEnviados}`);
  console.log(`Correos en Mailpit antes/después: ${correosAntes}/${correosDespues}`);

  console.log('\n===== CREDENCIALES GENERADAS =====');
  for (const u of credenciales) {
    console.log(
      `${u.rol.padEnd(12)} | ${u.nombre.padEnd(24)} | ${u.correo.padEnd(30)} | ${u.password}`
    );
  }
}

main().catch((error) => {
  console.error('Error en el seed de escalabilidad:', error.message);
  process.exit(1);
});
