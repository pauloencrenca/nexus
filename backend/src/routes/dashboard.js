import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

// GET /api/dashboard  -> devolve tudo que o dashboard precisa em um único JSON
router.get('/', async (req, res) => {
  try {
    // Promise.all executa as consultas ao mesmo tempo
    const [[users], [departments], [tasks], [byStatus], [byDepartment], [activity]] =
      await Promise.all([
        db.query('SELECT COUNT(*) AS total FROM users'),
        db.query('SELECT COUNT(*) AS total FROM departments'),
        db.query('SELECT COUNT(*) AS total FROM tasks'),
        db.query('SELECT status, COUNT(*) AS total FROM tasks GROUP BY status'),
        db.query(`SELECT d.name, COUNT(t.id) AS total
                  FROM departments d
                  LEFT JOIN tasks t ON t.department_id = d.id
                  GROUP BY d.id ORDER BY total DESC`),
        db.query(`SELECT l.action, l.entity, l.created_at, u.name AS user
                  FROM activity_logs l
                  LEFT JOIN users u ON u.id = l.user_id
                  ORDER BY l.created_at DESC LIMIT 6`),
      ]);

    res.json({
      totals: { users: users[0].total, departments: departments[0].total, tasks: tasks[0].total },
      byStatus, byDepartment, activity,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar o dashboard' });
  }
});

export default router;
