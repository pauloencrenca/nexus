import mysql from 'mysql2/promise';
import 'dotenv/config';

// Pool = conjunto de conexões reutilizáveis (mais eficiente que abrir uma por requisição)
export const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
