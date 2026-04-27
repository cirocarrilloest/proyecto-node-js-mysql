CREATE DATABASE IF NOT EXISTS barberia_db;
USE barberia_db;

-- Tabla de usuarios
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'barbero', 'cliente') DEFAULT 'cliente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- NUEVA TABLA: Servicios
CREATE TABLE services (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 60,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de citas (actualizada con service_id)
CREATE TABLE appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    client_id INT NOT NULL,
    barbero_id INT NOT NULL,
    service_id INT NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (barbero_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT,
    UNIQUE KEY unique_appointment (barbero_id, date, time)
);

-- Insertar servicios de ejemplo
INSERT INTO services (name, description, price, duration_minutes) VALUES 
('Corte de cabello', 'Corte tradicional a tijera o máquina', 15000, 30),
('Corte + Barba', 'Corte de cabello y arreglo de barba', 25000, 45),
('Afilitado','Afeitado clásico con navaja', 20000, 40),
('Corte infantil', 'Corte para niños menores de 12 años', 12000, 25),
('Tinte de cabello', 'Aplicación de tinte profesional', 50000, 90),
('Peinado', 'Peinado con productos de calidad', 18000, 30);

-- Insertar usuarios de ejemplo (contraseña: password123)
-- Nota: Los hashes son simulados, usa bcrypt para generar hashes reales
INSERT INTO users (name, email, password, role) VALUES 
('Admin', 'admin@barberia.com', '$2b$10$EjemploHashParaAdmin1234567890', 'admin'),
('Juan Perez', 'juan@barberia.com', '$2b$10$EjemploHashParaJuan1234567890', 'barbero'),
('Carlos Lopez', 'carlos@barberia.com', '$2b$10$EjemploHashParaCarlos1234567890', 'barbero'),
('Maria Garcia', 'maria@barberia.com', '$2b$10$EjemploHashParaMaria1234567890', 'barbero'),
('Cliente Demo', 'cliente@demo.com', '$2b$10$EjemploHashParaCliente1234567890', 'cliente');

-- Insertar algunas citas de ejemplo
INSERT INTO appointments (client_id, barbero_id, service_id, date, time, status) VALUES 
(5, 2, 1, CURDATE(), '10:00:00', 'confirmed'),
(5, 3, 2, CURDATE(), '11:00:00', 'pending'),
(5, 4, 3, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '14:00:00', 'confirmed');