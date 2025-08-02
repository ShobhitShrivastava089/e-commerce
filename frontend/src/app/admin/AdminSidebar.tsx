import React from 'react';

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeTab, onTabChange }) => (
  <div className="sidebar">
    <div className="p-3">
      <h5 className="text-center mb-4">Admin Menu</h5>
      <nav className="nav flex-column">
        <a 
          className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`} 
          href="#" 
          onClick={() => onTabChange('dashboard')}
        >
          <i className="fas fa-tachometer-alt"></i>Dashboard
        </a>
        <a 
          className={`nav-link ${activeTab === 'products' ? 'active' : ''}`} 
          href="#" 
          onClick={() => onTabChange('products')}
        >
          <i className="fas fa-box"></i>Products
        </a>
        <a 
          className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`} 
          href="#" 
          onClick={() => onTabChange('orders')}
        >
          <i className="fas fa-shopping-cart"></i>Orders
        </a>
        <a 
          className={`nav-link ${activeTab === 'users' ? 'active' : ''}`} 
          href="#" 
          onClick={() => onTabChange('users')}
        >
          <i className="fas fa-users"></i>Users
        </a>
        <a 
          className={`nav-link ${activeTab === 'analytics' ? 'active' : ''}`} 
          href="#" 
          onClick={() => onTabChange('analytics')}
        >
          <i className="fas fa-chart-bar"></i>Analytics
        </a>
        <a 
          className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`} 
          href="#" 
          onClick={() => onTabChange('settings')}
        >
          <i className="fas fa-cog"></i>Settings
        </a>
      </nav>
    </div>
  </div>
);

export default AdminSidebar; 