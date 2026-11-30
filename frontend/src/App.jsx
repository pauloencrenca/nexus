import { useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Departments from './pages/Departments.jsx';
import Users from './pages/Users.jsx';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState('Dashboard');

  function navigate(nextPage) {
    setPage(nextPage);
    setMenuOpen(false);
  }

  return (
    <div className="layout">
      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        currentPage={page}
        onNavigate={navigate}
      />

      <main className="content">
        <button
          className="menu-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menu"
        >
          ☰
        </button>

        {page === 'Dashboard' && <Dashboard />}
        {page === 'Departamentos' && <Departments />}
        {page === 'Usuários' && <Users />}
      </main>
    </div>
  );
}
