import React from 'react';

interface AdminNavbarProps {
  currentUser: { name: string };
  onProfile: () => void;
  onLogout: () => void;
}

const AdminNavbar: React.FC<AdminNavbarProps> = ({ currentUser, onProfile, onLogout }) => (
  <nav className="navbar navbar-expand-lg navbar-dark navbar-admin">
    <div className="container-fluid">
      <a className="navbar-brand" href="#">
        <img
          src="/images/white-transparent-logo.svg"
          alt="Coconutam"
          width="120"
        />
        <span className="ms-2">Admin Panel</span>
      </a>
      <div className="navbar-nav ms-auto">
        <div className="nav-item dropdown">
          <a
            className="nav-link dropdown-toggle"
            href="#"
            id="navbarDropdown"
            role="button"
            data-bs-toggle="dropdown"
          >
            <i className="fas fa-user me-2"></i>
            <span>{currentUser.name}</span>
          </a>
          <ul className="dropdown-menu">
            <li>
              <a className="dropdown-item" href="#" onClick={onProfile}>
                <i className="fas fa-user-cog me-2"></i>Profile
              </a>
            </li>
            <li>
              <a className="dropdown-item" href="#" onClick={onLogout}>
                <i className="fas fa-sign-out-alt me-2"></i>Logout
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </nav>
);

export default AdminNavbar; 