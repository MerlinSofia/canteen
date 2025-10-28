import React, { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '../api';
import './AdminFood.css';

function AdminFood() {
    const [foodItems, setFoodItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        ratings: '4.0',
        prep_time: '',
        category_id: '1',
        image_url: '',
        is_available: true
    });

    // Categories data
    const categories = [
        { id: 1, name: 'Beverages' },
        { id: 2, name: 'Main Course' },
        { id: 3, name: 'Snacks' },
        { id: 4, name: 'Desserts' },
        { id: 5, name: 'Soups' }
    ];

    // Fetch food items
    const fetchFoodItems = async () => {
        try {
            setLoading(true);
            setError('');
            console.log('🔄 Fetching food items...');
            
            const response = await fetch(API_ENDPOINTS.ADMIN_FOOD_ITEMS);
            
            if (response.ok) {
                const data = await response.json();
                console.log('✅ Food items loaded:', data.data?.length || 0);
                setFoodItems(data.data || []);
            } else {
                throw new Error(`HTTP ${response.status}: Failed to fetch food items`);
            }
        } catch (error) {
            console.error('❌ Error fetching food items:', error);
            setError('Failed to load food items. Please try again.');
            setFoodItems(getDemoFoodItems());
        } finally {
            setLoading(false);
        }
    };

    // Demo data fallback
    const getDemoFoodItems = () => [
        {
            id: 1,
            name: 'Masala Chai',
            description: 'Traditional Indian spiced tea with milk and aromatic spices',
            price: 25.00,
            ratings: 4.5,
            prep_time: 5,
            category_id: 1,
            image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
            is_available: true
        },
        {
            id: 2,
            name: 'Butter Chicken',
            description: 'Creamy tomato-based chicken curry served with butter naan',
            price: 180.00,
            ratings: 4.8,
            prep_time: 15,
            category_id: 2,
            image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
            is_available: true
        }
    ];

    useEffect(() => {
        fetchFoodItems();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        try {
            console.log('➕ Adding/Updating food item:', formData);
            
            const url = editingItem 
                ? `${API_ENDPOINTS.ADMIN_FOOD_ITEMS}/${editingItem.id}`
                : API_ENDPOINTS.ADMIN_FOOD_ITEMS;
            
            const method = editingItem ? 'PUT' : 'POST';
            
            const requestData = {
                ...formData,
                price: parseFloat(formData.price),
                ratings: parseFloat(formData.ratings),
                prep_time: parseInt(formData.prep_time),
                category_id: parseInt(formData.category_id)
            };

            console.log('📤 Sending request to:', url, requestData);
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestData)
            });

            const responseData = await response.json();
            console.log('📥 Response:', responseData);

            if (response.ok && responseData.success) {
                alert(`✅ ${editingItem ? 'Food item updated!' : 'Food item added!'}`);
                resetForm();
                fetchFoodItems();
            } else {
                throw new Error(responseData.message || 'Failed to save food item');
            }
        } catch (error) {
            console.error('❌ Error saving food item:', error);
            setError(error.message || 'Error saving food item. Please try again.');
        }
    };

    const handleEdit = (item) => {
        console.log('✏️ Editing item:', item);
        setEditingItem(item);
        setFormData({
            name: item.name || '',
            description: item.description || '',
            price: item.price?.toString() || '',
            ratings: item.ratings?.toString() || '4.0',
            prep_time: item.prep_time?.toString() || '',
            category_id: item.category_id?.toString() || '1',
            image_url: item.image_url || '',
            is_available: item.is_available !== false
        });
        setShowAddForm(true);
        setError('');
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
            return;
        }

        try {
            console.log('🗑️ Deleting item ID:', id);
            
            const response = await fetch(`${API_ENDPOINTS.ADMIN_FOOD_ITEMS}/${id}`, {
                method: 'DELETE'
            });

            const responseData = await response.json();

            if (response.ok && responseData.success) {
                alert('✅ Food item deleted successfully!');
                fetchFoodItems();
            } else {
                throw new Error(responseData.message || 'Failed to delete food item');
            }
        } catch (error) {
            console.error('❌ Error deleting food item:', error);
            alert(`❌ ${error.message || 'Error deleting food item'}`);
        }
    };

    const handleAddNew = () => {
        console.log('➕ Opening add form');
        setShowAddForm(true);
        setEditingItem(null);
        resetForm();
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            price: '',
            ratings: '4.0',
            prep_time: '',
            category_id: '1',
            image_url: '',
            is_available: true
        });
        setEditingItem(null);
        setError('');
    };

    const handleCancel = () => {
        setShowAddForm(false);
        resetForm();
    };

    const getCategoryName = (categoryId) => {
        const category = categories.find(cat => cat.id === categoryId);
        return category ? category.name : 'Unknown';
    };

    // Get items by category for grouping
    const getItemsByCategory = () => {
        const itemsByCategory = {};
        categories.forEach(category => {
            itemsByCategory[category.id] = foodItems.filter(item => item.category_id === category.id);
        });
        return itemsByCategory;
    };

    if (loading) {
        return (
            <div className="admin-food">
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading food items...</p>
                </div>
            </div>
        );
    }

    const itemsByCategory = getItemsByCategory();

    return (
        <div className="admin-food">
            <div className="food-header">
                <div className="header-content">
                    <h2>🍽️ Food Management</h2>
                    <p>Manage your menu items and availability</p>
                </div>
                <button 
                    className="btn-add"
                    onClick={handleAddNew}
                    disabled={showAddForm}
                >
                    + Add New Food Item
                </button>
            </div>

            {error && (
                <div className="alert alert-error">
                    <span>⚠️</span>
                    {error}
                </div>
            )}

            {showAddForm && (
                <div className="add-food-form-overlay">
                    <div className="add-food-form">
                        <div className="form-header">
                            <h3>{editingItem ? '✏️ Edit Food Item' : '➕ Add New Food Item'}</h3>
                            <button 
                                className="btn-close"
                                onClick={handleCancel}
                            >
                                ×
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Food Name *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Masala Chai"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Price (₹) *</label>
                                    <input
                                        type="number"
                                        placeholder="e.g., 25.00"
                                        step="0.01"
                                        min="0"
                                        value={formData.price}
                                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                                        required
                                    />
                                </div>

                                <div className="form-group full-width">
                                    <label>Description *</label>
                                    <textarea
                                        placeholder="Describe the food item..."
                                        rows="3"
                                        value={formData.description}
                                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Rating</label>
                                    <input
                                        type="number"
                                        placeholder="4.0"
                                        step="0.1"
                                        min="1"
                                        max="5"
                                        value={formData.ratings}
                                        onChange={(e) => setFormData({...formData, ratings: e.target.value})}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Prep Time (minutes) *</label>
                                    <input
                                        type="number"
                                        placeholder="e.g., 10"
                                        min="1"
                                        value={formData.prep_time}
                                        onChange={(e) => setFormData({...formData, prep_time: e.target.value})}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Category *</label>
                                    <select
                                        value={formData.category_id}
                                        onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                                    >
                                        {categories.map(category => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Image URL</label>
                                    <input
                                        type="url"
                                        placeholder="https://example.com/image.jpg"
                                        value={formData.image_url}
                                        onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                                    />
                                </div>

                                <div className="form-group checkbox-group">
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_available}
                                            onChange={(e) => setFormData({...formData, is_available: e.target.checked})}
                                        />
                                        <span className="checkmark"></span>
                                        Available for order
                                    </label>
                                </div>
                            </div>
                            
                            <div className="form-actions">
                                <button type="submit" className="btn-save">
                                    {editingItem ? 'Update Item' : 'Add Item'}
                                </button>
                                <button 
                                    type="button" 
                                    className="btn-cancel"
                                    onClick={handleCancel}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="food-stats">
                <div className="stat-card">
                    <span className="stat-number">{foodItems.length}</span>
                    <span className="stat-label">Total Items</span>
                </div>
                <div className="stat-card">
                    <span className="stat-number">
                        {foodItems.filter(item => item.is_available).length}
                    </span>
                    <span className="stat-label">Available</span>
                </div>
                <div className="stat-card">
                    <span className="stat-number">
                        {foodItems.filter(item => !item.is_available).length}
                    </span>
                    <span className="stat-label">Unavailable</span>
                </div>
            </div>

            {foodItems.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">🍽️</div>
                    <h3>No Food Items Yet</h3>
                    <p>Get started by adding your first food item to the menu.</p>
                    <button className="btn-add" onClick={handleAddNew}>
                        + Add Your First Item
                    </button>
                </div>
            ) : (
                <div className="food-categories">
                    {categories.map(category => {
                        const categoryItems = itemsByCategory[category.id] || [];
                        const availableCount = categoryItems.filter(item => item.is_available).length;
                        const unavailableCount = categoryItems.filter(item => !item.is_available).length;
                        
                        if (categoryItems.length === 0) {
                            return null; // Don't show empty categories
                        }

                        return (
                            <div key={category.id} className="category-section">
                                <div className="category-header">
                                    <h3 className="category-title">{category.name}</h3>
                                    <div className="category-count">
                                        {availableCount} AVAILABLE • {unavailableCount} UNAVAILABLE
                                    </div>
                                </div>
                                
                                <div className="food-grid">
                                    {categoryItems.map(item => (
                                        <div key={item.id} className="food-card">
                                            <div className="food-image-container">
                                                <img 
                                                    src={item.image_url} 
                                                    alt={item.name} 
                                                    className="food-image"
                                                    onError={(e) => {
                                                        e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80';
                                                    }}
                                                />
                                                <div className="food-overlay">
                                                    <span className="category-badge">
                                                        {getCategoryName(item.category_id)}
                                                    </span>
                                                    {!item.is_available && (
                                                        <span className="unavailable-badge">Unavailable</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="food-info">
                                                <h4>{item.name}</h4>
                                                <p className="description">{item.description}</p>
                                                <div className="food-details">
                                                    <span className="price">₹{item.price}</span>
                                                    <span className="rating">⭐ {item.ratings}</span>
                                                    <span className="prep-time">⏱️ {item.prep_time}m</span>
                                                </div>
                                                <div className="food-actions">
                                                    <button 
                                                        className="btn-edit"
                                                        onClick={() => handleEdit(item)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button 
                                                        className="btn-delete"
                                                        onClick={() => handleDelete(item.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default AdminFood;