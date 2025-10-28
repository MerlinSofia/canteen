const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'college_canteen',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Initialize database and tables
const initializeDatabase = async () => {
  let connection;
  try {
    console.log('🔧 Checking database connection...');
    
    // Test connection
    connection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      database: dbConfig.database
    });

    console.log('✅ Database connection successful');
    
    // Check if tables exist and create if needed
    await checkAndCreateTables(connection);
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    throw error;
  } finally {
    if (connection) await connection.end();
  }
};

const checkAndCreateTables = async (connection) => {
  // Check if home_content table exists
  const [tables] = await connection.execute(`
    SELECT TABLE_NAME 
    FROM INFORMATION_SCHEMA.TABLES 
    WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'home_content'
  `, [dbConfig.database]);

  if (tables.length === 0) {
    console.log('📦 Creating home_content table...');
    await connection.execute(`
      CREATE TABLE home_content (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        subtitle TEXT NOT NULL,
        hero_image VARCHAR(500) NOT NULL,
        featured_title VARCHAR(255) DEFAULT 'Today''s Specials',
        featured_subtitle VARCHAR(500) DEFAULT 'Handpicked favorites just for you',
        categories_title VARCHAR(255) DEFAULT 'Popular Categories',
        categories_subtitle VARCHAR(500) DEFAULT 'Explore our delicious offerings',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Insert default home content
    await connection.execute(`
      INSERT INTO home_content (title, subtitle, hero_image) 
      VALUES (?, ?, ?)
    `, [
      'Delicious Food Delivered Daily',
      'Fresh, tasty meals prepared with love. Order from our campus canteen and enjoy the best food experience right at your doorstep.',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    ]);
    
    console.log('✅ home_content table created and populated');
  }

  // Check if admin_stats view exists
  const [views] = await connection.execute(`
    SELECT TABLE_NAME 
    FROM INFORMATION_SCHEMA.VIEWS 
    WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'admin_stats'
  `, [dbConfig.database]);

  if (views.length === 0) {
    console.log('📊 Creating admin_stats view...');
    await connection.execute(`
      CREATE VIEW admin_stats AS
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'user' AND is_active = true) as total_users,
        (SELECT COUNT(*) FROM food_items WHERE is_active = true) as total_items,
        (SELECT COUNT(*) FROM orders) as total_orders,
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status = 'completed' AND payment_status = 'paid') as total_revenue,
        (SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURDATE()) as today_orders
    `);
    console.log('✅ admin_stats view created');
  }

  console.log('✅ Database setup completed');
};
// In your database initialization code
const defaultAdmin = {
  email: 'admin@college.com', // Change to match your frontend
  password: 'admin123',
  name: 'System Administrator',
  role: 'admin'
};

// Export both pool and initialization function
module.exports = {
  pool,
  getConnection: () => pool.getConnection(),
  execute: (sql, params) => pool.execute(sql, params),
  initializeDatabase
};