import { useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false); // controla a sidebar no celular

  return (
    <div className="layout">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="content">
        <button className="menu-btn" onClick={() => setMenuOpen(true)}>☰</button>
        <Dashboard />
      </main>
    </div>
  );
}
