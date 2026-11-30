import { useEffect, useState } from 'react';
import {
  getUsers,
  getUserOptions,
  createUser,
  updateUser,
  deleteUser
} from '../services/api.js';

const initialForm = {
  name: '',
  email: '',
  password: '',
  role_id: '',
  department_id: '',
  active: true
};

export default function Users() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadUsers() {
    try {
      setLoading(true);
      setError('');

      const result = await getUsers({
        search,
        role_id: roleFilter,
        department_id: departmentFilter,
        active: activeFilter
      });

      setUsers(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadOptions() {
    try {
      const result = await getUserOptions();
      setRoles(result.roles);
      setDepartments(result.departments);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadOptions();
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 300);
    return () => clearTimeout(timer);
  }, [search, roleFilter, departmentFilter, activeFilter]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setError('');
  }

  function editUser(user) {
    setEditingId(user.id);

    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role_id: user.role_id ? String(user.role_id) : '',
      department_id: user.department_id ? String(user.department_id) : '',
      active: Boolean(user.active)
    });

    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role_id: form.role_id ? Number(form.role_id) : null,
      department_id: form.department_id
        ? Number(form.department_id)
        : null,
      active: form.active
    };

    if (editingId) {
      if (form.password) payload.password = form.password;
    } else {
      payload.password = form.password;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateUser(editingId, payload);
        setSuccess('Usuário atualizado com sucesso.');
      } else {
        await createUser(payload);
        setSuccess('Usuário cadastrado com sucesso.');
      }

      resetForm();
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleUser(user) {
    const newActive = !Boolean(user.active);

    if (!window.confirm(
      `Deseja ${newActive ? 'ativar' : 'desativar'} o usuário ${user.name}?`
    )) return;

    try {
      setError('');
      setSuccess('');

      await updateUser(user.id, {
        name: user.name,
        email: user.email,
        role_id: user.role_id,
        department_id: user.department_id,
        active: newActive
      });

      setSuccess(`Usuário ${newActive ? 'ativado' : 'desativado'} com sucesso.`);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(user) {
    if (!window.confirm(
      `Deseja realmente excluir o usuário ${user.name}? Esta ação não poderá ser desfeita.`
    )) return;

    try {
      setError('');
      setSuccess('');

      await deleteUser(user.id);
      setSuccess('Usuário excluído com sucesso.');

      if (editingId === user.id) resetForm();

      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  const totalActive = users.filter((user) => Boolean(user.active)).length;
  const totalInactive = users.length - totalActive;

  function formatDate(date) {
    if (!date) return '-';

    return new Date(date).toLocaleDateString('pt-BR');
  }

  return (
    <div className="departments-page users-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">GESTÃO ORGANIZACIONAL</span>
          <h1>Usuários</h1>
          <p>Gerencie os colaboradores, seus cargos e departamentos.</p>
        </div>

        <span className="page-counter">
          {users.length} usuários
        </span>
      </header>

      <section className="department-stats">
        <div className="card department-stat">
          <span>Usuários encontrados</span>
          <strong>{users.length}</strong>
        </div>

        <div className="card department-stat">
          <span>Ativos</span>
          <strong>{totalActive}</strong>
        </div>

        <div className="card department-stat">
          <span>Inativos</span>
          <strong>{totalInactive}</strong>
        </div>
      </section>

      <section className="card department-form-card">
        <div className="section-heading">
          <div>
            <h2>{editingId ? 'Editar usuário' : 'Novo usuário'}</h2>
            <p>
              {editingId
                ? 'Atualize os dados do colaborador.'
                : 'Cadastre um novo usuário na organização.'}
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              className="btn-secondary"
              onClick={resetForm}
            >
              Cancelar edição
            </button>
          )}
        </div>

        <form className="users-form" onSubmit={handleSubmit}>
          <label>
            Nome completo
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Nome do colaborador"
              maxLength={100}
              required
            />
          </label>

          <label>
            E-mail
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="usuario@empresa.com"
              maxLength={120}
              required
            />
          </label>

          <label>
            {editingId ? 'Nova senha (opcional)' : 'Senha'}
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder={editingId ? 'Deixe vazio para manter' : 'Mínimo de 8 caracteres'}
              minLength={8}
              maxLength={72}
              required={!editingId}
              autoComplete="new-password"
            />
          </label>

          <label>
            Cargo
            <select
              name="role_id"
              value={form.role_id}
              onChange={handleChange}
            >
              <option value="">Sem cargo</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Departamento
            <select
              name="department_id"
              value={form.department_id}
              onChange={handleChange}
            >
              <option value="">Sem departamento</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </label>

          {editingId && (
            <label className="user-active-field">
              <input
                type="checkbox"
                name="active"
                checked={form.active}
                onChange={handleChange}
              />
              Usuário ativo
            </label>
          )}

          <button className="btn-primary" disabled={saving}>
            {saving
              ? 'Salvando...'
              : editingId
                ? 'Salvar alterações'
                : 'Cadastrar usuário'}
          </button>
        </form>

        {error && <p className="feedback error">{error}</p>}
        {success && <p className="feedback success">{success}</p>}
      </section>

      <section className="card department-list-card">
        <div className="section-heading">
          <div>
            <h2>Usuários cadastrados</h2>
            <p>Pesquise e gerencie os colaboradores da organização.</p>
          </div>
        </div>

        <div className="users-filters">
          <input
            className="department-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquisar nome ou e-mail..."
          />

          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
          >
            <option value="">Todos os cargos</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>

          <select
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value)}
          >
            <option value="">Todos os departamentos</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>

          <select
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value)}
          >
            <option value="">Todas as situações</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
        </div>

        {loading ? (
          <p className="msg">Carregando usuários...</p>
        ) : users.length === 0 ? (
          <p className="empty-state">Nenhum usuário encontrado.</p>
        ) : (
          <div className="department-table-wrap">
            <table className="department-table users-table">
              <thead>
                <tr>
                  <th>Usuário</th>
                  <th>Cargo</th>
                  <th>Departamento</th>
                  <th>Cadastro</th>
                  <th>Situação</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </td>

                    <td>{user.role_name || 'Sem cargo'}</td>

                    <td>{user.department_name || 'Sem departamento'}</td>

                    <td>{formatDate(user.created_at)}</td>

                    <td>
                      <span className={`user-status ${user.active ? 'is-active' : 'is-inactive'}`}>
                        {user.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>

                    <td>
                      <div className="table-actions user-actions">
                        <button
                          className="btn-secondary"
                          onClick={() => editUser(user)}
                        >
                          Editar
                        </button>

                        <button
                          className="btn-secondary"
                          onClick={() => toggleUser(user)}
                        >
                          {user.active ? 'Desativar' : 'Ativar'}
                        </button>

                        <button
                          className="btn-danger"
                          onClick={() => handleDelete(user)}
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
