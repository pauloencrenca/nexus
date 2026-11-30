import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

// Lista departamentos e quantidade de usuários e tarefas.
router.get('/', async (req, res) => {
  try {
    const [departments] = await db.execute(`
      SELECT
        d.id,
        d.name,
        d.description,
        COUNT(DISTINCT u.id) AS users_count,
        COUNT(DISTINCT t.id) AS tasks_count
      FROM departments d
      LEFT JOIN users u ON u.department_id = d.id
      LEFT JOIN tasks t ON t.department_id = d.id
      GROUP BY d.id, d.name, d.description
      ORDER BY d.name ASC
    `);

    res.json(departments);
  } catch (error) {
    console.error('Erro ao listar departamentos:', error);
    res.status(500).json({ error: 'Não foi possível listar os departamentos.' });
  }
});

// Cria departamento.
router.post('/', async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const description = typeof req.body.description === 'string'
      ? req.body.description.trim()
      : '';

    if (!name || name.length > 80 || description.length > 255) {
      return res.status(400).json({
        error: 'Informe um nome válido (até 80 caracteres) e uma descrição de até 255 caracteres.'
      });
    }

    const [result] = await db.execute(
      'INSERT INTO departments (name, description) VALUES (?, ?)',
      [name, description || null]
    );

    res.status(201).json({
      id: result.insertId,
      name,
      description: description || null,
      users_count: 0,
      tasks_count: 0
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Já existe um departamento com esse nome.' });
    }

    console.error('Erro ao criar departamento:', error);
    res.status(500).json({ error: 'Não foi possível criar o departamento.' });
  }
});

// Atualiza departamento.
router.put('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const description = typeof req.body.description === 'string'
      ? req.body.description.trim()
      : '';

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    if (!name || name.length > 80 || description.length > 255) {
      return res.status(400).json({
        error: 'Informe um nome válido (até 80 caracteres) e uma descrição de até 255 caracteres.'
      });
    }

    const [result] = await db.execute(
      'UPDATE departments SET name = ?, description = ? WHERE id = ?',
      [name, description || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Departamento não encontrado.' });
    }

    res.json({ id, name, description: description || null });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Já existe outro departamento com esse nome.' });
    }

    console.error('Erro ao atualizar departamento:', error);
    res.status(500).json({ error: 'Não foi possível atualizar o departamento.' });
  }
});

// Exclui somente departamentos sem usuários ou tarefas vinculados.
router.delete('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    const [departments] = await db.execute(
      'SELECT id FROM departments WHERE id = ?',
      [id]
    );

    if (departments.length === 0) {
      return res.status(404).json({ error: 'Departamento não encontrado.' });
    }

    const [[counts]] = await db.execute(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE department_id = ?) AS users_count,
        (SELECT COUNT(*) FROM tasks WHERE department_id = ?) AS tasks_count
    `, [id, id]);

    if (counts.users_count > 0 || counts.tasks_count > 0) {
      return res.status(409).json({
        error: 'Não é possível excluir: existem usuários ou tarefas vinculados a este departamento.',
        users_count: counts.users_count,
        tasks_count: counts.tasks_count
      });
    }

    await db.execute('DELETE FROM departments WHERE id = ?', [id]);

    res.json({ message: 'Departamento excluído com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir departamento:', error);
    res.status(500).json({ error: 'Não foi possível excluir o departamento.' });
  }
});

export default router;
