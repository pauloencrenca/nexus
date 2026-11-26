CREATE DATABASE IF NOT EXISTS nexus CHARACTER SET utf8mb4;
USE nexus;

CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,      -- ex: users.create
  description VARCHAR(150)
);
-- N:N entre cargos e permissões
CREATE TABLE role_permissions (
  role_id INT NOT NULL,
  permission_id INT NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);
CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255)
);
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT,
  department_id INT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);
CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  status ENUM('pendente','em_andamento','concluida') DEFAULT 'pendente',
  priority ENUM('baixa','media','alta') DEFAULT 'media',
  department_id INT,
  assigned_to INT,
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  action VARCHAR(100) NOT NULL,          -- ex: "criou tarefa"
  entity VARCHAR(50),                    -- ex: "tasks"
  entity_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE settings (
  `key` VARCHAR(80) PRIMARY KEY,
  value VARCHAR(255)
);

-- Dados de exemplo (as senhas reais serão geradas na etapa de login)
INSERT INTO roles (name) VALUES ('Administrador'),('Gerente'),('Colaborador');
INSERT INTO departments (name) VALUES ('Tecnologia'),('Financeiro'),('Marketing'),('RH');
INSERT INTO users (name,email,password_hash,role_id,department_id) VALUES
 ('Ana Souza','ana@nexus.com','temp',1,1),
 ('Bruno Lima','bruno@nexus.com','temp',2,2),
 ('Carla Dias','carla@nexus.com','temp',3,3),
 ('Diego Alves','diego@nexus.com','temp',3,1);
INSERT INTO tasks (title,status,priority,department_id,assigned_to) VALUES
 ('Atualizar servidor','concluida','alta',1,1),
 ('Fechar balanço','em_andamento','alta',2,2),
 ('Campanha de fim de ano','pendente','media',3,3),
 ('Corrigir bug do login','em_andamento','alta',1,4),
 ('Revisar contratos','pendente','baixa',4,2),
 ('Relatório mensal','concluida','media',2,2);
INSERT INTO activity_logs (user_id,action,entity,entity_id) VALUES
 (1,'criou a tarefa','tasks',1),(2,'concluiu a tarefa','tasks',6),
 (3,'editou o perfil','users',3),(4,'iniciou a tarefa','tasks',4);
