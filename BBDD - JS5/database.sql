-- ============================================
-- PASO 1: Crear la base de datos y tabla
-- ============================================

CREATE DATABASE IF NOT EXISTS alumnosDB;
USE alumnosDB;

CREATE TABLE IF NOT EXISTS alumnos (
  id       INT          AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(50)  NOT NULL,
  apellido VARCHAR(50)  NOT NULL,
  edad     INT          NOT NULL,
  UNIQUE KEY uq_alumno_nombre_apellido (nombre, apellido)
);

-- ============================================
-- Insertar 5 alumnos de ejemplo
-- ============================================

INSERT INTO alumnos (nombre, apellido, edad) VALUES
  ('Lucía',    'García',    20),
  ('Martín',   'López',     22),
  ('Valentina','Fernández', 19),
  ('Tomás',    'Martínez',  21),
  ('Camila',   'Rodríguez', 23);
