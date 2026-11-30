const items = [
  'Dashboard',
  'Usuários',
  'Cargos',
  'Departamentos',
  'Tarefas',
  'Histórico',
  'Perfil',
  'Configurações'
];

export default function Sidebar({ open, onClose, currentPage, onNavigate }) {
  const availablePages = ['Dashboard', 'Usuários', 'Departamentos'];

  return (
    <>
      {open && <div className="overlay" onClick={onClose} />}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="logo">NEXUS</div>

        <nav>
          {items.map((name) => {
            const available = availablePages.includes(name);

            return (
              <a
                key={name}
                href="#"
                className={currentPage === name ? 'active' : ''}
                onClick={(event) => {
                  event.preventDefault();
                  if (available) onNavigate(name);
                }}
                aria-disabled={!available}
                title={!available ? 'Em desenvolvimento' : ''}
              >
                {name}
                {!available && (
                  <span className="nav-soon">Em breve</span>
                )}
              </a>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
