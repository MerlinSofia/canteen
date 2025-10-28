import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './AdminMenu.css';

function AdminMenu({ onLogout }) {
    const location = useLocation();

    return (
        <div className="admin-menu">
            <div className="menu-header">
                <h2>Admin Panel</h2>
            </div>
            <nav className="menu-nav">
                <ul>
                    <li>
                        <Link 
                            to="/admin/dashboard" 
                            className={location.pathname === '/admin/dashboard' || location.pathname === '/' ? 'active' : ''}
                        >
                            Dashboard
                        </Link>
                    </li>
                    <li>
                        <Link 
                            to="/admin/dashboard/food" 
                            className={location.pathname.includes('/food') ? 'active' : ''}
                        >
                            Food Management
                        </Link>
                    </li>
                    <li>
                        <Link 
                            to="/admin/dashboard/users" 
                            className={location.pathname.includes('/users') ? 'active' : ''}
                        >
                            User Management
                        </Link>
                    </li>
                    <li>
                        <Link 
                            to="/admin/dashboard/orders" 
                            className={location.pathname.includes('/orders') ? 'active' : ''}
                        >
                            Orders
                        </Link>
                    </li>
                    <li>
                        <Link 
                            to="/admin/dashboard/settings" 
                            className={location.pathname.includes('/settings') ? 'active' : ''}
                        >
                            Settings
                        </Link>
                    </li>
                    <li>
                        <button onClick={onLogout} className="logout-btn">
                            Logout
                        </button>
                    </li>
                </ul>
            </nav>
        </div>
    );
}

export default AdminMenu;