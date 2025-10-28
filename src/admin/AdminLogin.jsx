import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './AdminLogin.css';

function AdminLogin({ setIsAuthenticated }) {
    const [formData, setFormData] = useState({
        email: 'admin@college.com',
        password: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        console.log('Login attempt with:', formData);
        
        try {
            const API_URL = 'http://localhost:3000/api/admin/login';
            console.log('Calling API:', API_URL);
            
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            console.log('Response status:', response.status);
            console.log('Response ok:', response.ok);

            if (response.ok) {
                const data = await response.json();
                console.log('Login successful:', data);
                
                // ✅ Store token and user data
                localStorage.setItem('adminToken', data.token);
                localStorage.setItem('adminUser', JSON.stringify(data.user));
                
                // ✅ Call the setIsAuthenticated function to trigger redirect
                setIsAuthenticated(data.user);
                
                console.log('✅ Redirecting to admin dashboard...');
            } else {
                const errorText = await response.text();
                console.error('Login failed - Response:', errorText);
                try {
                    const errorData = JSON.parse(errorText);
                    alert(`Login failed: ${errorData.message || 'Invalid credentials'}`);
                } catch {
                    alert(`Login failed: Server returned ${response.status}`);
                }
            }
        } catch (error) {
            console.error('Network error:', error);
            alert('Login failed! Cannot connect to server. Check if backend is running on port 5000.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            {/* Home Button */}
            <div className="home-button-container">
                <Link to="/" className="home-button">
                    ← Back to Home
                </Link>
            </div>

            <div className="login-form">
                <h2>Admin Login</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email:</label>
                        <input 
                            type="email" 
                            name="email" 
                            value={formData.email}
                            onChange={handleChange}
                            required 
                            disabled={loading}
                        />
                    </div>
                    <div className="form-group">
                        <label>Password:</label>
                        <input 
                            type="password" 
                            name="password" 
                            value={formData.password}
                            onChange={handleChange}
                            required 
                            disabled={loading}
                            placeholder="Enter password"
                        />
                    </div>
                    <button 
                        type="submit" 
                        className="btn-login"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p className="register-link">
                    Don't have an account? <a href="/register">Register here</a>
                </p>
            </div>
        </div>
    );
}

export default AdminLogin;