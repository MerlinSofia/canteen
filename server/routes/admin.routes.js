const express = require('express');
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/authJwt');
const router = express.Router();

// Admin dashboard statistics
router.get('/dashboard/stats', verifyToken, isAdmin, async (req, res) => {
  try {
    // Get total users count
    const [usersResult] = await db.execute('SELECT COUNT(*) as totalUsers FROM users WHERE role = "user"');
    
    // Get total active food items count
    const [itemsResult] = await db.execute('SELECT COUNT(*) as totalItems FROM food_items WHERE is_active = true');
    
    // Get total orders count and revenue
    const [ordersResult] = await db.execute('SELECT COUNT(*) as totalOrders FROM orders');
    
    const [revenueResult] = await db.execute(`
      SELECT COALESCE(SUM(total_amount), 0) as revenue 
      FROM orders 
      WHERE status = 'completed'
    `);

    // Get today's orders
    const [todayOrdersResult] = await db.execute(`
      SELECT COUNT(*) as todayOrders 
      FROM orders 
      WHERE DATE(created_at) = CURDATE()
    `);

    const stats = {
      totalUsers: usersResult[0].totalUsers,
      totalItems: itemsResult[0].totalItems,
      totalOrders: ordersResult[0].totalOrders,
      todayOrders: todayOrdersResult[0].todayOrders,
      revenue: parseFloat(revenueResult[0].revenue) || 0
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error fetching statistics',
      error: error.message 
    });
  }
});

// Get home content
router.get('/home-content', verifyToken, isAdmin, async (req, res) => {
  try {
    const [content] = await db.execute('SELECT * FROM home_content ORDER BY id DESC LIMIT 1');
    
    if (content.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Home content not found'
      });
    }

    res.status(200).json({
      success: true,
      data: content[0]
    });
  } catch (error) {
    console.error('Error fetching home content:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching home content',
      error: error.message
    });
  }
});

// Update home content
router.put('/home-content', verifyToken, isAdmin, async (req, res) => {
  try {
    const { title, subtitle, hero_image, featured_title, featured_subtitle, categories_title, categories_subtitle } = req.body;

    // Check if home content exists
    const [existingContent] = await db.execute('SELECT id FROM home_content ORDER BY id DESC LIMIT 1');

    let result;
    if (existingContent.length > 0) {
      // Update existing content
      [result] = await db.execute(`
        UPDATE home_content 
        SET title = ?, subtitle = ?, hero_image = ?, featured_title = ?, featured_subtitle = ?, categories_title = ?, categories_subtitle = ?
        WHERE id = ?
      `, [title, subtitle, hero_image, featured_title, featured_subtitle, categories_title, categories_subtitle, existingContent[0].id]);
    } else {
      // Insert new content
      [result] = await db.execute(`
        INSERT INTO home_content (title, subtitle, hero_image, featured_title, featured_subtitle, categories_title, categories_subtitle)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [title, subtitle, hero_image, featured_title, featured_subtitle, categories_title, categories_subtitle]);
    }

    res.status(200).json({
      success: true,
      message: 'Home content updated successfully'
    });
  } catch (error) {
    console.error('Error updating home content:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating home content',
      error: error.message
    });
  }
});

// Get all menu items
router.get('/menu-items', verifyToken, isAdmin, async (req, res) => {
  try {
    const [items] = await db.execute(`
      SELECT 
        fi.*,
        c.name as category_name
      FROM food_items fi
      LEFT JOIN categories c ON fi.category_id = c.id
      ORDER BY fi.created_at DESC
    `);

    res.status(200).json({
      success: true,
      data: items
    });
  } catch (error) {
    console.error('Error fetching menu items:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching menu items',
      error: error.message
    });
  }
});

// Add new menu item
router.post('/menu-items', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, description, price, category_id, image_url, prep_time, rating, is_featured } = req.body;

    const [result] = await db.execute(`
      INSERT INTO food_items (name, description, price, category_id, image_url, prep_time, rating, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, description, price, category_id, image_url, prep_time || 10, rating || 4.5, is_featured || false]);

    res.status(201).json({
      success: true,
      message: 'Menu item added successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Error adding menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding menu item',
      error: error.message
    });
  }
});

// Update menu item
router.put('/menu-items/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category_id, image_url, prep_time, rating, is_featured, is_active } = req.body;

    const [result] = await db.execute(`
      UPDATE food_items 
      SET name = ?, description = ?, price = ?, category_id = ?, image_url = ?, prep_time = ?, rating = ?, is_featured = ?, is_active = ?
      WHERE id = ?
    `, [name, description, price, category_id, image_url, prep_time, rating, is_featured, is_active, id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Menu item updated successfully'
    });
  } catch (error) {
    console.error('Error updating menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating menu item',
      error: error.message
    });
  }
});

// Delete menu item
router.delete('/menu-items/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.execute('DELETE FROM food_items WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Menu item deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting menu item',
      error: error.message
    });
  }
});

// Get all categories
router.get('/categories', verifyToken, isAdmin, async (req, res) => {
  try {
    const [categories] = await db.execute('SELECT * FROM categories ORDER BY name');

    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
});

// Recent orders
router.get('/orders/recent', verifyToken, isAdmin, async (req, res) => {
  try {
    const [orders] = await db.execute(`
      SELECT 
        o.*, 
        u.name as customer_name,
        u.email as customer_email
      FROM orders o 
      LEFT JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC 
      LIMIT 10
    `);

    res.status(200).json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Error fetching recent orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent orders',
      error: error.message
    });
  }
});

// Popular items
router.get('/items/popular', verifyToken, isAdmin, async (req, res) => {
  try {
    const [items] = await db.execute(`
      SELECT 
        fi.id,
        fi.name,
        fi.image_url,
        fi.rating,
        fi.price,
        COALESCE(SUM(oi.quantity), 0) as order_count
      FROM food_items fi
      LEFT JOIN order_items oi ON fi.id = oi.food_item_id
      LEFT JOIN orders o ON oi.order_id = o.id AND o.status = 'completed'
      WHERE fi.is_active = true
      GROUP BY fi.id, fi.name, fi.image_url, fi.rating, fi.price
      ORDER BY order_count DESC, fi.rating DESC
      LIMIT 5
    `);

    res.status(200).json({
      success: true,
      data: items
    });
  } catch (error) {
    console.error('Error fetching popular items:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching popular items',
      error: error.message
    });
  }
});

module.exports = router;