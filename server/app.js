const express = require('express');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();

// Database connection
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Pass@123',
  database: process.env.DB_NAME || 'college_canteen',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Middleware - FIXED CORS FOR REACT PORT 5173
app.use(cors({
  origin: 'http://localhost:5173', // Your React app port
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(session({
  secret: process.env.JWT_SECRET || 'fallback-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Changed to false for development
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==================== ADMIN ROUTES ====================

// ✅ ADMIN LOGIN
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('🔐 Admin login attempt:', email);
    
    // Simple hardcoded check that matches your frontend
    if (email === 'admin@college.com' && password === 'admin123') {
      console.log('✅ Admin login successful');
      
      res.json({
        success: true,
        message: 'Login successful',
        token: 'admin-token-12345',
        user: {
          id: 1,
          name: 'Administrator',
          email: 'admin@college.com',
          role: 'admin'
        }
      });
    } else {
      console.log('❌ Invalid credentials');
      res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ✅ CREATE DEFAULT ADMIN USER
app.post('/api/admin/setup', async (req, res) => {
  try {
    // Create admin_users table if not exists
    await db.execute(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('super_admin', 'admin', 'manager') DEFAULT 'admin',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert default admin user WITH CORRECT EMAIL
    const [result] = await db.execute(
      'INSERT IGNORE INTO admin_users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Super Admin', 'admin@college.com', 'admin123', 'super_admin']
    );

    res.json({
      success: true,
      message: 'Admin setup completed',
      inserted: result.affectedRows > 0
    });
  } catch (error) {
    console.error('Admin setup error:', error);
    res.status(500).json({
      success: false,
      message: 'Admin setup failed'
    });
  }
});

// ✅ ADMIN LOGOUT
app.post('/api/admin/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ 
        success: false,
        message: 'Logout failed' 
      });
    }
    
    res.json({ 
      success: true,
      message: 'Logout successful' 
    });
  });
});

// ✅ CHECK ADMIN AUTH STATUS
app.get('/api/admin/check-auth', (req, res) => {
  if (req.session.admin) {
    res.json({ 
      success: true,
      isAuthenticated: true,
      user: req.session.admin 
    });
  } else {
    res.json({ 
      success: true,
      isAuthenticated: false 
    });
  }
});

// ==================== DASHBOARD ROUTES ====================

// ✅ GET ADMIN STATISTICS
app.get('/api/admin/stats', async (req, res) => {
  try {
    // Mock data - replace with actual database queries
    const stats = {
      totalUsers: 42,
      totalMenuItems: 15,
      totalOrders: 28,
      totalRevenue: 12560.00
    };
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

// ✅ GET RECENT ORDERS
app.get('/api/admin/orders/recent', async (req, res) => {
  try {
    // Mock data - replace with actual database queries
    const recentOrders = [
      {
        id: 'ORD001',
        customer: 'John Sharma',
        amount: 145.00,
        status: 'completed',
        time: '10:56 am',
        date: new Date().toISOString()
      },
      {
        id: 'ORD002',
        customer: 'Priya Patel',
        amount: 89.50,
        status: 'preparing',
        time: '10:26 am',
        date: new Date().toISOString()
      },
      {
        id: 'ORD003',
        customer: 'Rahul Kumar',
        amount: 210.75,
        status: 'pending',
        time: '09:56 am',
        date: new Date().toISOString()
      }
    ];
    
    res.json({
      success: true,
      data: recentOrders
    });
  } catch (error) {
    console.error('Orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders'
    });
  }
});

// ✅ GET POPULAR ITEMS
app.get('/api/admin/items/popular', async (req, res) => {
  try {
    // Mock data - replace with actual database queries
    const popularItems = [
      {
        id: 1,
        name: 'Masala Chai',
        orders: 23,
        rating: 4.5,
        image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 2,
        name: 'Butter Chicken',
        orders: 18,
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1588168333986-5078d3ae3976?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80'
      },
      {
        id: 3,
        name: 'Biryani',
        orders: 15,
        rating: 4.7,
        image: 'https://images.unsplash.com/photo-1563379091339-03246963d96f?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80'
      }
    ];
    
    res.json({
      success: true,
      data: popularItems
    });
  } catch (error) {
    console.error('Popular items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular items'
    });
  }
});

// ==================== FOOD MANAGEMENT ROUTES ====================

// ✅ GET ALL FOOD ITEMS
app.get('/api/admin/food-items', async (req, res) => {
  try {
    console.log('📦 Fetching all food items...');
    const [items] = await db.execute('SELECT * FROM food_items ORDER BY created_at DESC');
    
    console.log(`✅ Found ${items.length} food items`);
    
    res.json({
      success: true,
      data: items
    });
  } catch (error) {
    console.error('Food items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food items'
    });
  }
});

// ✅ ADD FOOD ITEM
app.post('/api/admin/food-items', async (req, res) => {
  try {
    const { name, description, price, ratings, prep_time, category_id, image_url, is_available } = req.body;
    
    console.log('➕ Adding new food item:', name);
    
    const [result] = await db.execute(
      'INSERT INTO food_items (name, description, price, ratings, prep_time, category_id, image_url, is_available) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, description, price, ratings || 4.0, prep_time, category_id, image_url, is_available !== false]
    );
    
    console.log('✅ Food item added with ID:', result.insertId);
    
    res.json({
      success: true,
      message: 'Food item added successfully',
      itemId: result.insertId
    });
    
  } catch (error) {
    console.error('Add food error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add food item'
    });
  }
});

// ✅ UPDATE FOOD ITEM
app.put('/api/admin/food-items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, ratings, prep_time, category_id, image_url, is_available } = req.body;
    
    console.log('✏️ Updating food item ID:', id);
    
    const [result] = await db.execute(
      'UPDATE food_items SET name = ?, description = ?, price = ?, ratings = ?, prep_time = ?, category_id = ?, image_url = ?, is_available = ? WHERE id = ?',
      [name, description, price, ratings, prep_time, category_id, image_url, is_available, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }
    
    console.log('✅ Food item updated');
    
    res.json({
      success: true,
      message: 'Food item updated successfully'
    });
    
  } catch (error) {
    console.error('Update food error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update food item'
    });
  }
});

// ✅ DELETE FOOD ITEM
app.delete('/api/admin/food-items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🗑️ Deleting food item ID:', id);
    
    const [result] = await db.execute('DELETE FROM food_items WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }
    
    console.log('✅ Food item deleted');
    
    res.json({
      success: true,
      message: 'Food item deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete food error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete food item'
    });
  }
});

// ==================== HOME PAGE ROUTE ====================

// ✅ GET HOME PAGE DATA (for React frontend)
app.get('/api/home', (req, res) => {
  try {
    console.log('📱 Home page data requested from frontend');
    
    const homeData = {
      featuredItems: [
        {
          id: 1,
          name: 'Masala Chai',
          description: 'Traditional Indian spiced tea with milk and aromatic spices',
          price: 25.00,
          prep_time: 5,
          rating: 4.5,
          image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          category_name: 'Beverages',
          is_featured: true
        },
        {
          id: 2,
          name: 'Butter Chicken',
          description: 'Creamy tomato-based chicken curry served with butter naan',
          price: 180.00,
          prep_time: 15,
          rating: 4.8,
          image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          category_name: 'Main Course',
          is_featured: true
        },
        {
          id: 3,
          name: 'Traditional Rasam',
          description: 'Authentic South Indian rasam with tamarind and spices',
          price: 60.00,
          prep_time: 10,
          rating: 4.6,
          image_url: 'https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg',
          category_name: 'Soups',
          is_featured: true
        },
        {
          id: 4,
          name: 'Chocolate Brownie',
          description: 'Rich chocolate brownie with walnut pieces',
          price: 80.00,
          prep_time: 10,
          rating: 4.6,
          image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          category_name: 'Desserts',
          is_featured: false
        }
      ],
      categories: [
        { id: 1, name: 'Beverages', item_count: 8, icon_name: 'CupHot', color: '#FF6B6B' },
        { id: 2, name: 'Main Course', item_count: 12, icon_name: 'Fire', color: '#4ECDC4' },
        { id: 3, name: 'Snacks', item_count: 6, icon_name: 'Basket', color: '#45B7D1' },
        { id: 4, name: 'Desserts', item_count: 4, icon_name: 'StarFill', color: '#FFBE0B' },
        { id: 5, name: 'Soups', item_count: 3, icon_name: 'CupHot', color: '#96CEB4' }
      ],
      banners: [
        {
          id: 1,
          title: "Student Special",
          subtitle: "Get 20% off on all orders above ₹200",
          image_url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          button_text: "Order Now",
          button_link: "/menu"
        }
      ]
    };
    
    console.log('✅ Sending home data to frontend');
    res.json(homeData);
    
  } catch (error) {
    console.error('❌ Error in /api/home:', error);
    res.status(500).json({ 
      error: 'Failed to load home data',
      message: error.message 
    });
  }
});

// ==================== MENU ROUTES ====================

// ✅ GET MENU DATA (for React frontend)
app.get('/api/menu', (req, res) => {
  try {
    console.log('📱 Menu page data requested from frontend');
    
    const menuData = {
      categories: [
        {
          id: 1,
          name: 'Beverages',
          description: 'Refreshing drinks and beverages',
          is_active: true,
          item_count: 8
        },
        {
          id: 2,
          name: 'Main Course',
          description: 'Hearty main dishes',
          is_active: true,
          item_count: 12
        },
        {
          id: 3,
          name: 'Snacks',
          description: 'Quick bites and snacks',
          is_active: true,
          item_count: 6
        },
        {
          id: 4,
          name: 'Desserts',
          description: 'Sweet treats and desserts',
          is_active: true,
          item_count: 4
        },
        {
          id: 5,
          name: 'Soups',
          description: 'Warm and comforting soups',
          is_active: true,
          item_count: 3
        }
      ],
      menuItems: [
        {
          id: 1,
          name: 'Masala Chai',
          description: 'Traditional Indian spiced tea with milk and aromatic spices',
          price: 25.00,
          prep_time: 5,
          rating: 4.5,
          image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          category_name: 'Beverages',
          category_id: 1,
          is_available: true,
          is_vegetarian: true
        },
        {
          id: 2,
          name: 'Butter Chicken',
          description: 'Creamy tomato-based chicken curry served with butter naan',
          price: 180.00,
          prep_time: 15,
          rating: 4.8,
          image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          category_name: 'Main Course',
          category_id: 2,
          is_available: true,
          is_vegetarian: false
        },
        {
          id: 3,
          name: 'Traditional Rasam',
          description: 'Authentic South Indian rasam with tamarind and spices',
          price: 60.00,
          prep_time: 10,
          rating: 4.6,
          image_url: 'https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg',
          category_name: 'Soups',
          category_id: 5,
          is_available: true,
          is_vegetarian: true
        },
        {
          id: 4,
          name: 'Chocolate Brownie',
          description: 'Rich chocolate brownie with walnut pieces',
          price: 80.00,
          prep_time: 10,
          rating: 4.6,
          image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          category_name: 'Desserts',
          category_id: 4,
          is_available: true,
          is_vegetarian: true
        },
        {
          id: 5,
          name: 'Samosa',
          description: 'Crispy pastry filled with spiced potatoes and peas',
          price: 40.00,
          prep_time: 8,
          rating: 4.4,
          image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          category_name: 'Snacks',
          category_id: 3,
          is_available: true,
          is_vegetarian: true
        },
        {
          id: 6,
          name: 'Paneer Tikka',
          description: 'Grilled cottage cheese chunks with spices',
          price: 120.00,
          prep_time: 12,
          rating: 4.7,
          image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
          category_name: 'Main Course',
          category_id: 2,
          is_available: true,
          is_vegetarian: true
        }
      ]
    };
    
    console.log('✅ Sending menu data to frontend');
    res.json(menuData);
    
  } catch (error) {
    console.error('❌ Error in /api/menu:', error);
    res.status(500).json({ 
      error: 'Failed to load menu data',
      message: error.message 
    });
  }
});

// ==================== CONTENT ROUTES FOR FRONTEND ====================

// ✅ GET FEATURED ITEMS FOR HOME PAGE
app.get('/api/content/featured-items', async (req, res) => {
  try {
    console.log('⭐ Fetching featured items...');
    const [items] = await db.execute(`
      SELECT * FROM food_items 
      WHERE is_available = true AND ratings >= 4.0 
      ORDER BY ratings DESC 
      LIMIT 6
    `);
    
    console.log(`✅ Found ${items.length} featured items`);
    
    res.json({
      success: true,
      data: items
    });
  } catch (error) {
    console.error('Featured items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured items'
    });
  }
});

// ✅ GET ACTIVE FOOD ITEMS
app.get('/api/content/food-items/active', async (req, res) => {
  try {
    console.log('🍽️ Fetching active food items...');
    
    let query = 'SELECT * FROM food_items WHERE is_available = true';
    let params = [];
    
    if (req.query.featured === 'true') {
      query += ' AND ratings >= 4.5 ORDER BY ratings DESC LIMIT 6';
    } else {
      query += ' ORDER BY created_at DESC';
    }
    
    const [items] = await db.execute(query, params);
    
    console.log(`✅ Found ${items.length} active food items`);
    
    res.json({
      success: true,
      data: items
    });
  } catch (error) {
    console.error('Food items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food items'
    });
  }
});

// ✅ FIXED: GET ACTIVE CATEGORIES (MOCK DATA)
app.get('/api/content/categories/active', async (req, res) => {
  try {
    console.log('📂 Fetching categories...');
    
    // Mock data since categories table might not exist
    const categories = [
      {
        id: 1,
        name: 'Beverages',
        description: 'Refreshing drinks and beverages',
        is_active: true,
        item_count: 8
      },
      {
        id: 2,
        name: 'Main Course',
        description: 'Hearty main dishes',
        is_active: true,
        item_count: 12
      },
      {
        id: 3,
        name: 'Snacks',
        description: 'Quick bites and snacks',
        is_active: true,
        item_count: 6
      },
      {
        id: 4,
        name: 'Desserts',
        description: 'Sweet treats and desserts',
        is_active: true,
        item_count: 4
      },
      {
        id: 5,
        name: 'Soups',
        description: 'Warm and comforting soups',
        is_active: true,
        item_count: 3
      }
    ];
    
    console.log(`✅ Found ${categories.length} categories`);
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories'
    });
  }
});

// ✅ GET ACTIVE BANNERS
app.get('/api/content/banners/active', async (req, res) => {
  try {
    console.log('🖼️ Fetching banners...');
    
    // Return empty array for now (you can add banners later)
    res.json({
      success: true,
      data: []
    });
  } catch (error) {
    console.error('Banners error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch banners'
    });
  }
});

// ==================== UTILITY ROUTES ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running!',
    timestamp: new Date().toISOString(),
    database: process.env.DB_NAME,
    port: process.env.PORT
  });
});

// Database connection test endpoint
app.get('/api/test-db', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT 1 as test');
    res.json({
      success: true,
      message: 'Database connection successful',
      database: process.env.DB_NAME
    });
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      error: error.message
    });
  }
});

// Check admin users endpoint
app.get('/api/admin/users', async (req, res) => {
  try {
    const [users] = await db.execute('SELECT id, name, email, role, is_active FROM admin_users');
    res.json({
      success: true,
      users: users
    });
  } catch (error) {
    console.error('Error fetching admin users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin users'
    });
  }
});

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'College Canteen API is running!',
    version: '1.0.0',
    environment: process.env.NODE_ENV,
    port: process.env.PORT,
    endpoints: {
      auth: '/api/auth',
      admin: '/api/admin',
      content: '/api/content',
      health: '/api/health',
      adminLogin: '/api/admin/login',
      adminLogout: '/api/admin/logout',
      checkAuth: '/api/admin/check-auth',
      adminSetup: '/api/admin/setup',
      testDB: '/api/test-db',
      adminStats: '/api/admin/stats',
      recentOrders: '/api/admin/orders/recent',
      popularItems: '/api/admin/items/popular',
      foodItems: '/api/admin/food-items',
      home: '/api/home',
      menu: '/api/menu',
      featuredItems: '/api/content/featured-items',
      activeFoodItems: '/api/content/food-items/active',
      activeCategories: '/api/content/categories/active',
      activeBanners: '/api/content/banners/active'
    }
  });
});

// Import other routes (if you have them)
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const contentRoutes = require('./routes/content.routes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/content', contentRoutes);

// Handle 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  
  // Multer file size error
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File too large. Maximum size is 5MB.'
    });
  }
  
  // Multer file type error
  if (error.message === 'Only image files are allowed') {
    return res.status(400).json({
      success: false,
      message: 'Only image files are allowed (jpeg, jpg, png, gif)'
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🗄️ Database: ${process.env.DB_NAME}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`🔗 Admin Login: http://localhost:${PORT}/api/admin/login`);
  console.log(`📈 Dashboard APIs are ready!`);
  console.log(`🍽️  Food Management APIs are ready!`);
  console.log(`🏠 Frontend Content APIs are ready!`);
  console.log(`📱 Home & Menu APIs are ready!`);
});

module.exports = app;