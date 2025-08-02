'use client';

import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  size: string;
  description: string;
  images: string[];
  tags: string[];
}

interface Order {
  _id: string;
  orderId: string;
  userId: string;
  total: number;
  status: string;
  createdAt: string;
}

const AdminDashboard: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [messageModalContent, setMessageModalContent] = useState({ title: '', message: '' });
  const [confirmModalContent, setConfirmModalContent] = useState({ title: '', message: '', onConfirm: () => {} });
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    size: '',
    description: '',
    images: '',
    tags: ''
  });

  const API_BASE_URL = "http://localhost:5000/api";

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token || !user.id) {
      window.location.href = "/login";
      return;
    }

    if (user.role !== "admin") {
      window.location.href = "/";
      return;
    }

    setCurrentUser(user);
    loadDashboard();
  };

  const apiCall = async (endpoint: string, options: any = {}) => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "API call failed");
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  };

  const loadDashboard = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        apiCall("/products?limit=1000"),
        apiCall("/orders"),
      ]);

      setProducts(productsRes.data.products);
      setOrders(ordersRes.data.orders);
    } catch (error) {
      console.error("Error loading dashboard:", error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await apiCall("/auth/all");
      setUsers(response.data.users);
    } catch (error) {
      console.error("Error loading users:", error);
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'users') {
      loadUsers();
    }
  };

  const showAddProduct = () => {
    setEditingProductId(null);
    setFormData({
      name: '',
      category: '',
      price: '',
      stock: '',
      size: '',
      description: '',
      images: '',
      tags: ''
    });
    setShowAddProductModal(true);
  };

  const editProduct = async (productId: string) => {
    try {
      const response = await apiCall(`/products/${productId}`);
      const product = response.data.product;

      setFormData({
        name: product.name,
        category: product.category,
        price: product.price.toString(),
        stock: product.stock.toString(),
        size: product.size,
        description: product.description,
        images: product.images.join("\n"),
        tags: product.tags.join(", ")
      });

      setEditingProductId(productId);
      setShowAddProductModal(true);
    } catch (error) {
      showDialog("Error loading product: " + (error as Error).message, "Error");
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    const productData = {
      name: formData.name,
      category: formData.category,
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      size: formData.size,
      description: formData.description,
      images: formData.images.split("\n").filter((url) => url.trim()),
      tags: formData.tags.split(",").map((tag) => tag.trim()).filter((tag) => tag),
      currency: "INR",
    };

    try {
      if (editingProductId) {
        await apiCall(`/products/${editingProductId}`, {
          method: "PUT",
          body: JSON.stringify(productData),
        });
        showDialog("Product updated successfully!", "Success");
      } else {
        await apiCall("/products", {
          method: "POST",
          body: JSON.stringify(productData),
        });
        showDialog("Product added successfully!", "Success");
      }

      setShowAddProductModal(false);
      setEditingProductId(null);
      setFormData({
        name: '',
        category: '',
        price: '',
        stock: '',
        size: '',
        description: '',
        images: '',
        tags: ''
      });
      loadDashboard();
    } catch (error) {
      showDialog("Error saving product: " + (error as Error).message, "Error");
    }
  };

  const deleteProduct = async (productId: string) => {
    showConfirm("Are you sure you want to delete this product?", async () => {
      try {
        await apiCall(`/products/${productId}`, {
          method: "DELETE"
        });
        showDialog("Product deleted successfully!", "Success");
        loadDashboard();
      } catch (error) {
        showDialog("Error deleting product: " + (error as Error).message, "Error");
      }
    }, "Delete Product");
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const showDialog = (message: string, title: string = "Message") => {
    setMessageModalContent({ title, message });
    setShowMessageModal(true);
  };

  const showConfirm = (message: string, onConfirm: () => void, title: string = "Confirm") => {
    setConfirmModalContent({ title, message, onConfirm });
    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    setShowConfirmModal(false);
    confirmModalContent.onConfirm();
  };

  if (!currentUser) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Head>
        <title>Admin Dashboard - Coconutam</title>
        <link
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css"
          rel="stylesheet"
        />
      </Head>

      <div className="admin-dashboard">
        <style jsx>{`
          .admin-dashboard {
            min-height: 100vh;
            background: #f8f9fa;
          }
          .sidebar {
            min-height: 100vh;
            background: #2c3e50;
            color: white;
          }
          .sidebar .nav-link {
            color: #ecf0f1;
            padding: 12px 20px;
            border-radius: 5px;
            margin: 2px 0;
            cursor: pointer;
          }
          .sidebar .nav-link:hover,
          .sidebar .nav-link.active {
            background: #34495e;
            color: white;
          }
          .sidebar .nav-link i {
            width: 20px;
            margin-right: 10px;
          }
          .main-content {
            background: #f8f9fa;
            min-height: 100vh;
          }
          .stats-card {
            background: white;
            border-radius: 10px;
            padding: 20px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            margin-bottom: 20px;
          }
          .stats-card h3 {
            color: #2c3e50;
            margin-bottom: 10px;
          }
          .stats-card .number {
            font-size: 2rem;
            font-weight: bold;
            color: #27ae60;
          }
          .table-responsive {
            background: white;
            border-radius: 10px;
            padding: 20px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          }
          .btn-admin {
            background: #2c3e50;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 5px;
          }
          .btn-admin:hover {
            background: #34495e;
            color: white;
          }
          .navbar-admin {
            background: #34495e !important;
          }
        `}</style>

        {/* Admin Navigation */}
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
                    <a className="dropdown-item" href="#" onClick={() => handleTabChange('settings')}>
                      <i className="fas fa-user-cog me-2"></i>Profile
                    </a>
                  </li>
                  <li>
                    <a className="dropdown-item" href="#" onClick={logout}>
                      <i className="fas fa-sign-out-alt me-2"></i>Logout
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </nav>

        <div className="container-fluid">
          <div className="row">
            {/* Sidebar */}
            <div className="col-md-3 col-lg-2 px-0">
              <div className="sidebar">
                <div className="p-3">
                  <h5 className="text-center mb-4">Admin Menu</h5>
                  <nav className="nav flex-column">
                    <a 
                      className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`} 
                      href="#" 
                      onClick={() => handleTabChange('dashboard')}
                    >
                      <i className="fas fa-tachometer-alt"></i>Dashboard
                    </a>
                    <a 
                      className={`nav-link ${activeTab === 'products' ? 'active' : ''}`} 
                      href="#" 
                      onClick={() => handleTabChange('products')}
                    >
                      <i className="fas fa-box"></i>Products
                    </a>
                    <a 
                      className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`} 
                      href="#" 
                      onClick={() => handleTabChange('orders')}
                    >
                      <i className="fas fa-shopping-cart"></i>Orders
                    </a>
                    <a 
                      className={`nav-link ${activeTab === 'users' ? 'active' : ''}`} 
                      href="#" 
                      onClick={() => handleTabChange('users')}
                    >
                      <i className="fas fa-users"></i>Users
                    </a>
                    <a 
                      className={`nav-link ${activeTab === 'analytics' ? 'active' : ''}`} 
                      href="#" 
                      onClick={() => handleTabChange('analytics')}
                    >
                      <i className="fas fa-chart-bar"></i>Analytics
                    </a>
                    <a 
                      className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`} 
                      href="#" 
                      onClick={() => handleTabChange('settings')}
                    >
                      <i className="fas fa-cog"></i>Settings
                    </a>
                  </nav>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="col-md-9 col-lg-10">
              <div className="main-content p-4">
                {/* Dashboard Content */}
                {activeTab === 'dashboard' && (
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
                            <button className="btn btn-admin" onClick={showAddProduct}>
                              <i className="fas fa-plus me-2"></i>Add New Product
                            </button>
                            <button className="btn btn-admin" onClick={() => handleTabChange('analytics')}>
                              <i className="fas fa-chart-line me-2"></i>View Analytics
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Products Content */}
                {activeTab === 'products' && (
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h2>Products Management</h2>
                      <button className="btn btn-admin" onClick={showAddProduct}>
                        <i className="fas fa-plus me-2"></i>Add Product
                      </button>
                    </div>

                    <div className="table-responsive">
                      <div>
                        {products.map((product) => (
                          <div key={product._id} className="d-flex justify-content-between align-items-center border-bottom py-2">
                            <div className="d-flex align-items-center">
                              <img 
                                src={product.images[0] || "/images/co-bowl.png"} 
                                alt={product.name} 
                                style={{ width: '50px', height: '50px', objectFit: 'cover' }} 
                                className="me-3"
                              />
                              <div>
                                <strong>{product.name}</strong><br />
                                <small className="text-muted">{product.category} • Stock: {product.stock}</small>
                              </div>
                            </div>
                            <div className="text-end">
                              <strong>₹{product.price}</strong><br />
                              <div className="btn-group btn-group-sm">
                                <button className="btn btn-outline-primary" onClick={() => editProduct(product._id)}>
                                  Edit
                                </button>
                                <button className="btn btn-outline-danger" onClick={() => deleteProduct(product._id)}>
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {products.length === 0 && <p className="text-muted">No products found</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Orders Content */}
                {activeTab === 'orders' && (
                  <div>
                    <h2>Orders Management</h2>
                    <div className="table-responsive">
                      <div>
                        {orders.map((order) => (
                          <div key={order._id} className="d-flex justify-content-between align-items-center border-bottom py-2">
                            <div>
                              <strong>{order.orderId}</strong><br />
                              <small className="text-muted">{order.userId} • {new Date(order.createdAt).toLocaleDateString()}</small>
                            </div>
                            <div className="text-end">
                              <span className={`badge bg-${order.status === "pending" ? "warning" : order.status === "confirmed" ? "success" : "secondary"}`}>
                                {order.status}
                              </span><br />
                              <strong>₹{order.total}</strong>
                            </div>
                          </div>
                        ))}
                        {orders.length === 0 && <p className="text-muted">No orders found</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Users Content */}
                {activeTab === 'users' && (
                  <div>
                    <h2>Users Management</h2>
                    <div className="table-responsive">
                      <div>
                        {users.map((user) => (
                          <div key={user._id} className="d-flex justify-content-between align-items-center border-bottom py-2">
                            <div>
                              <strong>{user.name}</strong><br />
                              <small className="text-muted">{user.email} • {user.role}</small>
                            </div>
                            <div className="text-end">
                              <span className={`badge bg-${user.isActive ? 'success' : 'danger'}`}>
                                {user.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          </div>
                        ))}
                        {users.length === 0 && <p className="text-muted">No users found</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Analytics Content */}
                {activeTab === 'analytics' && (
                  <div>
                    <h2>Analytics</h2>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="table-responsive">
                          <h4>Sales Overview</h4>
                          <p className="text-muted">Chart will be implemented here</p>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="table-responsive">
                          <h4>Top Products</h4>
                          <div>
                            <div className="d-flex justify-content-between align-items-center border-bottom py-2">
                              <div>Coconut Shell Candle</div>
                              <div>₹15,000</div>
                            </div>
                            <div className="d-flex justify-content-between align-items-center border-bottom py-2">
                              <div>Tea Cup Set</div>
                              <div>₹12,000</div>
                            </div>
                            <div className="d-flex justify-content-between align-items-center border-bottom py-2">
                              <div>Garden Planter</div>
                              <div>₹8,000</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Settings Content */}
                {activeTab === 'settings' && (
                  <div>
                    <h2>Settings</h2>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="card">
                          <div className="card-body">
                            <h5 className="card-title">Profile Settings</h5>
                            <form>
                              <div className="mb-3">
                                <label className="form-label">Name</label>
                                <input
                                  type="text"
                                  className="form-control"
                                  defaultValue={currentUser.name}
                                />
                              </div>
                              <div className="mb-3">
                                <label className="form-label">Email</label>
                                <input
                                  type="email"
                                  className="form-control"
                                  defaultValue={currentUser.email}
                                  readOnly
                                />
                              </div>
                              <button type="submit" className="btn btn-admin">
                                Update Profile
                              </button>
                            </form>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="card">
                          <div className="card-body">
                            <h5 className="card-title">Change Password</h5>
                            <form>
                              <div className="mb-3">
                                <label className="form-label">Current Password</label>
                                <input
                                  type="password"
                                  className="form-control"
                                />
                              </div>
                              <div className="mb-3">
                                <label className="form-label">New Password</label>
                                <input
                                  type="password"
                                  className="form-control"
                                />
                              </div>
                              <button type="submit" className="btn btn-admin">
                                Change Password
                              </button>
                            </form>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Add Product Modal */}
        {showAddProductModal && (
          <div className="modal fade show" style={{ display: 'block' }} tabIndex={-1}>
            <div className="modal-dialog modal-lg">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{editingProductId ? 'Edit Product' : 'Add New Product'}</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowAddProductModal(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <form onSubmit={saveProduct}>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Product Name</label>
                          <input
                            type="text"
                            className="form-control"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Category</label>
                          <select 
                            className="form-control" 
                            value={formData.category}
                            onChange={(e) => setFormData({...formData, category: e.target.value})}
                            required
                          >
                            <option value="">Select Category</option>
                            <option value="Candles">Candles</option>
                            <option value="Kitchenware">Kitchenware</option>
                            <option value="Garden Decor">Garden Decor</option>
                            <option value="Office Accessories">Office Accessories</option>
                            <option value="Home Decor">Home Decor</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Price (₹)</label>
                          <input
                            type="number"
                            className="form-control"
                            value={formData.price}
                            onChange={(e) => setFormData({...formData, price: e.target.value})}
                            min="0"
                            step="0.01"
                            required
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label className="form-label">Stock Quantity</label>
                          <input
                            type="number"
                            className="form-control"
                            value={formData.stock}
                            onChange={(e) => setFormData({...formData, stock: e.target.value})}
                            min="0"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Size</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.size}
                        onChange={(e) => setFormData({...formData, size: e.target.value})}
                        required 
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Description</label>
                      <textarea
                        className="form-control"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows={3}
                        required
                      ></textarea>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Images (URLs, one per line)</label>
                      <textarea
                        className="form-control"
                        value={formData.images}
                        onChange={(e) => setFormData({...formData, images: e.target.value})}
                        rows={3}
                        placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                        required
                      ></textarea>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Tags (comma separated)</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.tags}
                        onChange={(e) => setFormData({...formData, tags: e.target.value})}
                        placeholder="coconut, handcrafted, eco-friendly"
                      />
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowAddProductModal(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-admin">
                        {editingProductId ? 'Update Product' : 'Save Product'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Message Modal */}
        {showMessageModal && (
          <div className="modal fade show" style={{ display: 'block' }} tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{messageModalContent.title}</h5>
                  <button type="button" className="btn-close" onClick={() => setShowMessageModal(false)}></button>
                </div>
                <div className="modal-body">{messageModalContent.message}</div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-primary" onClick={() => setShowMessageModal(false)}>
                    OK
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Modal */}
        {showConfirmModal && (
          <div className="modal fade show" style={{ display: 'block' }} tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{confirmModalContent.title}</h5>
                  <button type="button" className="btn-close" onClick={() => setShowConfirmModal(false)}></button>
                </div>
                <div className="modal-body">{confirmModalContent.message}</div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowConfirmModal(false)}>
                    Cancel
                  </button>
                  <button type="button" className="btn btn-danger" onClick={handleConfirm}>
                    Yes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal backdrop */}
        {(showAddProductModal || showMessageModal || showConfirmModal) && (
          <div className="modal-backdrop fade show"></div>
        )}
      </div>
    </>
  );
};

export default AdminDashboard; 