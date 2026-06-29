// backend/server.js
const express = require('express');
const cors    = require('cors');
const db      = require('./db');

const app  = express();
const PORT = 3000;

function normalizarTexto(valor = '') {
  return String(valor).trim().replace(/\s+/g, ' ');
}

function validarAlumno(payload = {}) {
  const nombre = normalizarTexto(payload.nombre);
  const apellido = normalizarTexto(payload.apellido);
  const edad = Number.parseInt(payload.edad, 10);

  if (!nombre || !apellido || Number.isNaN(edad)) {
    return { error: 'Faltan campos válidos: nombre, apellido y edad' };
  }

  if (edad < 1 || edad > 99) {
    return { error: 'La edad debe estar entre 1 y 99 años' };
  }

  return { nombre, apellido, edad };
}

function buscarDuplicado(nombre, apellido, excludeId, callback) {
  let sql = `
    SELECT id
    FROM alumnos
    WHERE LOWER(TRIM(nombre)) = LOWER(TRIM(?))
      AND LOWER(TRIM(apellido)) = LOWER(TRIM(?))
  `;
  const params = [nombre, apellido];

  if (excludeId !== null && excludeId !== undefined) {
    sql += ' AND id <> ?';
    params.push(excludeId);
  }

  sql += ' LIMIT 1';

  db.query(sql, params, callback);
}

// ── Middlewares ──────────────────────────────────────────
app.use(cors());                   // permite peticiones desde el frontend
app.use(express.json());           // parsea body JSON

// ── RUTAS ────────────────────────────────────────────────

// GET /alumnos → obtener todos
app.get('/alumnos', (req, res) => {
  db.query('SELECT * FROM alumnos ORDER BY id', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET /alumnos/:id → obtener uno
app.get('/alumnos/:id', (req, res) => {
  db.query('SELECT * FROM alumnos WHERE id = ?', [req.params.id], (err, results) => {
    if (err)               return res.status(500).json({ error: err.message });
    if (!results.length)   return res.status(404).json({ error: 'Alumno no encontrado' });
    res.json(results[0]);
  });
});

// POST /alumnos → crear
app.post('/alumnos', (req, res) => {
  const alumno = validarAlumno(req.body);
  if (alumno.error) return res.status(400).json({ error: alumno.error });

  buscarDuplicado(alumno.nombre, alumno.apellido, null, (dupErr, duplicados) => {
    if (dupErr) return res.status(500).json({ error: dupErr.message });
    if (duplicados.length) {
      return res.status(409).json({ error: 'Ya existe un alumno con ese nombre y apellido' });
    }

    db.query(
      'INSERT INTO alumnos (nombre, apellido, edad) VALUES (?, ?, ?)',
      [alumno.nombre, alumno.apellido, alumno.edad],
      (err, result) => {
        if (err?.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ error: 'Ya existe un alumno con ese nombre y apellido' });
        }
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, ...alumno });
      }
    );
  });
});

// PUT /alumnos/:id → actualizar
app.put('/alumnos/:id', (req, res) => {
  const alumno = validarAlumno(req.body);
  if (alumno.error) return res.status(400).json({ error: alumno.error });

  buscarDuplicado(alumno.nombre, alumno.apellido, req.params.id, (dupErr, duplicados) => {
    if (dupErr) return res.status(500).json({ error: dupErr.message });
    if (duplicados.length) {
      return res.status(409).json({ error: 'Ya existe un alumno con ese nombre y apellido' });
    }

    db.query(
      'UPDATE alumnos SET nombre=?, apellido=?, edad=? WHERE id=?',
      [alumno.nombre, alumno.apellido, alumno.edad, req.params.id],
      (err, result) => {
        if (err?.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ error: 'Ya existe un alumno con ese nombre y apellido' });
        }
        if (err) return res.status(500).json({ error: err.message });
        if (!result.affectedRows) return res.status(404).json({ error: 'Alumno no encontrado' });
        res.json({ id: parseInt(req.params.id, 10), ...alumno });
      }
    );
  });
});

// DELETE /alumnos/:id → eliminar
app.delete('/alumnos/:id', (req, res) => {
  db.query('DELETE FROM alumnos WHERE id = ?', [req.params.id], (err, result) => {
    if (err)               return res.status(500).json({ error: err.message });
    if (!result.affectedRows) return res.status(404).json({ error: 'Alumno no encontrado' });
    res.json({ mensaje: 'Alumno eliminado correctamente' });
  });
});

// ── Inicio ───────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 API corriendo en http://localhost:${PORT}`);
  console.log(`   GET    http://localhost:${PORT}/alumnos`);
  console.log(`   POST   http://localhost:${PORT}/alumnos`);
  console.log(`   PUT    http://localhost:${PORT}/alumnos/:id`);
  console.log(`   DELETE http://localhost:${PORT}/alumnos/:id`);
});
