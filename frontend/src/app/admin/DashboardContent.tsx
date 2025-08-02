import React from 'react';
import { Product, Order, User } from './types';

interface DashboardContentProps {
  currentUser: User;
  products: Product[];
  orders: Order[];
  users: User[];
  onAddProduct: () => void;
  onTabChange: (tab: string) => void;
}

const DashboardContent: React.FC<DashboardContentProps> = ({ currentUser, products, orders, users, onAddProduct, onTabChange }) => (
  <div>
    <div className="d-flex justify-content-between align-items-center mb-4">
      <h2>Dashboard</h2>
      <div className="text-muted">
        Welcome back, {currentUser.name}!
      </div>
    </div>
    {/* Stats Cards */}
    <div className="row mb-4">
      <div className="col-md-3">
        <div className="stats-card">
          <h3>
            <i className="fas fa-box text-primary me-2"></i>Total Products
          </h3>
          <div className="number">{products.length}</div>
        </div>
      </div>
      <div className="col-md-3">
        <div className="stats-card">
          <h3>
            <i className="fas fa-shopping-cart text-success me-2"></i>Total Orders
          </h3>
          <div className="number">{orders.length}</div>
        </div>
      </div>
      <div className="col-md-3">
        <div className="stats-card">
          <h3>
            <i className="fas fa-users text-info me-2"></i>Total Users
          </h3>
          <div className="number">{users.length}</div>
        </div>
      </div>
      <div className="col-md-3">
        <div className="stats-card">
          <h3>
            <i className="fas fa-rupee-sign text-warning me-2"></i>Revenue
          </h3>
          <div className="number">₹{orders.reduce((sum, order) => sum + order.total, 0).toLocaleString()}</div>
        </div>
      </div>
    </div>
    {/* Recent Orders */}
    <div className="row">
      <div className="col-md-8">
        <div className="table-responsive">
          <h4>Recent Orders</h4>
          <div>
            {orders.slice(0, 5).map((order) => (
              <div key={order._id} className="d-flex justify-content-between align-items-center border-bottom py-2">
                <div>
                  <strong>{order.orderId}</strong><br />
                  <small className="text-muted">{new Date(order.createdAt).toLocaleDateString()}</small>
                </div>
                <div className="text-end">
                  <span className={`badge bg-${order.status === "pending" ? "warning" : order.status === "confirmed" ? "success" : "secondary"}`}>
                    {order.status}
                  </span><br />
                  <strong>₹{order.total}</strong>
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="text-muted">No recent orders</p>}
          </div>
        </div>
      </div>
      <div className="col-md-4">
        <div className="table-responsive">
          <h4>Quick Actions</h4>
          <div className="d-grid gap-2">
            <button className="btn btn-admin" onClick={onAddProduct}>
              <i className="fas fa-plus me-2"></i>Add New Product
            </button>
            <button className="btn btn-admin" onClick={() => onTabChange('analytics')}>
              <i className="fas fa-chart-line me-2"></i>View Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default DashboardContent; 