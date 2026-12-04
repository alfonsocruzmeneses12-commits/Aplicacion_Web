DROP DATABASE IF EXISTS techvolt;
CREATE DATABASE techvolt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE techvolt;

CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    marca VARCHAR(100) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL,
    imagen_url VARCHAR(255) DEFAULT 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=400&q=80',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Registros iniciales basados en el catálogo original de TechVolt
INSERT INTO productos (nombre, categoria, marca, precio, stock, imagen_url) VALUES
('Audífonos Gamer', 'Audio', 'HyperTech', 450.00, 15, 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=300&q=80'),
('Teclado RGB', 'Periféricos', 'MechKey', 680.00, 10, 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=300&q=80'),
('Mouse Ergonómico', 'Periféricos', 'LogiTechVolt', 250.00, 25, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=300&q=80'),
('Monitor 24"', 'Monitores', 'VisionPro', 2500.00, 6, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=300&q=80');
2. package.json (Dependencias del Proyecto)
JSON
{
  "name": "techvolt-tienda-crud",
  "version": "1.0.0",
  "description": "Sistema Web Full-Stack CRUD para Tienda de Electrónica TechVolt con Node.js, Express y MySQL",
  "main": "app.js",
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "mysql2": "^3.11.0"
  }
}