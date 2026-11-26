import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import dashboardRoutes from './routes/dashboard.js';

const app = express();
app.use(cors());          // permite o front-end acessar a API
app.use(express.json());  // converte o corpo das requisições JSON em objeto JS

app.use('/api/dashboard', dashboardRoutes);

app.listen(process.env.PORT || 3001, () =>
  console.log(`NEXUS API rodando na porta ${process.env.PORT || 3001}`)
);
