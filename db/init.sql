-- Create database (already created by MYSQL_DATABASE env var, but kept for clarity)
CREATE DATABASE IF NOT EXISTS notes_db;
USE notes_db;

-- Notes table
CREATE TABLE IF NOT EXISTS notes (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    content     TEXT NOT NULL,
    color       VARCHAR(30) DEFAULT '#ffffff',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed data
INSERT INTO notes (title, content, color) VALUES
  ('Welcome to NoteVault! ', 'This is your first note. You can add, view, and delete notes from this board. Try adding one!', '#fef9c3'),
  ('Docker Compose Lab', 'This app is running inside 3 Docker containers: Frontend (Nginx), Backend (Python Flask), and Database (MySQL).', '#dbeafe'),
  ('Flask REST API', 'The backend exposes endpoints: GET /api/notes, POST /api/notes, DELETE /api/notes/:id, PUT /api/notes/:id', '#dcfce7'),
  ('MySQL Database', 'All notes are stored in a MySQL 8.0 database. The schema is initialized via db/init.sql mounted as an entrypoint script.', '#fce7f3');
