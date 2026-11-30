import { useEffect, useState } from 'react';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment
} from '../services/api.js';

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadDepartments() {
    try {
      setLoading(true);
      setError('');
      const result = await getDepartments();
      setDepartments(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDepartments();
  }, []);

  function resetForm() {
    setName('');
    setDescription('');
    setEditingId(null);
  }

  function editDepartment(department) {
    setEditingId(department.id);
    setName(department.name);
    setDescription(department.description || '');
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      setSaving(true);

      if (editingId) {
        await updateDepartment(editingId, { name, description });
        setSuccess('Departamento atualizado com sucesso.');
      } else {
        await createDepartment({ name, description });
        setSuccess('Departamento cadastrado com sucesso.');
      }

      resetForm();
      await loadDepartments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(department) {
    if (!window.confirm(`Deseja realmente excluir o departamento "${department.name}"?`)) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await deleteDepartment(department.id);
      setSuccess('Departamento excluído com sucesso.');
      if (editingId === department.id) resetForm();
      await loadDepartments();
    } catch (err) {
      setError(err.message);
    }
  }

  const filtered = departments.filter((department) =>
    department.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalUsers = departments.reduce((sum, item) => sum + Number(item.users_count), 0);
  const totalTasks = departments.reduce((sum, item) => sum + Number(item.tasks_count), 0);

  return (
    <div className="departments-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">GESTÃO ORGANIZACIONAL</span>
          <h1>Departamentos</h1>
          <p>Organize os setores e acompanhe suas equipes.</p>
        </div>
        <span className="page-counter">{departments.length} departamentos</span>
      </header>

      <section className="department-stats">
        <div className="card department-stat">
          <span>Total de departamentos</span>
          <strong>{departments.length}</strong>
        </div>
        <div className="card department-stat">
          <span>Usuários vinculados</span>
          <strong>{totalUsers}</strong>
        </div>
        <div className="card department-stat">
          <span>Tarefas vinculadas</span>
          <strong>{totalTasks}</strong>
        </div>
      </section>

      <section className="card department-form-card">
        <div className="section-heading">
          <div>
            <h2>{editingId ? 'Editar departamento' : 'Novo departamento'}</h2>
            <p>{editingId ? 'Atualize as informações do setor.' : 'Cadastre um novo setor na organização.'}</p>
          </div>
          {editingId && (
            <button type="button" className="btn-secondary" onClick={resetForm}>
              Cancelar edição
            </button>
          )}
        </div>

        <form className="department-form" onSubmit={handleSubmit}>
          <label>
            Nome do departamento
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Comercial"
              maxLength={80}
              required
            />
          </label>

          <label>
            Descrição
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Descreva a função deste departamento"
              maxLength={255}
            />
          </label>

          <button className="btn-primary" disabled={saving}>
            {saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Cadastrar departamento'}
          </button>
        </form>

        {error && <p className="feedback error">{error}</p>}
        {success && <p className="feedback success">{success}</p>}
      </section>

      <section className="card department-list-card">
        <div className="section-heading">
          <div>
            <h2>Departamentos cadastrados</h2>
            <p>Visualize e gerencie os setores da organização.</p>
          </div>
          <input
            className="department-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquisar departamento..."
          />
        </div>

        {loading ? (
          <p className="msg">Carregando departamentos...</p>
        ) : filtered.length === 0 ? (
          <p className="empty-state">Nenhum departamento encontrado.</p>
        ) : (
          <div className="department-table-wrap">
            <table className="department-table">
              <thead>
                <tr>
                  <th>Departamento</th>
                  <th>Usuários</th>
                  <th>Tarefas</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((department) => (
                  <tr key={department.id}>
                    <td>
                      <strong>{department.name}</strong>
                      <small>{department.description || 'Sem descrição cadastrada'}</small>
                    </td>
                    <td>{department.users_count}</td>
                    <td>{department.tasks_count}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn-secondary" onClick={() => editDepartment(department)}>
                          Editar
                        </button>
                        <button className="btn-danger" onClick={() => handleDelete(department)}>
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
