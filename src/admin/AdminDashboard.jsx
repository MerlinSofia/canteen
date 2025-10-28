import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import AdminLogin from './AdminLogin';
import AdminHome from './AdminHome';
import AdminMenu from './AdminMenu';
import AdminRegister from './AdminRegister';
import AdminFood from './AdminFood';
import './AdminDashboard.css';

function AdminDashboard({ onLogout }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [dashboardStats, setDashboardStats] = useState({
        totalUsers: 0,
        totalMenuItems: 0,
        totalOrders: 0,
        totalRevenue: 0
    });
    const [statsLoading, setStatsLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Check if user is logged in
    useEffect(() => {
        const checkAuthStatus = async () => {
            try {
                const token = localStorage.getItem('adminToken');
                const userData = localStorage.getItem('adminUser');
                
                if (token && userData) {
                    try {
                        const parsedUser = JSON.parse(userData);
                        setUser(parsedUser);
                        setIsAuthenticated(true);
                    } catch (error) {
                        console.error('Error parsing user data:', error);
                        handleLogout();
                    }
                }
            } catch (error) {
                console.error('Auth check error:', error);
            } finally {
                setLoading(false);
            }
        };

        checkAuthStatus();
    }, []);

    // Fetch REAL dashboard statistics from localStorage
    const fetchDashboardStats = async () => {
        if (!isAuthenticated) return;
        
        try {
            setStatsLoading(true);
            
            // 1. Get REAL users count from localStorage (register panna users)
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const realUsersCount = users.filter(u => u.role === 'customer').length;
            
            // 2. Get REAL menu items count from localStorage (Menu.jsx la irukura items)
            const menuItems = JSON.parse(localStorage.getItem('foodItems') || '[]');
            const realMenuItemsCount = menuItems.length;
            
            // 3. Get REAL orders count
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            const realOrdersCount = orders.length;
            
            // 4. Calculate REAL revenue
            const realRevenue = orders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
            
            const realStats = {
                totalUsers: realUsersCount,
                totalMenuItems: realMenuItemsCount,
                totalOrders: realOrdersCount,
                totalRevenue: realRevenue
            };
            
            setDashboardStats(realStats);
            localStorage.setItem('adminDashboardStats', JSON.stringify(realStats));
            
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            // Fallback to calculated real data
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const menuItems = JSON.parse(localStorage.getItem('foodItems') || '[]');
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            
            setDashboardStats({
                totalUsers: users.filter(u => u.role === 'customer').length,
                totalMenuItems: menuItems.length,
                totalOrders: orders.length,
                totalRevenue: orders.reduce((sum, order) => sum + (order.total_amount || 0), 0)
            });
        } finally {
            setStatsLoading(false);
        }
    };

    // Update stats when data changes
    const updateDashboardStats = () => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const menuItems = JSON.parse(localStorage.getItem('foodItems') || '[]');
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        
        const newStats = {
            totalUsers: users.filter(u => u.role === 'customer').length,
            totalMenuItems: menuItems.length,
            totalOrders: orders.length,
            totalRevenue: orders.reduce((sum, order) => sum + (order.total_amount || 0), 0)
        };
        
        setDashboardStats(newStats);
        localStorage.setItem('adminDashboardStats', JSON.stringify(newStats));
    };

    // Listen for storage changes (when new users register or menu items are added)
    useEffect(() => {
        const handleStorageChange = () => {
            if (isAuthenticated) {
                fetchDashboardStats();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        
        // Also check for changes every 5 seconds
        const interval = setInterval(fetchDashboardStats, 5000);
        
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            clearInterval(interval);
        };
    }, [isAuthenticated]);

    // Fetch stats when authenticated
    useEffect(() => {
        if (isAuthenticated) {
            fetchDashboardStats();
            
            // Refresh stats every 10 seconds to get latest data
            const interval = setInterval(fetchDashboardStats, 10000);
            return () => clearInterval(interval);
        }
    }, [isAuthenticated]);

    // Handle successful login
    const handleLoginSuccess = (userData) => {
        setUser(userData);
        setIsAuthenticated(true);
        
        // Store in localStorage
        localStorage.setItem('adminToken', userData.token || 'admin-token');
        localStorage.setItem('adminUser', JSON.stringify(userData.user || userData));
        
        // Initialize demo data if not exists
        initializeDemoData();
        
        navigate('/admin/dashboard');
    };

    // Initialize demo data ONLY if no data exists
    const initializeDemoData = () => {
        // Initialize users if not exists
        if (!localStorage.getItem('users')) {
            const demoUsers = [
                {
                    id: 1,
                    name: 'Admin User',
                    email: 'admin@campus.com',
                    password: 'admin123',
                    role: 'admin',
                    created_at: new Date().toISOString()
                }
                // Start with only admin, no demo customers
            ];
            localStorage.setItem('users', JSON.stringify(demoUsers));
        }

        // Initialize food items if not exists (Menu.jsx data)
        if (!localStorage.getItem('foodItems')) {
            const demoFoodItems = [
                {
                    id: 1,
                    name: 'Masala Chai',
                    description: 'Traditional Indian spiced tea with milk and aromatic spices',
                    price: 25.00,
                    category_id: 1,
                    category_name: 'Beverages',
                    image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                    prep_time: 5,
                    rating: 4.5,
                    is_featured: true,
                    is_available: true,
                    created_at: new Date().toISOString()
                },
                {
                    id: 2,
                    name: 'Butter Chicken',
                    description: 'Creamy tomato-based chicken curry served with naan',
                    price: 180.00,
                    category_id: 2,
                    category_name: 'Main Course',
                    image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                    prep_time: 15,
                    rating: 4.8,
                    is_featured: true,
                    is_available: true,
                    created_at: new Date().toISOString()
                },
                {
                    id: 3,
                    name: 'Vegetable Biryani',
                    description: 'Fragrant basmati rice with mixed vegetables and spices',
                    price: 120.00,
                    category_id: 2,
                    category_name: 'Main Course',
                    image_url: 'https://images.unsplash.com/photo-1563379091339-03246963d96f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                    prep_time: 20,
                    rating: 4.7,
                    is_featured: false,
                    is_available: true,
                    created_at: new Date().toISOString()
                }
            ];
            localStorage.setItem('foodItems', JSON.stringify(demoFoodItems));
        }

        // Initialize orders if not exists
        if (!localStorage.getItem('orders')) {
            localStorage.setItem('orders', JSON.stringify([]));
        }

        // Update dashboard stats after initialization
        updateDashboardStats();
    };

    // Handle logout
    const handleLogout = () => {
        // Clear localStorage
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        
        // Clear state
        setUser(null);
        setIsAuthenticated(false);
        setDashboardStats({
            totalUsers: 0,
            totalMenuItems: 0,
            totalOrders: 0,
            totalRevenue: 0
        });
        
        // Call parent logout handler if provided
        if (onLogout) {
            onLogout();
        }
        
        // Navigate to login page
        navigate('/admin/login');
    };

    // Redirect if authenticated but on login page
    useEffect(() => {
        if (isAuthenticated && location.pathname === '/admin/login') {
            navigate('/admin/dashboard');
        }
    }, [isAuthenticated, location.pathname, navigate]);

    // Show loading spinner
    if (loading) {
        return (
            <div className="admin-loading-container">
                <div className="admin-loading-spinner"></div>
                <div className="admin-loading-text">Loading Admin Dashboard...</div>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            {isAuthenticated ? (
                <div className="dashboard-layout">
                    {/* Sidebar Navigation */}
                    <AdminMenu onLogout={handleLogout} currentUser={user} />
                    
                    {/* Main Content Area */}
                    <div className="main-content">
                        <div className="admin-header">
                            <div className="header-left">
                                <h1>Admin Dashboard</h1>
                                <div className="welcome-message">
                                    Welcome back, <strong>{user?.name || user?.email || 'Admin'}</strong>!
                                </div>
                                
                                {/* Dashboard Stats - REAL DATA */}
                                <div className="dashboard-stats">
                                    <div className="stat-card">
                                        <div className="stat-icon">👥</div>
                                        <div className="stat-info">
                                            <div className="stat-value">
                                                {statsLoading ? '...' : dashboardStats.totalUsers}
                                            </div>
                                            <div className="stat-label">Total Users</div>
                                            <div className="stat-subtext">
                                                {dashboardStats.totalUsers === 0 ? 'No customers yet' : `${dashboardStats.totalUsers} registered customers`}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-icon">🍽️</div>
                                        <div className="stat-info">
                                            <div className="stat-value">
                                                {statsLoading ? '...' : dashboardStats.totalMenuItems}
                                            </div>
                                            <div className="stat-label">Menu Items</div>
                                            <div className="stat-subtext">
                                                {dashboardStats.totalMenuItems === 0 ? 'No items in menu' : `${dashboardStats.totalMenuItems} items in Menu.jsx`}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-icon">📦</div>
                                        <div className="stat-info">
                                            <div className="stat-value">
                                                {statsLoading ? '...' : dashboardStats.totalOrders}
                                            </div>
                                            <div className="stat-label">Total Orders</div>
                                            <div className="stat-subtext">
                                                {dashboardStats.totalOrders === 0 ? 'No orders yet' : `${dashboardStats.totalOrders} orders placed`}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-icon">💰</div>
                                        <div className="stat-info">
                                            <div className="stat-value">
                                                ₹{statsLoading ? '...' : dashboardStats.totalRevenue.toLocaleString()}
                                            </div>
                                            <div className="stat-label">Total Revenue</div>
                                            <div className="stat-subtext">
                                                From {dashboardStats.totalOrders} orders
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="header-right">
                                <div className="user-info">
                                    <span className="user-role">{user?.role || 'Administrator'}</span>
                                </div>
                                <button 
                                    onClick={handleLogout} 
                                    className="logout-btn"
                                    title="Logout from admin panel"
                                >
                                    <span className="logout-icon">🚪</span>
                                    Logout
                                </button>
                            </div>
                        </div>
                        
                        {/* Admin Routes */}
                        <div className="admin-content">
                            <Routes>
                                <Route path="/" element={<Navigate to="/admin/dashboard/home" replace />} />
                                <Route path="/home" element={
                                    <AdminHome 
                                        stats={dashboardStats} 
                                        loading={statsLoading} 
                                        onRefresh={fetchDashboardStats} 
                                        onUpdateStats={updateDashboardStats}
                                    />} 
                                />
                                <Route path="/dashboard" element={
                                    <AdminHome 
                                        stats={dashboardStats} 
                                        loading={statsLoading} 
                                        onRefresh={fetchDashboardStats} 
                                        onUpdateStats={updateDashboardStats}
                                    />} 
                                />
                                <Route path="/food" element={
                                    <AdminFood onDataChange={updateDashboardStats} />
                                } />
                                <Route path="/food-items" element={
                                    <AdminFood onDataChange={updateDashboardStats} />
                                } />
                                <Route path="/menu" element={
                                    <AdminFood onDataChange={updateDashboardStats} />
                                } />
                                <Route path="/users" element={<UserManagement />} />
                                <Route path="/orders" element={<OrdersManagement />} />
                                <Route path="/settings" element={<Settings />} />
                                <Route path="/reports" element={<Reports />} />
                                <Route path="*" element={<NotFound />} />
                            </Routes>
                        </div>
                    </div>
                </div>
            ) : (
                /* Authentication Routes */
                <Routes>
                    <Route 
                        path="/login" 
                        element={<AdminLogin onLoginSuccess={handleLoginSuccess} />} 
                    />
                    <Route path="/register" element={<AdminRegister />} />
                    <Route path="*" element={<Navigate to="/admin/login" replace />} />
                </Routes>
            )}
        </div>
    );
}

// Placeholder components
const UserManagement = () => (
    <div className="admin-page">
        <h2>👥 User Management</h2>
        <p>User management features coming soon...</p>
        <div className="placeholder-content">
            <p>Manage customers, staff, and administrators from this section.</p>
        </div>
    </div>
);

const OrdersManagement = () => (
    <div className="admin-page">
        <h2>📦 Orders Management</h2>
        <p>Order management features coming soon...</p>
        <div className="placeholder-content">
            <p>View, track, and manage customer orders from this section.</p>
        </div>
    </div>
);

const Settings = () => (
    <div className="admin-page">
        <h2>⚙️ Settings</h2>
        <p>System settings coming soon...</p>
        <div className="placeholder-content">
            <p>Configure system preferences, notifications, and other settings.</p>
        </div>
    </div>
);

const Reports = () => (
    <div className="admin-page">
        <h2>📊 Reports & Analytics</h2>
        <p>Reporting features coming soon...</p>
        <div className="placeholder-content">
            <p>View sales reports, analytics, and business insights.</p>
        </div>
    </div>
);

const NotFound = () => (
    <div className="admin-page">
        <h2>❌ Page Not Found</h2>
        <p>The requested admin page was not found.</p>
        <button 
            onClick={() => window.history.back()} 
            className="back-btn"
        >
            ← Go Back
        </button>
    </div>
);

export default AdminDashboard;