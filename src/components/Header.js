import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';

export default function Header() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const handleLogout = async () => {
    await logout().catch(() => {});
    navigate('/');
  };

  return (
    <header className={`site-header ${pathname === '/' ? 'is-overlay' : ''}`}>
      <div className="container header-row">
        <Link to="/" className="logo">Food<span>Zero</span></Link>
        <button
          type="button"
          className={`burger ${open ? 'is-open' : ''}`}
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
        </button>
        <nav className={`nav ${open ? 'is-open' : ''}`}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/menu">Menu</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/reservation">Reservation</NavLink>
          {user ? (
            <>
              <NavLink to="/profile" className="nav-user">{user.name}</NavLink>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-outline btn-sm">Log in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
