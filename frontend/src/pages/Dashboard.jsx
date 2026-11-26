import { useEffect, useState } from 'react';
import { getDashboard } from '../services/api.js';
import StatCard from '../components/StatCard.jsx';

const STATUS = {
  pendente:     { label: 'Pendente',     color: '#6b7280' },
  em_andamento: { label: 'Em andamento', color: '#a855f7' },
  concluida:    { label: 'Concluída',    color: '#7c3aed' },
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  // Roda uma vez, quando a página abre: busca os dados na API
  useEffect(() => {
    getDashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="msg">⚠ {error}. O back-end está rodando?</p>;
  if (!data) return <p className="msg">Carregando...</p>;

  // Monta o gradiente do gráfico de rosca a partir dos números do banco
  const total = data.byStatus.reduce((s, i) => s + i.total, 0) || 1;
  let start = 0;
  const slices = data.byStatus.map((i) => {
    const end = start + (i.total / total) * 100;
    const part = `${STATUS[i.status].color} ${start}% ${end}%`;
    start = end;
    return part;
  });
  const maxDept = Math.max(...data.byDepartment.map((d) => d.total), 1);

  return (
    <>
      <h1>Central de Operações</h1>

      <section className="grid stats">
        <StatCard label="Usuários" value={data.totals.users} />
        <StatCard label="Departamentos" value={data.totals.departments} />
        <StatCard label="Tarefas" value={data.totals.tasks} />
      </section>

      <section className="grid panels">
        <div className="card">
          <h2>Tarefas por status</h2>
          <div className="donut-wrap">
            <div className="donut" style={{ background: `conic-gradient(${slices.join(',')})` }}>
              <span>{total}</span>
            </div>
            <ul className="legend">
              {data.byStatus.map((i) => (
                <li key={i.status}>
                  <i style={{ background: STATUS[i.status].color }} />
                  {STATUS[i.status].label} — {i.total}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card">
          <h2>Tarefas por departamento</h2>
          {data.byDepartment.map((d) => (
            <div className="bar-row" key={d.name}>
              <span>{d.name}</span>
              <div className="bar"><div style={{ width: `${(d.total / maxDept) * 100}%` }} /></div>
              <b>{d.total}</b>
            </div>
          ))}
        </div>

        <div className="card wide">
          <h2>Atividade recente</h2>
          <ul className="activity">
            {data.activity.map((a, i) => (
              <li key={i}>
                <span><b>{a.user ?? 'Sistema'}</b> {a.action}</span>
                <time>{new Date(a.created_at).toLocaleString('pt-BR')}</time>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
