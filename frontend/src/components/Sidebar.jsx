const items = [
  'Dashboard', 'Usuários', 'Cargos', 'Departamentos',
  'Tarefas', 'Histórico', 'Perfil', 'Configurações',
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div className="overlay" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="logo">NEXUS</div>
        <nav>
          {items.map((name, i) => (
            <a key={name} className={i === 0 ? 'active' : ''}>{name}</a>
          ))}
        </nav>
      </aside>
    </>
  );
}
