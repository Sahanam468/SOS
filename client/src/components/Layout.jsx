import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children, search, onSearch, placeholder = 'Search', extra }) {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <header className="hero">
        <div className="hero-top">
          <div className="who">
            <div className="avatar">{user.name?.[0]?.toUpperCase()}</div>
            <div>
              <h1>Welcome</h1>
              <p>{user.name}</p>
            </div>
          </div>
          <div className="hero-right">
            {extra}
            <Link className="round" to="/settings" title="Settings" style={{ display: 'grid', placeItems: 'center', textDecoration: 'none' }}>⚙</Link>
            <button className="round" onClick={logout} title="Logout">⏻</button>
          </div>
        </div>

        {user.role === 'volunteer' && (
          <nav className="switch">
            <NavLink to="/dashboard">Get help</NavLink>
            <NavLink to="/volunteer">Volunteer</NavLink>
          </nav>
        )}

        {onSearch && (
          <div className="searchbar">
            <input value={search} onChange={(e) => onSearch(e.target.value)} placeholder={placeholder} />
            <span>🔍</span>
          </div>
        )}
      </header>
      <main className="panel"><div className="inner">{children}</div></main>
    </div>
  );
}