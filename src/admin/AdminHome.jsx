import React, { useState, useEffect } from 'react';
import './AdminHome.css';

function AdminHome({ stats, loading, onRefresh, onUpdateStats }) {
  const [recentOrders, setRecentOrders] = useState([]);
  const [popularItems, setPopularItems] = useState([]);

  useEffect(() => {
    fetchRecentData();
  }, []);

  const fetchRecentData = () => {
    // Get recent orders from localStorage
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const recent = orders
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5);
    setRecentOrders(recent);

    // Get popular items from localStorage
    const foodItems = JSON.parse(localStorage.getItem('foodItems') || '[]');
    const popular = foodItems
      .slice(0, 5)
      .map(item => ({
        ...item,
        orders: Math.floor(Math.random() * 50) + 10 // Demo order count
      }));
    setPopularItems(popular);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'green';
      case 'preparing': return 'orange';
      case 'pending': return 'red';
      default: return 'gray';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const handleRefresh = () => {
    onRefresh();
    fetchRecentData();
  };

  if (loading) {
    return (
      <div className="admin-home">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-home">
      <div className="welcome-section">
        <h1>Dashboard Overview</h1>
        <p>Welcome back! Here's what's happening with your canteen today.</p>
        <button 
          className="refresh-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : '🔄 Refresh Data'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card users">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>Total Users</h3>
            <div className="stat-number">{stats.totalUsers}</div>
            <div className="stat-trend">+12% this month</div>
          </div>
        </div>
        
        <div className="stat-card menu">
          <div className="stat-icon">🍽️</div>
          <div className="stat-content">
            <h3>Menu Items</h3>
            <div className="stat-number">{stats.totalMenuItems}</div>
            <div className="stat-trend">+5 new items</div>
          </div>
        </div>
        
        <div className="stat-card orders">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>Total Orders</h3>
            <div className="stat-number">{stats.totalOrders}</div>
            <div className="stat-trend">+8% today</div>
          </div>
        </div>
        
        <div className="stat-card revenue">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Revenue</h3>
            <div className="stat-number">{formatCurrency(stats.totalRevenue)}</div>
            <div className="stat-trend">+15% this week</div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Recent Orders */}
        <div className="recent-orders card">
          <div className="section-header">
            <h3>📋 Recent Orders</h3>
            <button className="view-all-btn">View All →</button>
          </div>
          <div className="table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id}>
                    <td className="order-id">{order.id}</td>
                    <td className="customer">{order.customer_name || 'Customer'}</td>
                    <td className="amount">{formatCurrency(order.total_amount)}</td>
                    <td>
                      <span className={`status-badge status-${getStatusColor(order.status)}`}>
                        {order.status || 'Pending'}
                      </span>
                    </td>
                    <td className="time">
                      {order.created_at ? new Date(order.created_at).toLocaleTimeString() : 'N/A'}
                    </td>
                    <td>
                      <button className="action-btn view-btn">View</button>
                    </td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan="6" className="no-orders">
                      No recent orders found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Popular Items */}
        <div className="popular-items card">
          <div className="section-header">
            <h3>🔥 Popular Items</h3>
            <span className="subtitle">Most ordered items this week</span>
          </div>
          <div className="items-grid">
            {popularItems.map((item, index) => (
              <div key={item.id} className="popular-item-card">
                <div className="item-rank">#{index + 1}</div>
                <div className="item-image-container">
                  <img 
                    src={item.image_url} 
                    alt={item.name} 
                    className="item-image"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80';
                    }}
                  />
                </div>
                <div className="item-info">
                  <h4>{item.name}</h4>
                  <div className="item-stats">
                    <span className="orders-count">{item.orders} orders</span>
                    <span className="rating">⭐ {item.rating || 4.0}</span>
                  </div>
                </div>
              </div>
            ))}
            {popularItems.length === 0 && (
              <div className="no-items">
                No popular items found
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminHome;