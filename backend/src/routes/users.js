import { Router } from 'express';
import bcrypt from 'bcrypt';
import { db } from '../db.js';

const router = Router();

function validId(value) {
  return value === null || value === undefined || value === ''
    ? null
    : Number.isInteger(Number(value)) && Number(value) > 0
      ? Number(value)
      : false;
}

async function validateRelations(roleId, departmentId) {
  if (roleId !== null) {
    const [roles] = await db.execute(
      'SELECT id FROM roles WHERE id = ?',
      [roleId]
    );
    if (!roles.length) return 'Cargo não encontrado.';
  }

  if (departmentId !== null) {
    const [departments] = await db.execute(
      'SELECT id FROM departments WHERE id = ?',
      [departmentId]
    );
    if (!departments.length) return 'Departamento não encontrado.';
  }

  return null;
}

// Opções para os formulários.
router.get('/options', async (req, res) => {
  try {
    const [[roles], [departments]] = await Promise.all([
      db.execute('SELECT id, name FROM roles ORDER BY name'),
      db.execute('SELECT id, name FROM departments ORDER BY name')
    ]);

    res.json({ roles, departments });
  } catch (error) {
    console.error('Erro ao carregar opções:', error);
    res.status(500).json({ error: 'Não foi possível carregar cargos e departamentos.' });
  }
});

// Lista usuários sem expor suas senhas.
router.get('/', async (req, res) => {
  try {
    const { search = '', role_id, department_id, active } = req.query;

    const conditions = [];
    const params = [];

    if (search.trim()) {
      conditions.push('(u.name LIKE ? OR u.email LIKE ?)');
      params.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (role_id !== undefined && role_id !== '') {
      const id = validId(role_id);
      if (id === false) {
        return res.status(400).json({ error: 'Cargo inválido.' });
      }
      conditions.push('u.role_id = ?');
      params.push(id);
    }

    if (department_id !== undefined && department_id !== '') {
      const id = validId(department_id);
      if (id === false) {
        return res.status(400).json({ error: 'Departamento inválido.' });
      }
      conditions.push('u.department_id = ?');
      params.push(id);
    }

    if (active !== undefined && active !== '') {
      if (!['true', 'false', '1', '0'].includes(active)) {
        return res.status(400).json({ error: 'Filtro de situação inválido.' });
      }
      conditions.push('u.active = ?');
      params.push(['true', '1'].includes(active) ? 1 : 0);
    }

    const where = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const [users] = await db.execute(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.role_id,
        r.name AS role_name,
        u.department_id,
        d.name AS department_name,
        u.active,
        u.created_at
      FROM users u
      LEFT JOIN roles r ON r.id = u.role_id
      LEFT JOIN departments d ON d.id = u.department_id
      ${where}
      ORDER BY u.name ASC
    `, params);

    res.json(users);
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({ error: 'Não foi possível listar os usuários.' });
  }
});

// Cadastra usuário.
router.post('/', async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    const roleId = validId(req.body.role_id);
    const departmentId = validId(req.body.department_id);

    if (!name || name.length > 100) {
      return res.status(400).json({ error: 'Informe um nome com até 100 caracteres.' });
    }

    if (!email || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Informe um e-mail válido.' });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({ error: 'A senha deve ter entre 8 e 72 caracteres.' });
    }

    if (roleId === false || departmentId === false) {
      return res.status(400).json({ error: 'Cargo ou departamento inválido.' });
    }

    const relationError = await validateRelations(roleId, departmentId);
    if (relationError) {
      return res.status(400).json({ error: relationError });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await db.execute(`
      INSERT INTO users (name, email, password_hash, role_id, department_id, active)
      VALUES (?, ?, ?, ?, ?, TRUE)
    `, [name, email, passwordHash, roleId, departmentId]);

    res.status(201).json({
      id: result.insertId,
      name,
      email,
      role_id: roleId,
      department_id: departmentId,
      active: true,
      message: 'Usuário cadastrado com sucesso.'
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Já existe um usuário com esse e-mail.' });
    }

    console.error('Erro ao cadastrar usuário:', error);
    res.status(500).json({ error: 'Não foi possível cadastrar o usuário.' });
  }
});

// Atualiza os dados de um usuário.
router.put('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : '';

    const roleId = validId(req.body.role_id);
    const departmentId = validId(req.body.department_id);
    const { active, password } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    if (!name || name.length > 100) {
      return res.status(400).json({ error: 'Informe um nome com até 100 caracteres.' });
    }

    if (!email || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Informe um e-mail válido.' });
    }

    if (roleId === false || departmentId === false) {
      return res.status(400).json({ error: 'Cargo ou departamento inválido.' });
    }

    if (typeof active !== 'boolean') {
      return res.status(400).json({ error: 'Informe se o usuário está ativo.' });
    }

    if (password !== undefined && password !== '' &&
        (typeof password !== 'string' || password.length < 8 || password.length > 72)) {
      return res.status(400).json({ error: 'A nova senha deve ter entre 8 e 72 caracteres.' });
    }

    const relationError = await validateRelations(roleId, departmentId);
    if (relationError) {
      return res.status(400).json({ error: relationError });
    }

    const [existing] = await db.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (!existing.length) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    if (password) {
      const passwordHash = await bcrypt.hash(password, 12);

      await db.execute(`
        UPDATE users
        SET name = ?, email = ?, role_id = ?, department_id = ?,
            active = ?, password_hash = ?
        WHERE id = ?
      `, [name, email, roleId, departmentId, active, passwordHash, id]);
    } else {
      await db.execute(`
        UPDATE users
        SET name = ?, email = ?, role_id = ?, department_id = ?, active = ?
        WHERE id = ?
      `, [name, email, roleId, departmentId, active, id]);
    }

    res.json({ message: 'Usuário atualizado com sucesso.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Já existe outro usuário com esse e-mail.' });
    }

    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ error: 'Não foi possível atualizar o usuário.' });
  }
});

// Exclusão protegida: preserva tarefas e histórico.
router.delete('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido.' });
    }

    const [users] = await db.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (!users.length) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    const [[counts]] = await db.execute(`
      SELECT
        (SELECT COUNT(*) FROM tasks WHERE assigned_to = ?) AS tasks_count,
        (SELECT COUNT(*) FROM activity_logs WHERE user_id = ?) AS logs_count
    `, [id, id]);

    if (Number(counts.tasks_count) > 0 || Number(counts.logs_count) > 0) {
      return res.status(409).json({
        error: 'Não é possível excluir: este usuário possui tarefas ou registros no histórico. Desative-o para preservar os dados.',
        tasks_count: Number(counts.tasks_count),
        logs_count: Number(counts.logs_count)
      });
    }

    await db.execute('DELETE FROM users WHERE id = ?', [id]);

    res.json({ message: 'Usuário excluído com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir usuário:', error);
    res.status(500).json({ error: 'Não foi possível excluir o usuário.' });
  }
});

export default router;
