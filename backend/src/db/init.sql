CREATE DATABASE IF NOT EXISTS gestion_prestamos;
USE gestion_prestamos;
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS equipos (
  codigo VARCHAR(20) PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  categoria VARCHAR(80) NOT NULL,
  laboratorio VARCHAR(80) NOT NULL,
  estado ENUM('Disponible', 'Prestado', 'Mantenimiento', 'Baja') NOT NULL DEFAULT 'Disponible',
  responsable VARCHAR(120) NOT NULL
);

CREATE TABLE IF NOT EXISTS prestamos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  equipo_codigo VARCHAR(20) NOT NULL,
  solicitante VARCHAR(120) NOT NULL,
  fecha_prestamo DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_devolucion_estimada DATE NOT NULL,
  estado ENUM('Activo', 'Devuelto') NOT NULL DEFAULT 'Activo',
  observaciones VARCHAR(255) NULL,
  FOREIGN KEY (equipo_codigo) REFERENCES equipos(codigo)
);

INSERT INTO equipos (codigo, nombre, categoria, laboratorio, estado, responsable) VALUES
('EQ-001', 'PC Dell OptiPlex 7090', 'Computador de escritorio', 'Laboratorio de Redes', 'Disponible', 'Ing. Luis Castillo'),
('EQ-002', 'Router Cisco 2911', 'Networking', 'Laboratorio de Redes', 'Prestado', 'Ing. Luis Castillo'),
('EQ-003', 'Switch Cisco Catalyst 2960', 'Networking', 'Laboratorio de Redes', 'Disponible', 'Ing. Luis Castillo'),
('EQ-004', 'Proyector Epson PowerLite', 'Audiovisual', 'Laboratorio de Software', 'Mantenimiento', 'Cristina Belén Enríquez Sánchez'),
('EQ-005', 'Servidor HP ProLiant DL360', 'Servidor', 'Laboratorio de Base de Datos', 'Disponible', 'Cristina Belén Enríquez Sánchez'),
('EQ-006', 'Access Point Ubiquiti UniFi', 'Networking', 'Laboratorio de Redes', 'Baja', 'Ing. Luis Castillo'),
('EQ-007', 'Laptop Lenovo ThinkPad T14', 'Computador portatil', 'Laboratorio de Software', 'Disponible', 'Cristina Belén Enríquez Sánchez')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

INSERT INTO prestamos (equipo_codigo, solicitante, fecha_prestamo, fecha_devolucion_estimada, estado, observaciones) VALUES
('EQ-002', 'Cristina Belén Enríquez Sánchez', '2026-07-28 09:00:00', '2026-08-04', 'Activo', 'Practica de configuracion de enrutamiento');
