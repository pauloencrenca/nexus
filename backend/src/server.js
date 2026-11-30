import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import dashboardRoutes from './routes/dashboard.js';
import departmentRoutes from './routes/departments.js';
import usersRoutes from './routes/users.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/users', usersRoutes);

app.listen(process.env.PORT || 3001, () =>
  console.log(`NEXUS API rodando na porta ${process.env.PORT || 3001}`)
);

